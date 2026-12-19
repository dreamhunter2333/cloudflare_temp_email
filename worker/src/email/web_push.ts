import { buildPushRequest, type PushSubscription } from "../utils/web_push";
import type { Context } from "hono";
import type { ExtractResult } from "../models";
import { getBooleanValue, htmlToText } from "../utils";
import { isAddressExpired } from "../utils/address_expiry";

export const webPushEnabled = (env: Bindings) => Boolean(
    getBooleanValue(env.ENABLE_WEB_PUSH) && env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT
);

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

export async function sendWebPush(
    env: Bindings, address: string, mailId: number,
    mail: ParsedEmailContext["parsedEmail"], extract: ExtractResult | null
) {
    const row = await env.DB.prepare(
        "SELECT s.binding_id, s.subscription, a.expires_at FROM web_push_subscriptions s " +
        "JOIN address a ON a.id = s.address_id WHERE s.address = ? AND s.expires_at > ?"
    ).bind(address, Date.now()).first<{ binding_id: string; subscription: string; expires_at: string | null }>();
    if (!row || isAddressExpired({ env } as Context<HonoCustomType>, row.expires_at)) return;

    const subscription: PushSubscription = JSON.parse(row.subscription);
    if (!validPushEndpoint(subscription.endpoint)) return;
    const sender = preview(mail?.sender);
    const code = extract?.type === "auth_code" ? preview(extract.result) : "";
    const lines = code ? [code, sender] : [sender, preview(mail?.text) || preview(htmlToText(mail?.html?.slice(0, 8192) || ""))];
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
    await env.DB.prepare("DELETE FROM web_push_subscriptions WHERE address = ? AND binding_id = ? AND subscription = ?")
        .bind(address, row.binding_id, row.subscription).run();
}
