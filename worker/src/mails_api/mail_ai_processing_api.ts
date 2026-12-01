import type { Context, Next } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { routePath } from 'hono/route';
import { resolveRawEmail } from '../gzip';
import i18n from '../i18n';
import { getMailProcessingInputLimit, getMailProcessingProviderForAddress, isMailProcessingLanguage, summarizeMail, translateMail } from '../mail_ai_processing';
import type { RawMailRow } from '../models';
import { getBooleanValue, htmlToText } from '../utils';
import { commonParseMail } from '../utils/mail_parser';

type MailProcessingRequest = { subject?: unknown; text?: unknown; html?: unknown; targetLanguage?: unknown; format?: unknown };
type MailAction = 'summarize' | 'translate';
type MailContent = { subject: string; text?: string; html?: string };

function limitBody(c: Context<HonoCustomType>, next: Next) {
    // A JSON escape can take up to six bytes per input code unit.
    return bodyLimit({
        maxSize: Math.max(96 * 1024, getMailProcessingInputLimit(c.env) * 6 + 1024),
        onError: c => c.text(i18n.getMessagesbyContext(c).MailProcessingTooLongMsg, 413),
    })(c, next);
}

function getClientContent(body: MailProcessingRequest, action: MailAction): MailContent | null {
    if (typeof body.subject !== 'string') return null;
    const subject = body.subject.trim();
    if (body.html === undefined && typeof body.text === 'string') return { subject, text: body.text.trim() };
    if (action === 'translate' && typeof body.html === 'string' && body.text === undefined) {
        return { subject, html: body.html.trim() };
    }
    return null;
}

async function getStoredContent(db: D1Database, row: RawMailRow, body: MailProcessingRequest, action: MailAction): Promise<MailContent | null> {
    const parsed = await commonParseMail({ rawEmail: await resolveRawEmail(db, row) });
    if (!parsed) return null;
    const subject = parsed.subject.trim();
    const text = parsed.text.trim();
    const html = parsed.html.trim();
    if (action === 'summarize') return { subject, text: text || htmlToText(html) };
    const format = body.format ?? (typeof body.text === 'string' ? 'text' : 'html');
    if (format === 'html' && html) return { subject, html };
    return { subject, text };
}

async function checkRateLimit(c: Context<HonoCustomType>): Promise<Response | undefined> {
    const reqIp = c.req.header('cf-connecting-ip');
    if (!reqIp || !c.env.RATE_LIMITER) return;
    const { success } = await c.env.RATE_LIMITER.limit({ key: `${routePath(c)}|${reqIp}` });
    if (!success) return c.text(`IP=${reqIp} Rate limit exceeded for ${c.req.path}`, 429);
}

async function processMail(c: Context<HonoCustomType>, action: MailAction): Promise<Response> {
    const msgs = i18n.getMessagesbyContext(c);
    const { address } = c.get('jwtPayload');
    const provider = await getMailProcessingProviderForAddress(c, address);
    if (!provider) return c.text(msgs.MailProcessingDisabledMsg, 403);

    const mailId = Number(c.req.param('mail_id'));
    if (!Number.isSafeInteger(mailId) || mailId < 1) return c.text(msgs.InvalidMailIdMsg, 400);
    const body = await c.req.json<MailProcessingRequest | null>();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return c.text(msgs.InvalidRequestBodyMsg, 400);
    const targetLanguage = action === 'translate' ? body.targetLanguage : undefined;
    if (targetLanguage !== undefined && !isMailProcessingLanguage(targetLanguage)) {
        return c.text(msgs.InvalidRequestBodyMsg, 400);
    }
    const readFromServer = getBooleanValue(c.env.ENABLE_MAIL_PROCESSING_READ_FROM_SERVER);
    if (readFromServer && body.format !== undefined && body.format !== 'text' && body.format !== 'html') {
        return c.text(msgs.InvalidRequestBodyMsg, 400);
    }
    const clientContent = readFromServer ? null : getClientContent(body, action);
    if (!readFromServer && !clientContent) return c.text(msgs.InvalidRequestBodyMsg, 400);

    const row = await c.env.DB.prepare(readFromServer
        ? 'SELECT * FROM raw_mails WHERE id = ? AND address = ?'
        : 'SELECT id FROM raw_mails WHERE id = ? AND address = ?'
    ).bind(mailId, address).first<RawMailRow>();
    if (!row) return c.text(msgs.MailProcessingNotFoundMsg, 404);

    if (readFromServer) {
        const limited = await checkRateLimit(c);
        if (limited) return limited;
    }

    const mail = clientContent ?? await getStoredContent(c.env.DB, row, body, action);
    if (!mail) return c.text(msgs.MailProcessingEmptyMsg, 422);
    const { subject, text, html } = mail;
    const input = action === 'summarize'
        ? (subject && text ? `Subject: ${subject}\n\n${text}` : text)
        : (html ?? (text || subject)) && JSON.stringify(mail);
    if (!input) return c.text(msgs.MailProcessingEmptyMsg, 422);
    if (input.length > getMailProcessingInputLimit(c.env)) return c.text(msgs.MailProcessingTooLongMsg, 413);
    if (!readFromServer) {
        const limited = await checkRateLimit(c);
        if (limited) return limited;
    }

    try {
        const locale = c.get('lang') || c.env.DEFAULT_LANG || 'en';
        const result = action === 'summarize'
            ? await summarizeMail(provider, input, locale, c.env.MAIL_PROCESSING_SUMMARY_PROMPT)
            : await translateMail(provider, input, mail, targetLanguage || locale, c.env.MAIL_PROCESSING_TRANSLATION_PROMPT);
        return c.json(result, 200, { 'Cache-Control': 'no-store' });
    } catch {
        return c.text(msgs.MailProcessingFailedMsg, 502);
    }
}

async function summarize(c: Context<HonoCustomType>): Promise<Response> {
    return processMail(c, 'summarize');
}

async function translate(c: Context<HonoCustomType>): Promise<Response> {
    return processMail(c, 'translate');
}

export default { limitBody, summarize, translate };
