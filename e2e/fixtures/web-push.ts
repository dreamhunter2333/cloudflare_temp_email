import { AsyncLocalStorage } from 'node:async_hooks';
import { validPushEndpoint } from '../../worker/src/email/web_push';

const recordings = new AsyncLocalStorage<unknown[]>();
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    const calls = recordings.getStore();
    if (!calls || typeof input !== 'string' || !validPushEndpoint(input)
        || !new Headers(init?.headers).get('authorization')?.startsWith('vapid ')) return originalFetch(input, init);
    const request = new Request(input, init);
    const { headers, method, url } = request;
    calls.push({
        url, method, redirect: request.redirect,
        encoding: headers.get('content-encoding'),
        authorization: headers.get('authorization'),
        ttl: headers.get('ttl'),
        body: Array.from(new Uint8Array(await request.arrayBuffer())),
    });
    return new Response(null, { status: url.endsWith('/expired') ? 410 : 201 });
};

// Recreate the recipient after the mail is stored, while the Worker is forwarding it.
export async function recreatePushMailbox(db: D1Database, address: string) {
    const value = await db.prepare(
        "SELECT value FROM mailbox_settings WHERE address_id = (SELECT id FROM address WHERE name = ?) " +
        "AND scope = 'web_push' AND key = 'subscription'"
    ).bind(address).first<string>('value');
    await db.batch([
        db.prepare('DELETE FROM raw_mails WHERE address = ?').bind(address),
        db.prepare('DELETE FROM address WHERE name = ?').bind(address),
        db.prepare('INSERT INTO address (name) VALUES (?)').bind(address),
        db.prepare('INSERT INTO mailbox_settings (address_id, scope, key, value, expires_at) ' +
            "SELECT id, 'web_push', 'subscription', json_set(?, '$.bindingId', ?), ? FROM address WHERE name = ?")
            .bind(value, crypto.randomUUID(), Date.now() + 60000, address),
    ]);
}

export async function recordWebPush(receive: (ctx: ExecutionContext) => Promise<void>) {
    const tasks: Promise<unknown>[] = [];
    const calls: unknown[] = [];
    await recordings.run(calls, () => receive({
        waitUntil(task) { tasks.push(task); },
    } as ExecutionContext));
    await Promise.all(tasks);
    return calls;
}
