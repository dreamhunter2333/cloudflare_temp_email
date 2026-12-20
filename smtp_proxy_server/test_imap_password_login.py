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


if __name__ == "__main__":
    unittest.main()
