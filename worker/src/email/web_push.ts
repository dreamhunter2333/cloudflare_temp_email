import { buildPushRequest, type PushSubscription } from "../utils/web_push";
import type { Context } from "hono";
import type { ExtractResult } from "../models";
import { getBooleanValue, htmlToText } from "../utils";
import { isAddressExpired, isAddressExpiryEnabled } from "../utils/address_expiry";
import { mailboxSetting } from "../utils/mailbox_settings";

type PushBinding = { bindingId: string; subscription: PushSubscription };
const cancellationKey = (id: string) => "cancelled:" + id;

export const webPushSetting = {
    ...mailboxSetting<PushBinding>("web_push", "subscription"),

    async register(db: D1Database, addressId: number, binding: PushBinding, expiresAt: number) {
        // Check cancellation and register in one write so a late POST cannot undo logout.
        const { meta } = await db.prepare(`
            INSERT INTO mailbox_settings (address_id, scope, key, value, expires_at)
            SELECT ?, 'web_push', 'subscription', ?, ? WHERE NOT EXISTS (
                SELECT 1 FROM mailbox_settings WHERE address_id = ? AND scope = 'web_push' AND key = ?
            )
            ON CONFLICT(address_id, scope, key) DO UPDATE SET value = excluded.value,
                expires_at = excluded.expires_at, updated_at = CURRENT_TIMESTAMP
        `).bind(addressId, JSON.stringify(binding), expiresAt, addressId, cancellationKey(binding.bindingId)).run();
        return meta.changes > 0;
    },

    cancelPending(db: D1Database, addressId: number, bindingId: string) {
        return mailboxSetting("web_push", cancellationKey(bindingId)).save(db, addressId, true, Date.now() + 86400000);
    },

    cleanup(db: D1Database) {
        return db.prepare("DELETE FROM mailbox_settings WHERE scope = 'web_push' AND expires_at <= ? " +
            "AND (key = 'subscription' OR key GLOB 'cancelled:*')")
            .bind(Date.now()).run();
    },
};

export const webPushEnabled = (env: Bindings) => Boolean(
    getBooleanValue(env.ENABLE_WEB_PUSH) && env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT
);

// Resolve before storage so a mailbox recreated during forwarding cannot receive this mail's preview.
export async function getWebPushAddressId(env: Bindings, address: string, addressId: number | null) {
    if (!webPushEnabled(env)) return null;
    if (addressId) return addressId;
    try {
        return await webPushSetting.findAddressId(env.DB, address);
    } catch (error) {
        console.error("Web Push lookup failed", error);
        return null;
    }
}

export function validPushEndpoint(endpoint: string): boolean {
    if (typeof endpoint !== "string" || endpoint.length > 2048 || !URL.canParse(endpoint)) return false;
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || url.port || url.username || url.password || url.hash) return false;
    const { hostname, pathname } = url;
    if (hostname === "fcm.googleapis.com") return /^\/(fcm\/send|wp)\/.+/.test(pathname);
    if (hostname === "updates.push.services.mozilla.com") return pathname.startsWith("/wpush/");
    if (hostname === "web.push.apple.com") return pathname.length > 1;
    return hostname.endsWith(".notify.windows.com") && pathname === "/w/";
}

function preview(value = "") {
    const text = value.slice(0, 512).replace(/\s+/g, " ").trim();
    const chars = Array.from(text);
    return chars.length > 100 ? chars.slice(0, 99).join("") + "…" : text;
}

async function htmlPreview(html = "") {
    if (!html) return "";
    let text = "";
    await new HTMLRewriter()
        .on("head, style, script, svg", { text(chunk) { chunk.remove(); } })
        .onDocument({
            text(chunk) {
                if (chunk.removed) return;
                text += chunk.text;
                if (chunk.lastInTextNode) text += " ";
            },
        })
        .transform(new Response(html.slice(0, 8192))).text();
    // Text nodes can contain literal comparisons, not opening tags.
    return preview(htmlToText(text.replaceAll("<", "&lt;")));
}

export async function sendWebPush(
    env: Bindings, addressId: number, mailId: number,
    mail: ParsedEmailContext["parsedEmail"], extract: ExtractResult | null
) {
    const setting = await webPushSetting.get(env.DB, addressId);
    if (!setting) return;
    const c = { env } as Context<HonoCustomType>;
    if (isAddressExpiryEnabled(c)) {
        const address = await env.DB.prepare("SELECT expires_at FROM address WHERE id = ?")
            .bind(addressId).first<{ expires_at: string | null }>();
        if (!address || isAddressExpired(c, address.expires_at)) return;
    }

    const { subscription } = setting;
    if (!validPushEndpoint(subscription.endpoint)) return;
    const sender = preview(mail?.sender);
    const code = extract?.type === "auth_code" ? preview(extract.result) : "";
    const lines = code ? [code, sender] : [sender, preview(mail?.text) || await htmlPreview(mail?.html)];
    const payload = { mailId, title: preview(mail?.subject), body: lines.filter(Boolean).join("\n") };
    const request = await buildPushRequest(subscription, payload, {
        publicKey: env.VAPID_PUBLIC_KEY!,
        privateKey: env.VAPID_PRIVATE_KEY!,
        subject: env.VAPID_SUBJECT!,
    });
    const response = await fetch(subscription.endpoint, {
        ...request, redirect: "manual", signal: AbortSignal.timeout(10000),
    });
    if (response.ok) return;
    if (response.status !== 404 && response.status !== 410) {
        console.warn("Web Push failed", response.status);
        return;
    }
    await webPushSetting.remove(env.DB, addressId, { path: "$", expected: JSON.stringify(setting) });
}
