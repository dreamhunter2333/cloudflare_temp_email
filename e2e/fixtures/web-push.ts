import { AsyncLocalStorage } from 'node:async_hooks';

const recordings = new AsyncLocalStorage<unknown[]>();
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    const calls = recordings.getStore();
    if (!calls) return originalFetch(input, init);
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

export async function recordWebPush(receive: (ctx: ExecutionContext) => Promise<void>) {
    const tasks: Promise<unknown>[] = [];
    const calls: unknown[] = [];
    await recordings.run(calls, () => receive({
        waitUntil(task) { tasks.push(task); },
    } as ExecutionContext));
    await Promise.all(tasks);
    return calls;
}
