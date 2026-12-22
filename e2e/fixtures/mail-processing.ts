const PROVIDER_ORIGIN = 'https://mail-processing.e2e.invalid';
const API_KEY = 'e2e-mail-processing-key';
const MODEL = 'e2e-mail-model';

type Message = { role: string; content: string };

function checkGenerationRequest(text: string, maxOutputTokens: number) {
    if (maxOutputTokens !== 8192) throw new Error('Unexpected output token limit');
    if (text.includes('fixture-provider-timeout')) throw new DOMException('Fixture timeout', 'TimeoutError');
}

function mockText(instruction: string, text: string): string {
    if (text.includes('fixture-provider-failure')) throw new Error('Fixture provider failed');
    const language = instruction.includes('Simplified Chinese') ? 'zh' : instruction.includes('Japanese') ? 'ja' : 'en';
    if (instruction.startsWith('Summarize')) return `Summary (${language}): ${text}`;
    if (text.includes('fixture-invalid-translation')) return 'Not a JSON translation';
    const mail = JSON.parse(text) as { subject: string; text?: string; html?: string };
    const subject = mail.subject && `Translation (${language}): ${mail.subject}`;
    if (mail.html) {
        if (!instruction.includes('original HTML tags')) throw new Error('HTML layout instructions are missing');
        if (mail.html.includes('fixture-invalid-html-output')) return JSON.stringify({ subject });
        if (mail.html.includes('fixture-empty-html-output')) return JSON.stringify({ subject: '', html: '' });
        if (mail.html.includes('fixture-changed-html')) {
            return JSON.stringify({ subject, html: '<h2 onfocus="">Translated notice</h2><a href="https://example.test/changed">Open account</a>' });
        }
        const html = mail.html.replace(/>([^<>]+)</g, (match, value: string) =>
            value.trim() ? `>Translation (${language}): ${value}<` : match);
        return JSON.stringify({ subject, html });
    }
    return JSON.stringify({
        subject,
        text: mail.text && `Translation (${language}): ${mail.text}`,
    });
}

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (url.origin !== PROVIDER_ORIGIN) return originalFetch(input, init);

    const request = new Request(input, init);
    const body = await request.json<{
        model: string; messages?: Message[]; system?: string; instructions?: string; input?: string;
        store?: boolean; max_tokens?: number; max_completion_tokens?: number; max_output_tokens?: number;
    }>();
    if (request.method !== 'POST' || request.redirect !== 'manual' || body.model !== MODEL
        || request.headers.has('cookie') || request.headers.has('x-custom-auth')
        || request.headers.has('x-user-token')) return new Response(null, { status: 400 });
    if (url.pathname === '/redirect/chat/completions') {
        return new Response(null, { status: 302, headers: { location: PROVIDER_ORIGIN + '/v1/chat/completions' } });
    }
    if (url.pathname === '/v1/messages') {
        if (request.headers.get('x-api-key') !== API_KEY || !request.headers.has('anthropic-version')
            || !body.system || body.messages?.length !== 1 || body.messages[0].role !== 'user' || !body.max_tokens) {
            return new Response(null, { status: 400 });
        }
        const text = body.messages[0].content;
        checkGenerationRequest(text, body.max_tokens);
        return Response.json({
            stop_reason: text.includes('fixture-token-limit') ? 'max_tokens' : 'end_turn',
            content: [{ type: 'text', text: mockText(body.system, text) }],
        });
    }
    if (request.headers.get('authorization') !== `Bearer ${API_KEY}` || body.store !== false) {
        return new Response(null, { status: 400 });
    }
    if (url.pathname === '/v1/responses' && body.instructions && body.input && body.max_output_tokens) {
        checkGenerationRequest(body.input, body.max_output_tokens);
        return Response.json({
            status: body.input.includes('fixture-token-limit') ? 'incomplete' : 'completed',
            output: [
                { type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text: mockText(body.instructions, body.input) }] },
            ],
        });
    }
    if (url.pathname === '/v1/chat/completions' && body.messages?.[0]?.role === 'system'
        && body.messages[1]?.role === 'user' && body.max_completion_tokens) {
        const [system, user] = body.messages;
        checkGenerationRequest(user.content, body.max_completion_tokens);
        return Response.json({ choices: [{
            finish_reason: user.content.includes('fixture-token-limit') ? 'length' : 'stop',
            message: { content: mockText(system.content, user.content) },
        }] });
    }
    return new Response(null, { status: 400 });
};

export function mailProcessingTestEnv(request: Request, env: Bindings): Partial<Bindings> {
    const review = request.headers.get('x-test-send-review');
    if (review) {
        return {
            ENABLE_AI_SEND_REVIEW: review,
            AI: { run: async (model: string, input: { state: string; questions: { abuse: { type: string } } }) => {
                if (model !== '@cf/cloudflare/clef-flash' || input.questions.abuse.type !== 'noul') return {};
                const mail = JSON.parse(input.state);
                if (mail.content === 'failure') throw new Error('Synthetic review failure');
                if (mail.to_mail || mail.token || mail.content === 'invalid') return {};
                if (mail.subject === 'HTML review' && mail.content !== 'Before https://example.invalid/ After') return {};
                return { answers: { abuse: { type: 'noul', noul: mail.content === 'flagged' ? 0.99 : 0.01 } } };
            } } as unknown as Ai,
        };
    }
    const testProtocol = request.headers.get('x-test-mail-processing-provider');
    const protocol = testProtocol || env.MAIL_PROCESSING_PROVIDER;
    const settings = {
        ENABLE_MAIL_PROCESSING: request.headers.get('x-test-mail-processing-enabled') ?? (testProtocol ? true : env.ENABLE_MAIL_PROCESSING),
        ENABLE_MAIL_PROCESSING_READ_FROM_SERVER: request.headers.get('x-test-mail-processing-read-from-server') ?? env.ENABLE_MAIL_PROCESSING_READ_FROM_SERVER,
        MAIL_PROCESSING_MAX_INPUT_LENGTH: request.headers.get('x-test-mail-processing-max-input-length') ?? env.MAIL_PROCESSING_MAX_INPUT_LENGTH,
    };
    if (protocol === 'workers-ai') {
        const summaryPrompt = request.headers.get('x-test-summary-prompt');
        const translationPrompt = request.headers.get('x-test-translation-prompt');
        return {
            ...settings,
            MAIL_PROCESSING_PROVIDER: protocol,
            MAIL_PROCESSING_SUMMARY_PROMPT: summaryPrompt || undefined,
            MAIL_PROCESSING_TRANSLATION_PROMPT: translationPrompt || undefined,
            AI: { run: async (_: string, input: { messages: Message[]; max_tokens: number }) => {
                const instruction = input.messages[0].content;
                const expected = instruction.startsWith('Summarize') ? summaryPrompt : translationPrompt;
                if (expected && !instruction.includes(expected)) throw new Error('Configured prompt is missing');
                const text = input.messages[1].content;
                checkGenerationRequest(text, input.max_tokens);
                if (text.includes('fixture-token-limit')) {
                    return { response: 'Truncated result', usage: { completion_tokens: input.max_tokens } };
                }
                if (text.includes('fixture-finish-length')) {
                    return { choices: [{ finish_reason: 'length', message: { content: 'Truncated result' } }] };
                }
                if (text.includes('fixture-finish-stop')) {
                    return { choices: [{ finish_reason: 'stop', message: { content: 'Complete summary' } }] };
                }
                return { response: mockText(instruction, text) };
            } } as unknown as Ai,
        };
    }
    if (protocol === 'openai-chat' || protocol === 'openai-responses' || protocol === 'claude-messages') {
        return {
            ...settings,
            MAIL_PROCESSING_PROVIDER: protocol,
            MAIL_PROCESSING_BASE_URL: `${PROVIDER_ORIGIN}/v1`,
            MAIL_PROCESSING_MODEL: MODEL,
            MAIL_PROCESSING_API_KEY: API_KEY,
        };
    }
    return {};
}
