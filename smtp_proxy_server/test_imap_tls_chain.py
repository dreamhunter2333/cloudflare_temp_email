"""Regression test: IMAP STARTTLS must send the whole certificate chain.

With a fullchain PEM (leaf + intermediate) as `imap_tls_cert`, the IMAP
server only sent the leaf certificate, so clients that don't already have
the intermediate failed with "unable to get local issuer certificate".
The SMTP server loads the same file with `load_cert_chain()` and sends
the full chain.
"""
import datetime
import os
import tempfile
import unittest
from unittest import mock

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID
from OpenSSL import SSL

import imap_server
from config import settings


def _make_cert(common_name, public_key, issuer_name, issuer_key, is_ca):
    now = datetime.datetime.now(datetime.timezone.utc)
    return (
        x509.CertificateBuilder()
        .subject_name(x509.Name(
            [x509.NameAttribute(NameOID.COMMON_NAME, common_name)]))
        .issuer_name(issuer_name)
        .public_key(public_key)
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - datetime.timedelta(days=1))
        .not_valid_after(now + datetime.timedelta(days=1))
        .add_extension(
            x509.BasicConstraints(ca=is_ca, path_length=None), critical=True)
        .sign(issuer_key, hashes.SHA256())
    )


def _pem(cert):
    return cert.public_bytes(serialization.Encoding.PEM)


def _handshake(client, server):
    """Run a TLS handshake between two memory-BIO connections."""
    for _ in range(20):
        done = True
        for conn in (client, server):
            try:
                conn.do_handshake()
            except SSL.WantReadError:
                done = False
        for src, dst in ((client, server), (server, client)):
            try:
                dst.bio_write(src.bio_read(65536))
            except SSL.WantReadError:
                pass
        if done:
            return
    raise AssertionError("TLS handshake did not complete")


class ImapTLSChainTest(unittest.TestCase):

    def setUp(self):
        tmpdir = tempfile.TemporaryDirectory()
        self.addCleanup(tmpdir.cleanup)

        root_key = ec.generate_private_key(ec.SECP256R1())
        root_name = x509.Name(
            [x509.NameAttribute(NameOID.COMMON_NAME, "Test Root CA")])
        inter_key = ec.generate_private_key(ec.SECP256R1())
        inter = _make_cert("Test Intermediate CA", inter_key.public_key(),
                           root_name, root_key, is_ca=True)
        leaf_key = ec.generate_private_key(ec.SECP256R1())
        leaf = _make_cert("imap.example.com", leaf_key.public_key(),
                          inter.subject, inter_key, is_ca=False)

        self.cert_path = os.path.join(tmpdir.name, "fullchain.pem")
        self.key_path = os.path.join(tmpdir.name, "privkey.pem")
        with open(self.cert_path, "wb") as f:
            f.write(_pem(leaf) + _pem(inter))
        with open(self.key_path, "wb") as f:
            f.write(leaf_key.private_bytes(
                serialization.Encoding.PEM,
                serialization.PrivateFormat.PKCS8,
                serialization.NoEncryption(),
            ))

    def _server_context(self):
        with mock.patch.object(settings, "imap_tls_cert", self.cert_path), \
                mock.patch.object(settings, "imap_tls_key", self.key_path), \
                mock.patch.object(imap_server.reactor, "listenTCP") as listen, \
                mock.patch.object(imap_server.reactor, "run"):
            imap_server.start_imap_server()
        factory = listen.call_args.args[1]
        return factory._context_factory.getContext()

    def test_starttls_sends_intermediate_certificate(self):
        server = SSL.Connection(self._server_context(), None)
        server.set_accept_state()
        client = SSL.Connection(SSL.Context(SSL.TLS_CLIENT_METHOD), None)
        client.set_connect_state()

        _handshake(client, server)

        chain = [cert.get_subject().CN for cert in client.get_peer_cert_chain()]
        self.assertEqual(chain, ["imap.example.com", "Test Intermediate CA"])


if __name__ == "__main__":
    unittest.main()
