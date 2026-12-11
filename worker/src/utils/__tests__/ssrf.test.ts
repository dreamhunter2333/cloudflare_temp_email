import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore -- node --test needs the explicit .ts extension
import { validateOutboundUrl } from '../ssrf.ts';

describe('validateOutboundUrl', () => {
    it('allows public http/https URLs', () => {
        for (const url of [
            'https://api.day.app/push',
            'https://example.com/hook?x=1',
            'http://example.com/hook',
            'https://8.8.8.8/hook',
            'https://[2606:4700:4700::1111]/hook',
        ]) assert.equal(validateOutboundUrl(url), null, url);
    });

    it('rejects private, loopback and metadata targets', () => {
        for (const url of [
            'http://127.0.0.1/admin',
            'http://10.0.0.5/',
            'http://172.16.0.1/',
            'http://192.168.1.1/',
            'http://169.254.169.254/latest/meta-data/',
            'http://100.64.0.1/',
            'http://0.0.0.0/',
            'https://localhost:8080/',
            'https://foo.local/',
            'https://metadata.google.internal/',
            'https://[::1]/',
            'https://[fe80::1]/',
            'https://[fd00::1]/',
        ]) assert.notEqual(validateOutboundUrl(url), null, url);
    });

    it('matches documentation/special /24s exactly, allows neighbours', () => {
        for (const url of [
            'https://192.0.0.1/', 'https://192.0.2.1/', 'https://198.51.100.1/', 'https://203.0.113.1/',
        ]) assert.notEqual(validateOutboundUrl(url), null, url);
        for (const url of [
            'https://192.0.1.1/', 'https://192.0.3.1/', 'https://198.51.101.1/', 'https://203.0.114.1/', 'https://203.1.113.1/',
        ]) assert.equal(validateOutboundUrl(url), null, url);
    });

    it('rejects encoded and IPv4-mapped forms', () => {
        for (const url of [
            'http://2130706433/',
            'http://0x7f000001/',
            'http://0177.0.0.1/',
            'https://[::ffff:127.0.0.1]/',
            'https://[::ffff:7f00:1]/',
            'https://[::ffff:a9fe:a9fe]/', // 169.254.169.254
        ]) assert.notEqual(validateOutboundUrl(url), null, url);
    });

    it('rejects credentials, bad schemes and httpsOnly violations', () => {
        assert.notEqual(validateOutboundUrl('https://user:pass@example.com/'), null);
        assert.notEqual(validateOutboundUrl('ftp://example.com/'), null);
        assert.notEqual(validateOutboundUrl('http://example.com/', { httpsOnly: true }), null);
        assert.equal(validateOutboundUrl('https://example.com/', { httpsOnly: true }), null);
        assert.notEqual(validateOutboundUrl(''), null);
        assert.notEqual(validateOutboundUrl('not a url'), null);
    });
});
