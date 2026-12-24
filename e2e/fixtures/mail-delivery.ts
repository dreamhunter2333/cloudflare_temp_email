import { AsyncLocalStorage } from 'node:async_hooks';
import worker from '../../worker/src/worker';

const delivery = new AsyncLocalStorage<string[]>();
const originalFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const attempts = delivery.getStore();
  if (!attempts) return originalFetch(input, init);
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.origin !== 'https://api.resend.com') return originalFetch(input, init);

  const request = new Request(input, init);
  const token = request.headers.get('authorization');
  if (token === 'Bearer re_test_503' || token === 'Bearer re_test_403') {
    const status = token.endsWith('503') ? 503 : 403;
    attempts.push('resend-' + status);
    return new Response('<html>Error</html>', { status });
  }
  if (token === 'Bearer re_test_ok') {
    attempts.push('resend-ok');
    return Response.json({ id: 'test-message' });
  }
  if (token === 'Bearer re_test_limited') {
    attempts.push('resend-limited');
    return Response.json({ name: 'rate_limit_exceeded', message: 'Resend limited' }, { status: 429 });
  }
  attempts.push('resend-invalid');
  return Response.json({ name: 'invalid_api_key', message: 'Invalid test token' }, { status: 403 });
};

export async function testMailDelivery(request: Request, env: Bindings, ctx: ExecutionContext) {
  const attempts: string[] = [];
  const mode = request.headers.get('x-test-mail-delivery');
  const providers = request.headers.get('x-test-mail-backups');
  const mockBinding = {
    async send(message: EmailMessage | EmailMessageBuilder) {
      const from = typeof message.from === 'string' ? message.from : message.from.email;
      attempts.push(('raw' in message ? 'verified:' : 'binding:') + from);
      if (mode === 'recreate') {
        await env.DB.batch([
          env.DB.prepare('DELETE FROM address WHERE name = ?').bind(from),
          env.DB.prepare('INSERT INTO address (name) VALUES (?)').bind(from),
          env.DB.prepare('UPDATE address_sender SET balance = 7 WHERE address = ?').bind(from),
        ]);
        return { messageId: 'test-message' };
      }
      if (mode === 'ok') return { messageId: 'test-message' };
      const code = mode === 'denied' ? 'E_RECIPIENT_NOT_ALLOWED' : 'E_DAILY_LIMIT_EXCEEDED';
      throw Object.assign(new Error(code), { code });
    },
  };
  const bindings = {
    ...env,
    SEND_MAIL: mockBinding,
    SMTP_CONFIG: undefined,
    RESEND_TOKEN: mode === 'resend' ? 're_test_limited' : undefined,
    SEND_MAIL_FALLBACK_PROVIDERS: providers?.replace('"mailpit"', String(env.SMTP_CONFIG)),
  };
  const result = await delivery.run(attempts, () => worker.fetch(request, bindings, ctx));
  const response = new Response(result.body, result);
  response.headers.set('x-test-mail-attempts', JSON.stringify(attempts));
  return response;
}
