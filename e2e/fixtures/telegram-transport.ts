import { AsyncLocalStorage } from 'node:async_hooks';
import { Telegram } from 'telegraf';

export const telegramRecording = new AsyncLocalStorage<{ method: string; payload: unknown }[] | undefined>();
export const telegramMock = new AsyncLocalStorage<{ apiRoot: string; token: string }>();

const callApi = Telegram.prototype.callApi;
Telegram.prototype.callApi = function (this: Telegram, ...args: Parameters<typeof callApi>) {
    const mock = telegramMock.getStore();
    if (mock?.token === this.token) {
        this.options.apiRoot = mock.apiRoot;
        this.options.agent = undefined;
        return callApi.apply(this, args);
    }
    const calls = telegramRecording.getStore();
    if (!calls) return callApi.apply(this, args);
    calls.push({ method: args[0], payload: args[1] });
    return Promise.resolve({ message_id: calls.length });
} as typeof callApi;

const fetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
    const mock = telegramMock.getStore();
    if (mock && typeof input === 'string' && input.startsWith(`https://api.telegram.org/bot${mock.token}/`)) {
        return fetch(new URL(new URL(input).pathname, mock.apiRoot), init);
    }
    return fetch(input, init);
};
