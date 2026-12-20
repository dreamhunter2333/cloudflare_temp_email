import collections
import json
import logging
import re

import httpx
from OpenSSL import SSL
from twisted.mail import imap4
from zope.interface import implementer
from twisted.cred.portal import Portal, IRealm
from twisted.internet import protocol, reactor, defer, ssl, threads
from twisted.cred import error as cred_error
from twisted.cred.checkers import ICredentialsChecker, IUsernamePassword

from config import settings
from imap_http_client import BackendClient
from imap_mailbox import SimpleMailbox

_logger = logging.getLogger(__name__)
_logger.setLevel(logging.INFO)


_CREDENTIAL_COMMANDS = (b"LOGIN", b"AUTHENTICATE")
# Echo-mask state is per connection; keep only the most recent credentials.
_ECHO_SECRET_LIMIT = 64
# A literal announcement such as "{16}": a byte count, not a password word.
_LITERAL_COUNT = re.compile(rb"^\{\d+\+?\}$")


def _redact_client_line(line, parse_state):
    # Hide anything a client sends as credentials.
    if parse_state == "pending":
        # Twisted parks the connection in "pending" while it waits for the
        # client's reply to an AUTHENTICATE challenge (base64 user and password).
        return b"***"
    parts = line.split(None, 2)
    if parts and parts[0].upper() in _CREDENTIAL_COMMANDS:
        # Untagged line, e.g. "LOGIN user password".
        return b" ".join((parts[0], b"***"))
    if len(parts) >= 3 and parts[1].upper() in _CREDENTIAL_COMMANDS:
        return b" ".join((parts[0], parts[1], b"***"))
    return line


def _command_at(parts):
    """Index of the credential command: 1 after a tag, 0 when untagged, else None."""
    if len(parts) >= 2 and parts[1].upper() in _CREDENTIAL_COMMANDS:
        return 1
    if parts and parts[0].upper() in _CREDENTIAL_COMMANDS:
        return 0
    return None


def _credential_words(line, parse_state):
    """Credential words a client line carries, so server echoes can be masked."""
    if parse_state == "pending":
        return [line.strip()]
    parts = line.split()
    i = _command_at(parts)
    if i is None:
        return []
    if parts[i].upper() == b"LOGIN":
        # Password words; Twisted echoes them without quotes or literal braces,
        # and an unquoted password may span several words.
        return [
            w.strip(b'"{}') for w in parts[i + 2:] if not _LITERAL_COUNT.match(w)
        ]
    return parts[i + 2:]  # initial response, after the mechanism


class SimpleIMAPServer(imap4.IMAP4Server):
    def __init__(self, context_factory=None):
        self._echo_secrets = collections.deque(maxlen=_ECHO_SECRET_LIMIT)
        chal = {
            b"LOGIN": imap4.LOGINCredentials,
            b"PLAIN": imap4.PLAINCredentials,
        }
        imap4.IMAP4Server.__init__(
            self, chal=chal, contextFactory=context_factory
        )

    def lineReceived(self, line):
        _logger.debug("C: %s", _redact_client_line(line, self.parseState))
        if _logger.isEnabledFor(logging.DEBUG):
            self._echo_secrets.extend(
                w for w in _credential_words(line, self.parseState) if w
            )
        return imap4.IMAP4Server.lineReceived(self, line)

    def _redact_echo(self, line):
        """Mask credentials Twisted echoes back, e.g. in a BAD reply."""
        if not _logger.isEnabledFor(logging.DEBUG):
            return line
        marker = b"Too many arguments"
        i = line.find(marker)
        if i != -1:
            # Twisted echoes the leftover argument text, which can hold a password
            # fragment in any escaped form; hide all of it.
            line = line[:i] + marker + b" for command: ***"
        # Longest first, so a short secret inside a longer one cannot leave its tail.
        for secret in sorted(self._echo_secrets, key=len, reverse=True):
            line = line.replace(secret, b"***")
        return line

    def sendLine(self, line):
        _logger.debug("S: %s", self._redact_echo(line))
        return imap4.IMAP4Server.sendLine(self, line)

    def connectionMade(self):
        """Wrap transport to log raw data sent to client."""
        imap4.IMAP4Server.connectionMade(self)
        real_write_seq = self.transport.writeSequence
        def logging_write_seq(data):
            joined = b''.join(data)
            for line in joined.split(b'\r\n'):
                if line:
                    _logger.debug("S-RAW: %s", self._redact_echo(line)[:300])
            return real_write_seq(data)
        self.transport.writeSequence = logging_write_seq

    @staticmethod
    def _fetch_implies_seen(query):
        """Whether a FETCH query marks the messages it returns as read.

        Per RFC 3501, ``BODY[...]`` sets ``\\Seen`` while ``BODY.PEEK[...]``
        does not. ``RFC822`` and ``RFC822.TEXT`` are defined as equivalents of
        ``BODY[]`` / ``BODY[TEXT]`` and so also set it; ``RFC822.HEADER`` is
        equivalent to ``BODY.PEEK[HEADER]`` and does not.
        """
        for part in query:
            part_type = getattr(part, "type", None)
            if part_type == "body" and not getattr(part, "peek", False):
                return True
            if part_type in ("rfc822", "rfc822text"):
                return True
        return False

    def do_FETCH(self, tag, messages, query, uid=0):
        """Set ``\\Seen`` for non-peek fetches before delivering the response.

        Twisted hands the parsed query to its own response builder and never
        passes it to the mailbox, so the mailbox alone cannot tell a ``BODY[]``
        from a ``BODY.PEEK[]``. Flag the messages here, before the FETCH
        response is generated, so the flags the client receives are current.
        """
        if not query or not self._fetch_implies_seen(query):
            return imap4.IMAP4Server.do_FETCH(self, tag, messages, query, uid)

        def _fetch(_):
            return imap4.IMAP4Server.do_FETCH(self, tag, messages, query, uid)

        def _store_failed(failure):
            # A failure to persist \Seen must not cost the client its mail.
            _logger.warning("FETCH: could not set \\Seen: %s", failure.value)
            return None

        d = defer.maybeDeferred(
            self.mbox.store, messages, ["\\Seen"], 1, uid
        )
        d.addErrback(_store_failed)
        d.addCallback(_fetch)
        return d

    def _cbSelectWork(self, mbox, cmdName, tag):
        """Override to add UIDNEXT in SELECT response (RFC 3501)."""
        if mbox is None:
            self.sendNegativeResponse(tag, b"No such mailbox")
            return
        if "\\noselect" in [s.lower() for s in mbox.getFlags()]:
            self.sendNegativeResponse(tag, "Mailbox cannot be selected")
            return

        flags = [imap4.networkString(flag) for flag in mbox.getFlags()]
        self.sendUntaggedResponse(b"%d EXISTS" % (mbox.getMessageCount(),))
        self.sendUntaggedResponse(b"%d RECENT" % (mbox.getRecentCount(),))
        self.sendUntaggedResponse(b"FLAGS (" + b" ".join(flags) + b")")
        self.sendPositiveResponse(
            None, b"[UIDVALIDITY %d]" % (mbox.getUIDValidity(),)
        )
        self.sendPositiveResponse(
            None, b"[UIDNEXT %d]" % (mbox.getUIDNext(),)
        )

        s = mbox.isWriteable() and b"READ-WRITE" or b"READ-ONLY"
        mbox.addListener(self)
        self.sendPositiveResponse(
            tag, b"[" + s + b"] " + cmdName + b" successful"
        )
        self.state = "select"
        self.mbox = mbox


class Account(imap4.MemoryAccount):
    """Custom account that initializes mailbox UID index on select."""

    def _emptyMailbox(self, name, id):
        """Return a dummy mailbox for CREATE requests (e.g. Gmail creating Drafts)."""
        _logger.debug("Accepting CREATE request for %s", name)
        return SimpleMailbox(name, self._client, self.name)

    def create(self, pathspec):
        """Accept CREATE silently without actually creating mailboxes."""
        _logger.debug("Ignoring CREATE for %s", pathspec)
        return True

    def listMailboxes(self, ref, wildcard):
        """Only list INBOX and SENT, ignore client-created mailboxes."""
        return [("INBOX", self.mailboxes["INBOX"]), ("SENT", self.mailboxes["SENT"])]

    @defer.inlineCallbacks
    def select(self, name, readwrite=1):
        mbox = self.mailboxes.get(imap4._parseMbox(name.upper()))
        if mbox is not None:
            yield mbox._build_uid_index()
        return mbox


@implementer(IRealm)
class SimpleRealm:
    def requestAvatar(self, avatarId, mind, *interfaces):
        res = json.loads(avatarId)
        username = res["username"]
        password = res["password"]

        client = BackendClient(password)

        inbox = SimpleMailbox("INBOX", client, username)
        sent = SimpleMailbox("SENT", client, username)

        account = Account(username)
        account._client = client
        account.mailboxes = {"INBOX": inbox, "SENT": sent}
        account.subscriptions = ["INBOX", "SENT"]

        return imap4.IAccount, account, lambda: client.close()


class IMAPFactory(protocol.Factory):
    def __init__(self, portal, context_factory=None):
        self.portal = portal
        self._context_factory = context_factory

    def buildProtocol(self, addr):
        p = SimpleIMAPServer(context_factory=self._context_factory)
        p.portal = self.portal
        return p


@implementer(ICredentialsChecker)
class CustomChecker:
    credentialInterfaces = (IUsernamePassword,)

    @staticmethod
    def _is_jwt(token: str) -> bool:
        """Check if token looks like a JWT (eyJ... with 3 dot-separated parts)."""
        parts = token.split(".")
        return len(parts) == 3 and parts[0].startswith("eyJ")

    def requestAvatarId(self, credentials):
        username = credentials.username.decode()
        password = credentials.password.decode()

        if self._is_jwt(password):
            _logger.info("Login via JWT token")
            return defer.succeed(json.dumps({
                "username": username,
                "password": password,
            }))

        # Not a JWT — try address+password login via backend
        _logger.info("Login via address+password")
        d = threads.deferToThread(self._login_with_password, username, password)
        return d

    @staticmethod
    def _login_with_password(username: str, password: str) -> str:
        """Exchange address+password for a JWT via backend."""
        res = httpx.post(
            f"{settings.proxy_url}/api/address_login",
            json={"email": username, "password": password},
            headers={
                "x-custom-auth": settings.basic_password,
                "Content-Type": "application/json",
            },
            timeout=settings.imap_http_timeout,
        )
        if res.status_code == 200:
            jwt = res.json().get("jwt")
            if jwt:
                return json.dumps({
                    "username": username,
                    "password": jwt,
                })
        raise cred_error.UnauthorizedLogin(f"address_login failed: {res.status_code}")


class ChainedOpenSSLContextFactory(ssl.DefaultOpenSSLContextFactory):
    """Server context factory that also sends the intermediate certificates.

    ``DefaultOpenSSLContextFactory`` loads the certificate file with
    ``use_certificate_file``, which only reads the first certificate of a
    fullchain PEM. Load the whole chain instead, like ``load_cert_chain``
    does for the SMTP server.
    """

    def cacheContext(self):
        if self._context is None:
            ctx = self._contextFactory(self.sslmethod)
            ctx.set_options(SSL.OP_NO_SSLv2)
            ctx.use_certificate_chain_file(self.certificateFileName)
            ctx.use_privatekey_file(self.privateKeyFileName)
            self._context = ctx


def start_imap_server():
    _logger.info("Starting IMAP server on port %s", settings.imap_port)

    context_factory = None
    has_cert = bool(settings.imap_tls_cert)
    has_key = bool(settings.imap_tls_key)
    if has_cert != has_key:
        raise ValueError(
            "Both imap_tls_cert and imap_tls_key must be set together"
        )
    if has_cert and has_key:
        _logger.info("TLS enabled for IMAP (STARTTLS)")
        context_factory = ChainedOpenSSLContextFactory(
            settings.imap_tls_key,
            settings.imap_tls_cert,
        )

    portal = Portal(SimpleRealm(), [CustomChecker()])
    factory = IMAPFactory(portal, context_factory=context_factory)
    reactor.listenTCP(settings.imap_port, factory)
    reactor.run()


if __name__ == "__main__":
    _logger.info(
        "Starting IMAP server proxy_url=%s port=%s tls=%s",
        settings.proxy_url, settings.imap_port,
        bool(settings.imap_tls_cert and settings.imap_tls_key),
    )
    start_imap_server()
