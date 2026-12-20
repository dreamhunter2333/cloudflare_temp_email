import base64
import logging
import unittest
from unittest import mock

from twisted.mail import imap4
from twisted.test import proto_helpers

import imap_server
from imap_server import SimpleIMAPServer

SECRET = "s3cret-pw-1317"


class ImapLogRedactionTest(unittest.TestCase):
    def _log_line(self, line, parse_state="command"):
        server = SimpleIMAPServer()
        server.parseState = parse_state
        with mock.patch.object(imap4.IMAP4Server, "lineReceived") as parent, \
                self.assertLogs("imap_server", level="DEBUG") as cm:
            server.lineReceived(line)
        # The real line still reaches Twisted unchanged.
        parent.assert_called_once_with(server, line)
        return "\n".join(cm.output)

    def test_login_password_not_logged(self):
        lines = [
            ('A1 LOGIN user@example.com "%s"' % SECRET).encode(),
            ('a2 login user@example.com %s' % SECRET).encode(),
            ('A3 LOGIN "user@example.com" "%s"' % SECRET).encode(),
        ]
        for line in lines:
            output = self._log_line(line)
            self.assertNotIn(SECRET, output)
            self.assertIn("LOGIN", output.upper())

    def test_authenticate_reply_not_logged(self):
        reply = base64.b64encode(b"\0user@example.com\0" + SECRET.encode())
        output = self._log_line(reply, parse_state="pending")
        self.assertNotIn(SECRET, output)
        self.assertNotIn(reply.decode(), output)

    def test_untagged_login_password_not_logged(self):
        output = self._log_line(("LOGIN user@example.com %s" % SECRET).encode())
        self.assertNotIn(SECRET, output)
        self.assertIn("LOGIN", output.upper())

    def test_bad_reply_echo_not_logged(self):
        # Twisted echoes a rejected AUTHENTICATE argument in its BAD reply.
        # Drive the real parse path: check the debug log, and that the client
        # still receives the unchanged reply.
        reply = base64.b64encode(b"\0user@example.com\0" + SECRET.encode())
        server = SimpleIMAPServer()
        transport = proto_helpers.StringTransport()
        server.makeConnection(transport)
        with self.assertLogs("imap_server", level="DEBUG") as cm:
            server.dataReceived(b"A1 AUTHENTICATE PLAIN " + reply + b"\r\n")
        output = "\n".join(cm.output)
        self.assertIn("BAD", output)
        self.assertNotIn(SECRET, output)
        self.assertNotIn(reply.decode(), output)
        self.assertIn(reply, transport.value())

    def test_other_commands_still_logged(self):
        output = self._log_line(b"A4 SELECT INBOX")
        self.assertIn("SELECT INBOX", output)

    def _debug_on(self):
        prev = imap_server._logger.level
        imap_server._logger.setLevel(logging.DEBUG)
        self.addCleanup(imap_server._logger.setLevel, prev)

    def test_tag_named_login_still_masks_authenticate_reply(self):
        # A tag spelled LOGIN must not hide the AUTHENTICATE initial response.
        reply = base64.b64encode(b"\0user@example.com\0" + SECRET.encode())
        words = imap_server._credential_words(b"LOGIN AUTHENTICATE PLAIN " + reply, "command")
        self.assertIn(reply, words)

    def test_literal_password_echo_not_logged(self):
        server = SimpleIMAPServer()
        transport = proto_helpers.StringTransport()
        server.makeConnection(transport)
        with self.assertLogs("imap_server", level="DEBUG") as cm:
            server.dataReceived(("A1 LOGIN user {%s}\r\n" % SECRET).encode())
        self.assertNotIn(SECRET, "\n".join(cm.output))

    def test_too_many_arguments_echo_not_logged(self):
        server = SimpleIMAPServer()
        transport = proto_helpers.StringTransport()
        server.makeConnection(transport)
        with self.assertLogs("imap_server", level="DEBUG") as cm:
            server.dataReceived(b"A1 LOGIN john pa ss\r\n")
        output = "\n".join(cm.output)
        self.assertIn("Too many arguments", output)
        self.assertNotIn("'ss'", output)

    def test_overlapping_secrets_fully_masked(self):
        self._debug_on()
        server = SimpleIMAPServer()
        with mock.patch.object(imap4.IMAP4Server, "lineReceived"):
            server.lineReceived(b"A1 AUTHENTICATE PLAIN AHVz")
            server.lineReceived(b"A2 AUTHENTICATE PLAIN AHVzZXIAZXhhbXBsZS1wYXNzd29yZA==")
        out = server._redact_echo(b"A2 BAD x AHVzZXIAZXhhbXBsZS1wYXNzd29yZA==")
        self.assertEqual(out, b"A2 BAD x ***")

    def test_no_secret_state_without_debug(self):
        prev = imap_server._logger.level
        imap_server._logger.setLevel(logging.INFO)
        self.addCleanup(imap_server._logger.setLevel, prev)
        server = SimpleIMAPServer()
        with mock.patch.object(imap4.IMAP4Server, "lineReceived"):
            server.lineReceived(b"A1 LOGIN user pw")
        self.assertEqual(len(server._echo_secrets), 0)
        self.assertEqual(server._redact_echo(b"A1 BAD pw"), b"A1 BAD pw")

    def test_echo_secret_state_bounded(self):
        self._debug_on()
        server = SimpleIMAPServer()
        with mock.patch.object(imap4.IMAP4Server, "lineReceived"):
            for i in range(500):
                server.lineReceived(b"A%d LOGIN user%d pw%d" % (i, i, i))
        self.assertLessEqual(len(server._echo_secrets), 64)

    def test_literal_count_not_registered_as_secret(self):
        # "{16}" announces a literal's byte count; "16" is not a credential and
        # must not be masked out of every later debug line.
        self._debug_on()
        server = SimpleIMAPServer()
        with mock.patch.object(imap4.IMAP4Server, "lineReceived"):
            server.lineReceived(b"A1 LOGIN user {16}")
        self.assertNotIn(b"16", server._echo_secrets)
        self.assertEqual(
            server._redact_echo(b"A2 OK [UIDNEXT 16] done"),
            b"A2 OK [UIDNEXT 16] done",
        )

    def test_logger_not_forced_to_debug(self):
        self.assertGreaterEqual(imap_server._logger.level, logging.INFO)


if __name__ == "__main__":
    unittest.main()
