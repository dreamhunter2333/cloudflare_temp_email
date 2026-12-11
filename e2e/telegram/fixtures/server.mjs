import { createServer } from 'node:http';
import { Readable } from 'node:stream';

const sessions = new Map();
const workerUrl = process.env.WORKER_URL ?? 'http://127.0.0.1:8787';
const bot = { id: 1, is_bot: true, first_name: 'Test Bot', username: 'e2e_test_bot' };

function session(token) {
  if (!sessions.has(token)) {
    sessions.set(token, { calls: [], webhook: null, commands: [] });
  }
  return sessions.get(token);
}

function botApi(state, method, payload) {
  state.calls.push({ method, payload });
  switch (method) {
    case 'getMe':
      return bot;
    case 'setWebhook':
      if (payload.secret_token && !/^[A-Za-z0-9_-]{1,256}$/.test(payload.secret_token)) {
        throw new Error('Invalid secret token');
      }
      state.webhook = payload;
      return true;
    case 'getWebhookInfo':
      return { url: state.webhook?.url ?? '', has_custom_certificate: false, pending_update_count: 0 };
    case 'setMyCommands':
      state.commands = payload.commands;
      return true;
    case 'getMyCommands':
      return state.commands;
    case 'sendMessage':
    case 'editMessageText':
      return { message_id: state.calls.length, chat: { id: Number(payload.chat_id), type: 'private' }, date: 0, text: payload.text };
    case 'answerCallbackQuery':
      return true;
    case 'sendMediaGroup':
      return [];
    default:
      throw new Error(`Unexpected Telegram method: ${method}`);
  }
}

async function readPayload(request) {
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) return request.json();
  const fields = await request.formData();
  const payload = {};
  for (const [name, value] of fields) {
    payload[name] = typeof value === 'string' ? value : { name: value.name, content: await value.text() };
  }
  payload.media = JSON.parse(payload.media);
  return payload;
}

async function deliver(token, state, { update, configuredSecret, secretHeader = state.webhook?.secret_token }) {
  const headers = { 'content-type': 'application/json', 'x-test-telegram-session': token };
  if (configuredSecret !== undefined) headers['x-test-telegram-webhook-secret'] = configuredSecret;
  if (secretHeader !== null && secretHeader !== undefined) headers['X-Telegram-Bot-Api-Secret-Token'] = secretHeader;
  const target = new URL(workerUrl);
  target.pathname = new URL(state.webhook.url).pathname;
  const response = await fetch(target, { method: 'POST', headers, body: JSON.stringify(update) });
  const body = await response.text();
  if (response.ok && body && response.headers.get('content-type')?.startsWith('application/json')) {
    const { method, ...payload } = JSON.parse(body);
    botApi(state, method, payload);
  }
  return { status: response.status, body };
}

createServer(async (incoming, response) => {
  const path = new URL(incoming.url, 'http://localhost').pathname;
  const send = (status, body) => {
    response.writeHead(status, { 'content-type': 'application/json' });
    response.end(JSON.stringify(body));
  };
  try {
    if (path === '/health') return send(200, { ok: true });
    const inspection = /^\/__test\/(e2e-tg-[\w-]+)(?:\/(update|disconnect|fail-send))?$/.exec(path);
    if (inspection && incoming.method === 'GET' && !inspection[2]) {
      return send(200, session(inspection[1]));
    }
    const match = /^\/bot(e2e-tg-[\w-]+)\/([\w]+)$/.exec(path);
    if (incoming.method !== 'POST' || (!match && !inspection?.[2])) {
      return send(404, { ok: false, description: 'Not found' });
    }
    if (inspection?.[2] === 'disconnect') {
      session(inspection[1]).disconnect = true;
      return send(200, { ok: true });
    }
    if (match?.[2] === 'setWebhook' && session(match[1]).disconnect) return incoming.socket.destroy();
    const request = new Request('http://localhost' + path, {
      method: 'POST', headers: incoming.headers, body: Readable.toWeb(incoming), duplex: 'half',
    });
    const payload = await readPayload(request);
    if (inspection?.[2] === 'update') return send(200, await deliver(inspection[1], session(inspection[1]), payload));
    if (inspection?.[2] === 'fail-send') {
      session(inspection[1]).sendFailureChatId = payload.chatId;
      return send(200, { ok: true });
    }
    const state = session(match[1]);
    if (match[2] === 'sendMessage' && state.sendFailureChatId === String(payload.chat_id)) {
      state.calls.push({ method: match[2], payload });
      return send(400, { ok: false, error_code: 400, description: 'Bad Request: chat not found' });
    }
    return send(200, { ok: true, result: botApi(state, match[2], payload) });
  } catch (error) {
    return send(400, { ok: false, error_code: 400, description: error.message });
  }
}).listen(Number(process.env.PORT ?? 8793), '0.0.0.0');
