import { validateOutboundUrl } from '../utils/ssrf';

const DEFAULT_WORKERS_AI_MODEL = '@cf/meta/llama-3.1-8b-instruct-fast';
const MAX_OUTPUT_TOKENS = 8192;

type Protocol = 'openai-chat' | 'openai-responses' | 'claude-messages';
type HttpProvider = { protocol: Protocol; model: string; url: URL; apiKey: string; cache?: 'no-store' };
type Provider = { protocol: 'workers-ai'; model: string; ai: Ai } | HttpProvider;

const PATHS = {
    'openai-chat': '/chat/completions',
    'openai-responses': '/responses',
    'claude-messages': '/messages',
};

export function getPublicMailProxyBase(value: unknown): URL | null {
    if (typeof value !== 'string' || validateOutboundUrl(value, { httpsOnly: true })) return null;
    const url = new URL(value.trim());
    if (url.search || url.hash) return null;
    const hostname = url.hostname.replace(/\.$/, '');
    // Unlike webhooks, model endpoints require a hostname, not an IP literal.
    if (!hostname.includes('.') || /^\d+(?:\.\d+){3}$/.test(hostname)
        || /(?:^|\.)home\.arpa$/.test(hostname)) return null;
    return url;
}

export function getCustomMailProxyProvider(
    base: URL, config: { protocol?: unknown; model?: unknown; apiKey?: unknown },
): HttpProvider | null {
    const { protocol } = config;
    if (protocol !== 'openai-chat' && protocol !== 'openai-responses' && protocol !== 'claude-messages') return null;
    const model = typeof config.model === 'string' ? config.model.trim() : '';
    const apiKey = typeof config.apiKey === 'string' ? config.apiKey.trim() : '';
    if (!model || model.length > 256 || !apiKey || apiKey.length > 4096 || /[^\x21-\x7e]/.test(apiKey)) return null;
    const url = new URL(base.href);
    url.pathname = url.pathname.replace(/\/+$/, '') + PATHS[protocol];
    return { protocol, model, url, apiKey, cache: 'no-store' };
}

export function getMailProcessingProvider(env: Bindings): Provider | null {
    return resolveMailProvider({
        protocol: env.MAIL_PROCESSING_PROVIDER, model: env.MAIL_PROCESSING_MODEL,
        apiKey: env.MAIL_PROCESSING_API_KEY, baseUrl: env.MAIL_PROCESSING_BASE_URL,
        ai: env.AI, defaultModel: DEFAULT_WORKERS_AI_MODEL,
    });
}

export function resolveMailProvider(config: {
    protocol?: string; model?: string; apiKey?: string; baseUrl?: string; ai: Ai; defaultModel: string;
}): Provider | null {
    const { protocol, ai } = config;
    const model = typeof config.model === 'string' ? config.model.trim() : '';
    if (protocol === 'workers-ai' && ai) {
        return { protocol, model: model || config.defaultModel, ai };
    }
    if (protocol !== 'openai-chat' && protocol !== 'openai-responses' && protocol !== 'claude-messages') {
        return null;
    }
    const apiKey = typeof config.apiKey === 'string' ? config.apiKey.trim() : '';
    if (!model || !apiKey) return null;
    const defaultBase = protocol === 'claude-messages' ? 'https://api.anthropic.com/v1' : 'https://api.openai.com/v1';
    const base = typeof config.baseUrl === 'string' ? config.baseUrl.trim() : '';
    const url = URL.parse(base || defaultBase);
    if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null;
    url.pathname = url.pathname.replace(/\/+$/, '') + PATHS[protocol];
    return { protocol, model, url, apiKey };
}

type TextBlock = { type: string; text?: string };
type ProviderResponse = {
    response?: string;
    usage?: { completion_tokens?: number };
    choices?: { finish_reason?: string; message?: { content?: string } }[];
    status?: string;
    output?: { type: string; content?: TextBlock[] }[];
    content?: TextBlock[];
    stop_reason?: string;
};

const textBlocks = (blocks: TextBlock[], type: string): string => blocks
    .filter(block => block.type === type && typeof block.text === 'string')
    .map(block => block.text)
    .join('\n');

async function requestProvider(provider: HttpProvider, body: object, authHeaders: Record<string, string>, signal?: AbortSignal) {
    const response = await fetch(provider.url, {
        method: 'POST', headers: { 'content-type': 'application/json', ...authHeaders }, body: JSON.stringify(body),
        redirect: 'manual', cache: provider.cache, signal: signal ?? AbortSignal.timeout(120_000),
    });
    if (!response.ok) throw new Error('Mail processing provider request failed');
    return response.json<ProviderResponse>();
}

export async function generateMailText(
    provider: Provider, instruction: string, text: string,
    { maxTokens = MAX_OUTPUT_TOKENS, signal }: { maxTokens?: number; signal?: AbortSignal } = {},
): Promise<string> {
    const messages = [{ role: 'system' as const, content: instruction }, { role: 'user' as const, content: text }];
    if (provider.protocol === 'workers-ai') {
        const result = await provider.ai.run(provider.model as keyof AiModels, {
            messages, max_tokens: maxTokens, stream: false,
        }, { signal }) as ProviderResponse;
        const choice = result.choices?.[0];
        if (choice?.finish_reason) {
            if (choice.finish_reason !== 'stop') return '';
            return result.response || choice.message?.content || '';
        }
        if ((result.usage?.completion_tokens ?? 0) >= maxTokens) return '';
        return result.response || '';
    }

    const { protocol, model, apiKey } = provider;
    if (protocol === 'claude-messages') {
        const result = await requestProvider(provider, {
            model, system: instruction, messages: [messages[1]], max_tokens: maxTokens,
        }, { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' }, signal);
        return result.stop_reason === 'end_turn' ? textBlocks(result.content || [], 'text') : '';
    }

    const authorization = { authorization: `Bearer ${apiKey}` };
    if (protocol === 'openai-responses') {
        const result = await requestProvider(provider, {
            model, instructions: instruction, input: text, max_output_tokens: maxTokens, store: false,
        }, authorization, signal);
        if (result.status !== 'completed') return '';
        const blocks = (result.output || []).filter(item => item.type === 'message').flatMap(item => item.content || []);
        return textBlocks(blocks, 'output_text');
    }

    const result = await requestProvider(provider, {
        model, messages, max_completion_tokens: maxTokens, store: false,
    }, authorization, signal);
    const choice = result.choices?.[0];
    return choice?.finish_reason === 'stop' ? choice.message?.content || '' : '';
}
