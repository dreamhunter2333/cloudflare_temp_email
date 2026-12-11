import { Context } from "hono";
import { CONSTANTS } from "../constants";
import { validateOutboundUrl } from "../utils/ssrf";
import { commonParseMail } from "../utils/mail_parser";
import { extractCode, joinSubjectAndBody } from "../mail_ai_processing/extract_code";

/**
 * Native Bark push notification channel (https://github.com/Finb/Bark).
 *
 * Independent from Telegram and the generic webhook: own enable switch,
 * own settings in KV, failures never affect mail receiving or other
 * channels. The device key is stored in KV, never returned to the
 * frontend, never placed in a URL and never logged.
 */
export type BarkSettings = {
    enabled: boolean;
    /** Notify on incoming mail (separate from the master switch). */
    mailPushEnabled: boolean;
    key: string;
    serverUrl: string;
    sound?: string;
    group?: string;
    level?: "active" | "timeSensitive" | "passive" | "critical";
    isArchive?: boolean;
    /** Tapping the push opens a local QR page for the verification code. */
    qrCodeEnabled?: boolean;
    titleTemplate?: string;
    bodyTemplate?: string;
};

export const DEFAULT_BARK_SERVER = "https://api.day.app";
const LEVELS = ["active", "timeSensitive", "passive", "critical"];

export function defaultBarkSettings(): BarkSettings {
    return {
        enabled: false,
        mailPushEnabled: true,
        key: "",
        serverUrl: DEFAULT_BARK_SERVER,
        group: "email",
        level: "active",
        isArchive: false,
        qrCodeEnabled: false,
        titleTemplate: "{code} {subject}",
        bodyTemplate: "From: {from}\nTo: {to}\n{preview}",
    };
}

/** Validate + normalise settings from the admin UI. Returns error or null. */
export function normalizeBarkSettings(
    input: Partial<BarkSettings> & { clearKey?: boolean },
    existing: BarkSettings
): { settings: BarkSettings } | { error: string } {
    const settings: BarkSettings = { ...defaultBarkSettings(), ...existing };
    settings.enabled = input.enabled === true;
    settings.mailPushEnabled = input.mailPushEnabled !== false;
    settings.isArchive = input.isArchive === true;
    settings.qrCodeEnabled = input.qrCodeEnabled === true;

    // Key: empty input keeps the stored key; only explicit clear removes it.
    if (input.clearKey) settings.key = "";
    else if (typeof input.key === "string" && input.key.trim()) settings.key = input.key.trim();
    if (settings.key.length > 256) return { error: "Bark key is too long" };

    const serverUrl = (typeof input.serverUrl === "string" && input.serverUrl.trim())
        ? input.serverUrl.trim().replace(/\/+$/, "")
        : DEFAULT_BARK_SERVER;
    const urlError = validateOutboundUrl(serverUrl, { httpsOnly: true });
    if (urlError) return { error: `Invalid Bark server URL: ${urlError}` };
    // A query/fragment would corrupt the /push endpoint construction.
    const parsedServer = new URL(serverUrl);
    if (parsedServer.search || parsedServer.hash) {
        return { error: "Invalid Bark server URL: query and fragment are not allowed" };
    }
    settings.serverUrl = serverUrl;

    settings.level = LEVELS.includes(input.level || "") ? input.level : "active";
    settings.sound = typeof input.sound === "string" ? input.sound.slice(0, 64) : undefined;
    settings.group = typeof input.group === "string" && input.group.trim()
        ? input.group.trim().slice(0, 64) : "email";
    settings.titleTemplate = typeof input.titleTemplate === "string" && input.titleTemplate.trim()
        ? input.titleTemplate.slice(0, 200) : defaultBarkSettings().titleTemplate;
    settings.bodyTemplate = typeof input.bodyTemplate === "string" && input.bodyTemplate.trim()
        ? input.bodyTemplate.slice(0, 1000) : defaultBarkSettings().bodyTemplate;
    if (settings.enabled && !settings.key) return { error: "Bark key is required when enabled" };
    return { settings };
}

async function loadSettings(env: Bindings): Promise<BarkSettings> {
    if (!env.KV) return defaultBarkSettings();
    const stored = await env.KV.get<BarkSettings>(CONSTANTS.BARK_KV_SETTINGS_KEY, "json");
    return { ...defaultBarkSettings(), ...(stored || {}) };
}

/** Public view: the key itself is never returned. */
function publicSettings(settings: BarkSettings) {
    const { key, ...rest } = settings;
    return { ...rest, key: "", keyConfigured: Boolean(key) };
}

async function getBarkSettings(c: Context<HonoCustomType>): Promise<Response> {
    return c.json(publicSettings(await loadSettings(c.env)));
}

async function saveBarkSettings(c: Context<HonoCustomType>): Promise<Response> {
    // Malformed JSON throws to the global error handler.
    const input = await c.req.json<Partial<BarkSettings> & { clearKey?: boolean }>();
    if (!input || typeof input !== "object" || Array.isArray(input)) {
        return c.text("Invalid request body", 400);
    }
    const result = normalizeBarkSettings(input, await loadSettings(c.env));
    if ("error" in result) return c.text(result.error, 400);
    await c.env.KV.put(CONSTANTS.BARK_KV_SETTINGS_KEY, JSON.stringify(result.settings));
    return c.json({ success: true, ...publicSettings(result.settings) });
}

export type BarkPushResult = { success: boolean; message?: string };

/**
 * POST {serverUrl}/push with device_key in the JSON body (never in URL).
 * Redirects are not followed, 8s timeout, HTTP + Bark business code checked.
 */
export async function sendBarkPush(
    settings: BarkSettings, title: string, body: string,
    extra: { copy?: string; url?: string } = {}
): Promise<BarkPushResult> {
    if (!settings.key) return { success: false, message: "Bark key is not configured" };
    const urlError = validateOutboundUrl(settings.serverUrl, { httpsOnly: true });
    if (urlError) return { success: false, message: `Invalid Bark server URL: ${urlError}` };
    try {
        const pushUrl = new URL(settings.serverUrl);
        pushUrl.search = "";
        pushUrl.hash = "";
        pushUrl.pathname = `${pushUrl.pathname.replace(/\/+$/, "")}/push`;
        const response = await fetch(pushUrl.toString(), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                device_key: settings.key,
                title: title.slice(0, 200),
                body: body.slice(0, 2000),
                group: settings.group || "email",
                level: settings.level || "active",
                ...(settings.sound ? { sound: settings.sound } : {}),
                ...(settings.isArchive ? { isArchive: 1 } : {}),
                ...(extra.copy ? { copy: extra.copy, autoCopy: 1 } : {}),
                ...(extra.url ? { url: extra.url } : {}),
            }),
            redirect: "manual",
            signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) {
            return { success: false, message: `Bark push failed: HTTP ${response.status}` };
        }
        const data = await response.json().catch(() => null) as { code?: unknown } | null;
        // Only a numeric business code of 200 confirms delivery. A 200
        // response with a non-JSON body or a missing/non-numeric code
        // (e.g. a proxy or captive portal page) must not report success.
        if (!data || typeof data.code !== "number") {
            return { success: false, message: "Bark push failed: invalid response (missing business code)" };
        }
        if (data.code !== 200) {
            return { success: false, message: `Bark push failed: code ${data.code}` };
        }
        return { success: true };
    } catch (error) {
        // Never log the key or the full request; message only.
        return { success: false, message: `Bark push failed: ${(error as Error).message}` };
    }
}

async function testBarkSettings(c: Context<HonoCustomType>): Promise<Response> {
    const input = await c.req.json<Partial<BarkSettings> & { clearKey?: boolean }>();
    const result = normalizeBarkSettings(
        { ...(input || {}), enabled: true }, await loadSettings(c.env));
    if ("error" in result) return c.text(result.error, 400);
    const res = await sendBarkPush(
        result.settings, "Bark test", "cloudflare_temp_email Bark notification is working.");
    if (!res.success) return c.text(res.message || "Bark push failed", 400);
    return c.json({ success: true });
}

function renderTemplate(template: string, values: Record<string, string>): string {
    return template.replace(/\{(to|from|subject|date|preview|code)\}/g,
        (_, name: string) => values[name] || "").replace(/[ \t]+\n/g, "\n").trim();
}

const NAMED_ENTITIES: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–",
    lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", laquo: "«", raquo: "»",
    times: "×", divide: "÷", plusmn: "±", deg: "°", micro: "µ", para: "¶",
    middot: "·", bull: "•", dagger: "†", permil: "‰", euro: "€",
    pound: "£", yen: "¥", cent: "¢", curren: "¤", sect: "§", uml: "¨",
    ordf: "ª", ordm: "º", iexcl: "¡", iquest: "¿", szlig: "ß",
    agrave: "à", aacute: "á", acirc: "â", atilde: "ã", auml: "ä", aring: "å",
    aelig: "æ", ccedil: "ç", egrave: "è", eacute: "é", ecirc: "ê", euml: "ë",
    igrave: "ì", iacute: "í", icirc: "î", iuml: "ï", ntilde: "ñ",
    ograve: "ò", oacute: "ó", ocirc: "ô", otilde: "õ", ouml: "ö", oslash: "ø",
    ugrave: "ù", uacute: "ú", ucirc: "û", uuml: "ü", yacute: "ý", yuml: "ÿ",
    // Case-sensitive uppercase forms (HTML entities are case-sensitive).
    AMP: "&", LT: "<", GT: ">", QUOT: '"', COPY: "©", REG: "®",
    Agrave: "À", Aacute: "Á", Acirc: "Â", Atilde: "Ã", Auml: "Ä", Aring: "Å",
    AElig: "Æ", Ccedil: "Ç", Egrave: "È", Eacute: "É", Ecirc: "Ê", Euml: "Ë",
    Igrave: "Ì", Iacute: "Í", Icirc: "Î", Iuml: "Ï", Ntilde: "Ñ",
    Ograve: "Ò", Oacute: "Ó", Ocirc: "Ô", Otilde: "Õ", Ouml: "Ö", Oslash: "Ø",
    Ugrave: "Ù", Uacute: "Ú", Ucirc: "Û", Uuml: "Ü", Yacute: "Ý",
};

/**
 * Parse one entity body (between & and ;) starting at `start`, where the
 * leading & may be implicit (from a decoded &amp;). Bounded scan, so the
 * whole decoder stays linear even for repeatedly-encoded entities.
 */
function parseEntityBody(html: string, start: number): { text: string; end: number } | null {
    // Only scan the allowed entity window; searching the whole rest of
    // the input for ";" would make runs of "&" quadratic.
    const semi = html.slice(start, start + 33).indexOf(";");
    if (semi === -1 || semi === 0) return null;
    const end = start + semi;
    const body = html.slice(start, end);
    if (body.startsWith("#x") || body.startsWith("#X")) {
        if (!/^[0-9a-fA-F]+$/.test(body.slice(2))) return null;
        const cp = parseInt(body.slice(2), 16);
        return cp <= 0x10ffff ? { text: String.fromCodePoint(cp), end: end + 1 } : null;
    }
    if (body.startsWith("#")) {
        if (!/^\d+$/.test(body.slice(1))) return null;
        const cp = parseInt(body.slice(1), 10);
        return cp <= 0x10ffff ? { text: String.fromCodePoint(cp), end: end + 1 } : null;
    }
    const named = Object.hasOwn(NAMED_ENTITIES, body) ? NAMED_ENTITIES[body] : undefined;
    return named === undefined ? null : { text: named, end: end + 1 };
}

/**
 * Single-pass HTML to text: strips tags (dropping style/script content),
 * decodes named/numeric entities including repeatedly-encoded forms
 * (&amp;#65; -> A), collapses whitespace. Linear time; an unclosed '<'
 * ends tag scanning instead of rescanning the rest of the input.
 */
export function htmlToText(html: string): string {
    let out = "";
    let pendingSpace = false;
    const append = (text: string) => {
        for (const ch of text) {
            if (/\s/.test(ch)) { pendingSpace = out.length > 0; continue; }
            if (pendingSpace) { out += " "; pendingSpace = false; }
            out += ch;
        }
    };
    let i = 0;
    while (i < html.length) {
        const ch = html[i];
        if (ch === "<") {
            const close = html.indexOf(">", i + 1);
            if (close === -1) { append(html.slice(i)); break; }
            const tag = html.slice(i + 1, close).trim().toLowerCase();
            const name = tag.replace(/^\//, "").split(/[\s/>]/)[0];
            i = close + 1;
            if ((name === "style" || name === "script") && !tag.startsWith("/")) {
                // Bounded manual scan for the close tag (no whole-input copies).
                let endTag = -1;
                for (let j = html.indexOf("</", i); j !== -1; j = html.indexOf("</", j + 2)) {
                    if (html.slice(j + 2, j + 2 + name.length).toLowerCase() === name) { endTag = j; break; }
                }
                if (endTag === -1) { i = html.length; break; }
                const endClose = html.indexOf(">", endTag);
                i = endClose === -1 ? html.length : endClose + 1;
            }
            append(" ");
            continue;
        }
        if (ch === "&") {
            let entity = parseEntityBody(html, i + 1);
            if (entity) {
                // Repeatedly-encoded: &amp;#65; / &amp;amp;#65; — the decoded
                // & combines with the following source text as a new entity.
                while (entity.text === "&") {
                    const next = parseEntityBody(html, entity.end);
                    if (!next) break;
                    entity = next;
                }
                append(entity.text);
                i = entity.end;
                continue;
            }
        }
        append(ch);
        i++;
    }
    return out;
}

/**
 * Notify on incoming mail. Fully isolated: any failure is logged without
 * secrets and never propagates to receiving or other channels.
 */
export async function sendMailToBark(
    env: Bindings, toAddress: string,
    parsedEmailContext: ParsedEmailContext,
    aiExtract?: { type?: string; result?: string } | null
): Promise<void> {
    try {
        const settings = await loadSettings(env);
        if (!settings.enabled || !settings.mailPushEnabled || !settings.key) return;
        const parsed = await commonParseMail(parsedEmailContext);
        const subject = parsed?.subject || "";
        const text = parsed?.text || (parsed?.html ? htmlToText(parsed.html) : "");
        let code = "";
        try {
            code = (aiExtract?.type === "auth_code" && aiExtract.result)
                ? aiExtract.result
                : (extractCode(joinSubjectAndBody(subject, text)) || "");
        } catch { /* code extraction failure must not block the push */ }
        const values: Record<string, string> = {
            to: toAddress,
            from: parsed?.sender || "",
            subject,
            date: new Date().toISOString(),
            preview: text.replace(/\s+/g, " ").slice(0, 200),
            code,
        };
        const title = renderTemplate(settings.titleTemplate || "{subject}", values)
            || subject || "New email";
        const body = renderTemplate(settings.bodyTemplate || "{preview}", values);
        // QR page is served by our own frontend and rendered locally with
        // n-qr-code (no third-party QR service). The Bark server does
        // receive the code, via the copy field and the tap URL fragment.
        const qrUrl = settings.qrCodeEnabled && code && env.FRONTEND_URL
            ? `${env.FRONTEND_URL.replace(/\/+$/, "")}/bark-qr#code=${encodeURIComponent(code)}&to=${encodeURIComponent(toAddress)}`
            : undefined;
        const res = await sendBarkPush(settings, title, body,
            { copy: code || undefined, url: qrUrl });
        if (!res.success) console.error(res.message);
    } catch (error) {
        console.error("send mail to bark error", (error as Error).message);
    }
}

export default { getBarkSettings, saveBarkSettings, testBarkSettings };
