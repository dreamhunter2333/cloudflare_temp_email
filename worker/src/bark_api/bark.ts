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
    const input = await c.req.json<Partial<BarkSettings> & { clearKey?: boolean }>().catch(() => null);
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
        const response = await fetch(`${settings.serverUrl.replace(/\/+$/, "")}/push`, {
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
    const input = await c.req.json<Partial<BarkSettings> & { clearKey?: boolean }>().catch(() => ({}));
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

function htmlToText(html: string): string {
    return html.replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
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
        // QR page is served by our own frontend; the code travels in the
        // URL fragment (never sent to a server, no third-party QR service)
        // and is rendered locally with n-qr-code.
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
