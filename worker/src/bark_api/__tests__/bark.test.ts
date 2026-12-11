import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore -- node --test needs the explicit .ts extension
import { defaultBarkSettings, htmlToText, normalizeBarkSettings, sendBarkPush } from '../bark.ts';

describe('normalizeBarkSettings', () => {
    it('keeps stored key on empty input, clears only on clearKey', () => {
        const existing = { ...defaultBarkSettings(), key: 'secret-key' };
        const kept = normalizeBarkSettings({ enabled: true, key: '' }, existing);
        assert.ok('settings' in kept && kept.settings.key === 'secret-key');
        const cleared = normalizeBarkSettings({ enabled: false, clearKey: true }, existing);
        assert.ok('settings' in cleared && cleared.settings.key === '');
    });

    it('rejects non-https and private server URLs', () => {
        for (const serverUrl of ['http://api.day.app', 'https://127.0.0.1', 'https://[::ffff:7f00:1]']) {
            const res = normalizeBarkSettings({ enabled: true, key: 'k', serverUrl }, defaultBarkSettings());
            assert.ok('error' in res, serverUrl);
        }
    });

    it('rejects server URLs with query or fragment', () => {
        for (const serverUrl of ['https://api.day.app?x=1', 'https://api.day.app/#frag', 'https://example.com/bark?a=b']) {
            const res = normalizeBarkSettings({ enabled: true, key: 'k', serverUrl }, defaultBarkSettings());
            assert.ok('error' in res, serverUrl);
        }
        const ok = normalizeBarkSettings({ enabled: true, key: 'k', serverUrl: 'https://example.com/bark/' }, defaultBarkSettings());
        assert.ok('settings' in ok && ok.settings.serverUrl === 'https://example.com/bark');
    });

    it('requires key when enabled and defaults level/group', () => {
        const res = normalizeBarkSettings({ enabled: true, key: '', level: 'bogus' as never }, defaultBarkSettings());
        assert.ok('error' in res);
        const ok = normalizeBarkSettings({ enabled: true, key: 'k', level: 'bogus' as never }, defaultBarkSettings());
        assert.ok('settings' in ok && ok.settings.level === 'active' && ok.settings.group === 'email');
    });
});

describe('sendBarkPush', () => {
    it('posts device_key in body, not URL, manual redirect', async () => {
        const original = globalThis.fetch;
        let seenUrl = ''; let seenInit: RequestInit = {};
        globalThis.fetch = (async (url: string, init: RequestInit) => {
            seenUrl = String(url); seenInit = init;
            return new Response(JSON.stringify({ code: 200 }), { status: 200 });
        }) as typeof fetch;
        try {
            const settings = { ...defaultBarkSettings(), enabled: true, key: 'my-key' };
            const res = await sendBarkPush(settings, 'title', 'body', { copy: '123456' });
            assert.equal(res.success, true);
            assert.equal(seenUrl, 'https://api.day.app/push');
            assert.ok(!seenUrl.includes('my-key'));
            assert.equal(seenInit.redirect, 'manual');
            const body = JSON.parse(String(seenInit.body));
            assert.equal(body.device_key, 'my-key');
            assert.equal(body.copy, '123456');
        } finally { globalThis.fetch = original; }
    });

    it('builds /push correctly even if stored serverUrl has query/fragment', async () => {
        const original = globalThis.fetch;
        let seenUrl = '';
        globalThis.fetch = (async (url: string) => {
            seenUrl = String(url);
            return new Response(JSON.stringify({ code: 200 }), { status: 200 });
        }) as typeof fetch;
        try {
            const settings = { ...defaultBarkSettings(), enabled: true, key: 'k', serverUrl: 'https://example.com/bark/?x=1#frag' };
            assert.equal((await sendBarkPush(settings, 't', 'b')).success, true);
            assert.equal(seenUrl, 'https://example.com/bark/push');
        } finally { globalThis.fetch = original; }
    });

    it('reports HTTP and business failures without throwing', async () => {
        const original = globalThis.fetch;
        globalThis.fetch = (async () => new Response('no', { status: 500 })) as typeof fetch;
        try {
            const settings = { ...defaultBarkSettings(), enabled: true, key: 'k' };
            assert.equal((await sendBarkPush(settings, 't', 'b')).success, false);
        } finally { globalThis.fetch = original; }
    });

    it('does not report success when HTTP 200 lacks a numeric code 200', async () => {
        const original = globalThis.fetch;
        const settings = { ...defaultBarkSettings(), enabled: true, key: 'k' };
        const bodies = [
            '<html>proxy page</html>',          // non-JSON
            JSON.stringify({ message: 'ok' }),  // missing code
            JSON.stringify({ code: '200' }),    // non-numeric code
            JSON.stringify({ code: 400 }),      // business failure
        ];
        try {
            for (const body of bodies) {
                globalThis.fetch = (async () => new Response(body, { status: 200 })) as typeof fetch;
                const res = await sendBarkPush(settings, 't', 'b');
                assert.equal(res.success, false, body);
            }
        } finally { globalThis.fetch = original; }
    });
});

describe('htmlToText', () => {
    it('decodes named, numeric and repeatedly-encoded entities', () => {
        assert.equal(htmlToText('<p>Tom &amp; Jerry &lt;3 &#65;&#x42; &copy;</p>'), 'Tom & Jerry <3 AB ©');
        assert.equal(htmlToText('&amp;#65; &amp;amp;#66; &amp;lt;'), 'A B <');
        assert.equal(htmlToText('a&nbsp;&nbsp;b &unknown; c'), 'a b &unknown; c');
        // Entities are case-sensitive; inherited names are not entities.
        assert.equal(htmlToText('&Aacute; &aacute; &constructor; &__proto__;'), 'Á á &constructor; &__proto__;');
        // Long runs of '&' without ';' stay linear and literal.
        assert.equal(htmlToText('&'.repeat(50000)).length, 50000);
    });

    it('strips style/script, collapses whitespace, survives unclosed <', () => {
        assert.equal(htmlToText('<style>.x{color:red}</style>Hello <b> brave </b>\n world'), 'Hello brave world');
        assert.equal(htmlToText('<script>alert(1)</script>hi'), 'hi');
        assert.equal(htmlToText('price < 100 and rising <'), 'price < 100 and rising <');
        assert.equal(htmlToText('x'.repeat(10000) + '<'.repeat(10000)).length, 20000);
    });
});
