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

    def test_logger_not_forced_to_debug(self):
        self.assertGreaterEqual(imap_server._logger.level, logging.INFO)


if __name__ == "__main__":
    unittest.main()
