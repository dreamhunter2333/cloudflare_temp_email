import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { decodeBase64Url } from "hono/utils/encode";
import type { PushSubscription } from "../utils/web_push";
import { validPushEndpoint, webPushEnabled } from "../email/web_push";
import { addressExpiryTime, isAddressExpiryEnabled } from "../utils/address_expiry";

const api = new Hono<HonoCustomType>();
const DAY = 86400000;

api.use("*", bodyLimit({
    maxSize: 4096,
    onError: c => c.text("Payload too large", 413),
}), async (c, next) => {
    if (!webPushEnabled(c.env)) return c.notFound();
    const { address } = await c.req.json<{ address: string }>();
    if (address !== c.get("jwtPayload").address) return c.text("Mailbox changed", 409);
    await next();
});

api.post("/check", async c => {
    const { bindingId } = await c.req.json<{ bindingId: string }>();
    if (!bindingId || typeof bindingId !== "string") return c.text("Missing binding ID", 400);
    const active = await c.env.DB.prepare(
        "SELECT 1 FROM web_push_subscriptions WHERE address_id = ? AND binding_id = ? AND expires_at > ?"
    ).bind(c.get("jwtPayload").address_id, bindingId, Date.now()).first();
    return c.json({ active: !!active });
});

api.on(["POST", "PUT"], "/", async c => {
    const { address, address_id } = c.get("jwtPayload");
    const { subscription, bindingId } = await c.req.json<{
        subscription: PushSubscription;
        bindingId?: string;
    }>();
    const { endpoint, keys, expirationTime } = subscription ?? {};
    if (!validPushEndpoint(endpoint) || typeof keys?.auth !== "string" || typeof keys.p256dh !== "string"
        || !/^[\w-]{22}$/.test(keys.auth) || !/^B[\w-]{86}$/.test(keys.p256dh)
        || (expirationTime != null && (!Number.isSafeInteger(expirationTime) || expirationTime <= Date.now()))) {
        return c.text("Invalid push subscription", 400);
    }
    const key = decodeBase64Url(keys.p256dh);
    try {
        await crypto.subtle.importKey("raw", key, { name: "ECDH", namedCurve: "P-256" }, false, []);
    } catch {
        return c.text("Invalid push key", 400);
    }
    const addressExpiresAt = isAddressExpiryEnabled(c)
        ? await c.env.DB.prepare("SELECT expires_at FROM address WHERE id = ?").bind(address_id).first<string>("expires_at")
        : null;
    const now = Date.now();
    const limit = Math.min(
        expirationTime ?? Infinity,
        addressExpiresAt ? addressExpiryTime(addressExpiresAt) : Infinity
    );
    if (limit <= now || Number.isNaN(limit)) return c.text("Invalid expiration", 400);
    const expiresAt = Math.min(now + 180 * DAY, limit);
    const renewAt = expiresAt < limit ? expiresAt - 30 * DAY : expiresAt;
    const data = JSON.stringify({ endpoint, expirationTime, keys: { auth: keys.auth, p256dh: keys.p256dh } });
    if (c.req.method === "PUT") {
        if (!bindingId || typeof bindingId !== "string") return c.text("Missing binding ID", 400);
        const { meta } = await c.env.DB.prepare(
            "UPDATE web_push_subscriptions SET subscription = ?, expires_at = ? " +
            "WHERE address_id = ? AND binding_id = ? AND expires_at > ?"
        ).bind(data, expiresAt, address_id, bindingId, now).run();
        return c.json(meta.changes ? { bindingId, expiresAt, renewAt } : null);
    }

    if (bindingId !== undefined && (typeof bindingId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bindingId))) {
        return c.text("Invalid binding ID", 400);
    }
    const id = bindingId ?? crypto.randomUUID();
    await c.env.DB.prepare(
        "INSERT INTO web_push_subscriptions (address_id, address, binding_id, subscription, expires_at) VALUES (?, ?, ?, ?, ?) " +
        "ON CONFLICT(address_id) DO UPDATE SET binding_id = excluded.binding_id, " +
        "subscription = excluded.subscription, expires_at = excluded.expires_at"
    ).bind(address_id, address, id, data, expiresAt).run();
    return c.json({ bindingId: id, expiresAt, renewAt });
});

api.delete("/", async c => {
    const { bindingId } = await c.req.json<{ bindingId: string }>();
    if (!bindingId || typeof bindingId !== "string") return c.text("Missing binding ID", 400);
    await c.env.DB.prepare("DELETE FROM web_push_subscriptions WHERE address_id = ? AND binding_id = ?")
        .bind(c.get("jwtPayload").address_id, bindingId).run();
    return c.json({ success: true });
});

export default api;
