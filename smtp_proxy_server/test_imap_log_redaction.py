import base64
import json
import logging
import unittest
from unittest import mock

from twisted.cred import error as cred_error
from twisted.cred.portal import Portal
from twisted.internet import defer
from twisted.test import proto_helpers

import imap_server
from imap_server import CustomChecker, SimpleIMAPServer, SimpleRealm

SECRET = "s3cret-pw-1317"


class _Capture(logging.Handler):
    def __init__(self):
        super().__init__(level=logging.DEBUG)
        self.records = []

    def emit(self, record):
        self.records.append(record)


def _backend_ok(f, username, password):
    # Stands in for the backend address_login call; returns a JWT-shaped avatar.
    return defer.succeed(json.dumps({"username": username, "password": "jwt-x"}))


class ImapNoCredentialLogTest(unittest.TestCase):
    """Credentials must never reach the logs, even at DEBUG."""

    def setUp(self):
        root = logging.getLogger()
        self.capture = _Capture()
        root.addHandler(self.capture)
        self.addCleanup(root.removeHandler, self.capture)
        prev = imap_server._logger.level
        imap_server._logger.setLevel(logging.DEBUG)
        self.addCleanup(imap_server._logger.setLevel, prev)

    def _patch_backend(self, side_effect):
        for p in (
            mock.patch("imap_server.threads.deferToThread", side_effect=side_effect),
            mock.patch.object(imap_server, "BackendClient"),
        ):
            p.start()
            self.addCleanup(p.stop)

    def _server(self):
        server = SimpleIMAPServer()
        server.portal = Portal(SimpleRealm(), [CustomChecker()])
        transport = proto_helpers.StringTransport()
        server.makeConnection(transport)
        return server, transport

    def _output(self):
        return "\n".join(r.getMessage() for r in self.capture.records)

    def test_login_works_and_password_not_logged(self):
        self._patch_backend(_backend_ok)
        server, transport = self._server()
        server.dataReceived(b'A1 LOGIN user@example.com "' + SECRET.encode() + b'"\r\n')
        self.assertIn(b"A1 OK", transport.value())
        self.assertEqual(server.state, "auth")
        output = self._output()
        self.assertIn("Login succeeded for user@example.com", output)
        self.assertNotIn(SECRET, output)

    def test_login_failure_logged_without_password(self):
        self._patch_backend(
            lambda f, u, p: defer.fail(cred_error.UnauthorizedLogin("address_login failed: 401"))
        )
        server, transport = self._server()
        server.dataReceived(b'A1 LOGIN user@example.com "' + SECRET.encode() + b'"\r\n')
        self.assertIn(b"A1 NO", transport.value())
        output = self._output()
        self.assertIn("Login failed for user@example.com: address_login failed: 401", output)
        self.assertNotIn(SECRET, output)

    def test_unquoted_and_authenticate_variants_not_logged(self):
        self._patch_backend(_backend_ok)
        server, _ = self._server()
        server.dataReceived(b"A2 LOGIN user@example.com " + SECRET.encode() + b"\r\n")
        self.assertNotIn(SECRET, self._output())

        reply = base64.b64encode(b"\0user@example.com\0" + SECRET.encode())
        self.capture.records.clear()
        server, _ = self._server()
        server.dataReceived(b"A3 AUTHENTICATE PLAIN " + reply + b"\r\n")
        output = self._output()
        self.assertNotIn(SECRET, output)
        self.assertNotIn(reply.decode(), output)

    def test_server_echo_cases_not_logged(self):
        # Twisted echoes rejected arguments back in its BAD reply; the reply must
        # still reach the client, and the echoed text must not reach the logs.
        self._patch_backend(_backend_ok)
        lines = (
            b"A1 LOGIN john " + SECRET.encode() + b" extra\r\n",
            b"A1 LOGIN user {" + SECRET.encode() + b"}\r\n",
        )
        for line in lines:
            self.capture.records.clear()
            server, transport = self._server()
            server.dataReceived(line)
            self.assertTrue(transport.value())
            output = self._output()
            self.assertNotIn(SECRET, output)
            self.assertNotIn("'extra'", output)
            for r in self.capture.records:
                self.assertNotIn(SECRET, str(r.args))

    def test_no_raw_protocol_logging(self):
        self._patch_backend(_backend_ok)
        server, _ = self._server()
        server.dataReceived(b'A1 LOGIN user@example.com "' + SECRET.encode() + b'"\r\n')
        for r in self.capture.records:
            msg = r.getMessage()
            self.assertFalse(msg.startswith(("C:", "S:", "S-RAW:")), msg)
        self.assertNotIn("writeSequence", vars(server.transport))


if __name__ == "__main__":
    unittest.main()
