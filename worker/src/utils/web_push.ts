import { sign } from "hono/jwt";
import { decodeBase64Url, encodeBase64Url } from "hono/utils/encode";

export type PushSubscription = {
    endpoint: string;
    expirationTime?: number | null;
    keys: { p256dh: string; auth: string };
};

type PushPayload = { mailId: number; title: string; body: string };

const encoder = new TextEncoder();
const curve = { name: "ECDH", namedCurve: "P-256" };

async function hkdf(secret: ArrayBuffer, salt: Uint8Array, info: Uint8Array, bits: number) {
    const key = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveBits"]);
    return crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, bits);
}

// RFC 8291: one encrypted record, with a fresh key pair and salt per notification.
async function encryptPayload(keys: PushSubscription["keys"], payload: PushPayload) {
    const receiver = decodeBase64Url(keys.p256dh);
    const publicKey = await crypto.subtle.importKey("raw", receiver, curve, false, []);
    const sender = await crypto.subtle.generateKey(curve, false, ["deriveBits"]) as CryptoKeyPair;
    const senderKey = new Uint8Array(await crypto.subtle.exportKey("raw", sender.publicKey) as ArrayBuffer);
    const agreement = { name: "ECDH", public: publicKey };
    const secret = await crypto.subtle.deriveBits(agreement, sender.privateKey, 256);
    const info = new Uint8Array([...encoder.encode("WebPush: info\0"), ...receiver, ...senderKey]);
    const ikm = await hkdf(secret, decodeBase64Url(keys.auth), info, 256);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const cek = await hkdf(ikm, salt, encoder.encode("Content-Encoding: aes128gcm\0"), 128);
    const iv = await hkdf(ikm, salt, encoder.encode("Content-Encoding: nonce\0"), 96);
    const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
    const plaintext = encoder.encode(JSON.stringify(payload) + "\x02");
    const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);

    // RFC 8188 header: salt, big-endian record size (4096), key length, public key.
    return new Uint8Array([...salt, 0, 0, 16, 0, senderKey.length, ...senderKey, ...new Uint8Array(ciphertext)]);
}

export async function buildPushRequest(subscription: PushSubscription, payload: PushPayload, vapid: {
    publicKey: string; privateKey: string; subject: string;
}): Promise<RequestInit> {
    const publicKey = decodeBase64Url(vapid.publicKey);
    const token = await sign({
        aud: new URL(subscription.endpoint).origin,
        exp: Math.floor(Date.now() / 1000) + 3600,
        sub: vapid.subject,
    }, {
        kty: "EC", crv: "P-256", alg: "ES256", d: vapid.privateKey,
        x: encodeBase64Url(publicKey.slice(1, 33).buffer).replace(/=+$/, ""),
        y: encodeBase64Url(publicKey.slice(33).buffer).replace(/=+$/, ""),
    });
    return {
        method: "POST",
        headers: {
            Authorization: `vapid t=${token}, k=${vapid.publicKey}`,
            "Content-Encoding": "aes128gcm",
            "Content-Type": "application/octet-stream",
            TTL: "3600",
        },
        body: await encryptPayload(subscription.keys, payload),
    };
}
