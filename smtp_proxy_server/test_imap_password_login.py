"""Regression tests for IMAP address-password login."""
import hashlib
import json
import unittest
from types import SimpleNamespace
from unittest import mock

from twisted.cred import error as cred_error

import imap_server


def _response(status, jwt=None):
    return SimpleNamespace(
        status_code=status,
        json=lambda: {"jwt": jwt} if jwt else {},
    )


class IMAPPasswordLoginTest(unittest.TestCase):

    @mock.patch.object(imap_server.httpx, "post")
    def test_plaintext_address_password_is_hashed_before_login(self, post):
        post.return_value = _response(200, "jwt-token")
        result = imap_server.CustomChecker._login_with_password("user@example.com", "s3cret")

        post.assert_called_once()
        payload = post.call_args.kwargs["json"]
        self.assertEqual(payload["email"], "user@example.com")
        self.assertEqual(payload["password"], hashlib.sha256(b"s3cret").hexdigest())
        self.assertEqual(json.loads(result), {"username": "user@example.com", "password": "jwt-token"})

    @mock.patch.object(imap_server.httpx, "post")
    def test_existing_sha256_digest_is_not_double_hashed(self, post):
        digest = hashlib.sha256(b"s3cret").hexdigest()
        post.return_value = _response(200, "jwt-token")
        imap_server.CustomChecker._login_with_password("user@example.com", digest)

        post.assert_called_once()
        self.assertEqual(post.call_args.kwargs["json"]["password"], digest)

    @mock.patch.object(imap_server.httpx, "post")
    def test_failed_plaintext_login_raises_unauthorized(self, post):
        post.return_value = _response(401)
        with self.assertRaises(cred_error.UnauthorizedLogin):
            imap_server.CustomChecker._login_with_password("user@example.com", "wrong")
        self.assertEqual(post.call_count, 1)


    @mock.patch.object(imap_server.httpx, "post")
    def test_ambiguous_digest_401_falls_back_to_hashed_password(self, post):
        ambiguous = "a" * 64
        post.side_effect = [_response(401), _response(200, "jwt-token")]
        result = imap_server.CustomChecker._login_with_password("user@example.com", ambiguous)

        self.assertEqual(post.call_count, 2)
        self.assertEqual(post.call_args_list[0].kwargs["json"]["password"], ambiguous)
        self.assertEqual(
            post.call_args_list[1].kwargs["json"]["password"],
            hashlib.sha256(ambiguous.encode("utf-8")).hexdigest(),
        )
        self.assertEqual(json.loads(result), {"username": "user@example.com", "password": "jwt-token"})

    @mock.patch.object(imap_server.httpx, "post")
    def test_non_401_status_stops_after_one_call(self, post):
        ambiguous = "a" * 64
        for status in (403, 404, 429, 500, 503):
            with self.subTest(status=status):
                post.reset_mock()
                post.return_value = _response(status)
                with self.assertRaises(cred_error.UnauthorizedLogin):
                    imap_server.CustomChecker._login_with_password("user@example.com", ambiguous)
                self.assertEqual(post.call_count, 1)

    @mock.patch.object(imap_server.httpx, "post")
    def test_transport_error_after_401_raises_unauthorized(self, post):
        ambiguous = "a" * 64
        post.side_effect = [_response(401), imap_server.httpx.ReadTimeout("timed out")]
        with self.assertRaises(cred_error.UnauthorizedLogin) as ctx:
            imap_server.CustomChecker._login_with_password("user@example.com", ambiguous)

        self.assertEqual(post.call_count, 2)
        message = str(ctx.exception)
        self.assertNotIn(ambiguous, message)
        self.assertNotIn("user@example.com", message)

    @mock.patch.object(imap_server.httpx, "post")
    def test_transport_error_on_first_call_stops(self, post):
        post.side_effect = imap_server.httpx.ConnectError("connection refused")
        with self.assertRaises(cred_error.UnauthorizedLogin) as ctx:
            imap_server.CustomChecker._login_with_password("user@example.com", "s3cret")

        self.assertEqual(post.call_count, 1)
        message = str(ctx.exception)
        self.assertNotIn("s3cret", message)
        self.assertNotIn("user@example.com", message)


if __name__ == "__main__":
    unittest.main()
