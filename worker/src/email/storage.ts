import { Context } from "hono";
import { createMimeMessage } from "mimetext";

import type { RawMailRow } from "../models";
import { compressText } from "../gzip";
import { getBooleanValue } from "../utils";

// D1 limits each string, BLOB and row to 2,000,000 bytes. Larger mail is split
// into raw_mail_chunks rows; this size leaves room for the other columns.
export const RAW_MAIL_CHUNK_BYTES = 1_000_000;

const rawMailTableColumns = new WeakMap<D1Database, { columns: Set<string>, checkedAt: number }>();
const LEGACY_SCHEMA_TTL_MS = 30_000;
// A one-row table shares no columns with the legacy schema, so all old mail
// matches. After migration NATURAL matches only is_junk = 0. CROSS preserves
// the raw_mails scan order for LIMIT without sorting the entire legacy inbox.
const LEGACY_SOURCE = '(SELECT raw_mails.* FROM raw_mails NATURAL CROSS JOIN (SELECT 0 AS is_junk))';
// Test the current row inside the write. Retrying a zero-row mutation could
// touch a different message that reused the same SQLite rowid.
const LEGACY_INBOX = `EXISTS (SELECT 1 FROM ${LEGACY_SOURCE} AS inbox WHERE inbox.id = raw_mails.id)`;
const INBOX = 'is_junk = 0';

// Look up or mutate a specific row without an extra schema request during
// which its ID could be reused. The fallback works on either schema.
export const inboxRowFilter = (env: Bindings): string =>
    rawMailTableColumns.get(env.DB)?.columns.has('is_junk') ? INBOX : LEGACY_INBOX;

// Bind the authenticated ID and name in the mail query itself so an earlier
// authorization cannot follow the address into a replacement mailbox.
export const MAILBOX_MATCH = 'address = (SELECT name FROM address WHERE id = ? AND name = ?)';

// Filter and test Webhooks against the same Inbox. Recheck the mailbox
// instance in the sample query, including when selecting a random message.
export const webhookSample = (
    env: Bindings, mailId: number | undefined, mailbox: JwtPayload | null
) => {
    const params: (string | number)[] = [];
    const filters = [inboxRowFilter(env)];
    if (mailbox !== null) {
        filters.push(MAILBOX_MATCH);
        params.push(mailbox.address_id, mailbox.address);
    }
    if (mailId !== undefined) {
        filters.push('id = ?');
        params.push(mailId);
    }
    const order = mailId === undefined ? ' ORDER BY RANDOM() LIMIT 1' : '';
    const query = env.DB.prepare(`SELECT * FROM raw_mails WHERE ${filters.join(' AND ')}${order}`);
    return (params.length ? query.bind(...params) : query).first<RawMailRow>();
}

export const invalidateMailSchema = (db: D1Database) => rawMailTableColumns.delete(db);

const getRawMailTableColumns = async (
    env: Bindings, requiredColumns: string[], allowLegacyCache = false
): Promise<Set<string>> => {
    const cached = rawMailTableColumns.get(env.DB);
    if (cached && (requiredColumns.every(column => cached.columns.has(column))
        || (allowLegacyCache && Date.now() - cached.checkedAt < LEGACY_SCHEMA_TTL_MS))) {
        return cached.columns;
    }
    const tableInfo = await env.DB.prepare(`PRAGMA table_info(raw_mails)`).all<{ name: string }>();
    const columns = new Set(tableInfo.results.map(column => column.name));
    rawMailTableColumns.set(env.DB, { columns, checkedAt: Date.now() });
    return columns;
}

export const junkFolderAvailable = async (env: Bindings): Promise<boolean> =>
    (await getRawMailTableColumns(env, ['is_junk'])).has('is_junk');

export const mailFolderFilter = async (env: Bindings, folder?: string): Promise<string> => {
    const junk = folder === 'junk';
    // Cache a missing column for Inbox polling. Explicit Junk and settings requests
    // recheck it immediately, including after a manual migration on another isolate.
    const columns = await getRawMailTableColumns(env, ['is_junk'], !junk);
    if (columns.has('is_junk')) return junk ? 'is_junk = 1' : INBOX;
    return junk ? '0' : LEGACY_INBOX;
}

export const mailFolderSource = async (env: Bindings, folder?: string): Promise<string> => {
    const filter = await mailFolderFilter(env, folder);
    return filter === LEGACY_INBOX ? LEGACY_SOURCE : `(SELECT * FROM raw_mails WHERE ${filter})`;
}

export const clearInboxMails = async (env: Bindings, mailbox: { address: string } | { id: string }) => {
    const byAddress = 'address' in mailbox;
    const recipient = byAddress ? 'address = ?' : 'address IN (SELECT name FROM address WHERE id = ?)';
    return env.DB.prepare(
        `DELETE FROM raw_mails WHERE ${recipient} AND ${inboxRowFilter(env)}`
    ).bind(byAddress ? mailbox.address : mailbox.id).run();
}

/**
 * The migration adds raw_chunk_key before it creates raw_mail_chunks, so chunked
 * writes wait until both exist. Only large mail with chunking on reaches this check,
 * so it reads the current schema each time instead of caching it.
 */
const canStoreChunks = async (env: Bindings): Promise<boolean> => {
    const mailColumns = await env.DB.prepare(`PRAGMA table_info(raw_mails)`).all<{ name: string }>();
    if (!mailColumns.results.some(column => column.name === 'raw_chunk_key')) return false;
    const chunkColumns = await env.DB.prepare(`PRAGMA table_info(raw_mail_chunks)`).all();
    return chunkColumns.results.length > 0;
}

export const storeRawMail = async (
    env: Bindings,
    source: string,
    address: string,
    messageId: string | null,
    raw: string,
    isJunk = false,
    verifiedAddressId: number | null = null,
    deliveryId?: string,
): Promise<D1Result & { deliveryId?: string }> => {
    const gzipEnabled = getBooleanValue(env.ENABLE_MAIL_GZIP);
    const readStatusEnabled = getBooleanValue(env.ENABLE_MAIL_READ_STATUS);
    const requiredColumns: string[] = [];
    if (gzipEnabled) requiredColumns.push('raw_blob');
    if (readStatusEnabled) requiredColumns.push('is_unread');

    const tableColumns = requiredColumns.length
        ? await getRawMailTableColumns(env, requiredColumns) : undefined;

    let rawBlob: ArrayBuffer | undefined;
    if (gzipEnabled && tableColumns?.has('raw_blob')) {
        try {
            rawBlob = await compressText(raw);
        } catch (error) {
            console.error("gzip compression failed, falling back to plaintext", error);
        }
    }

    // Mark junk in the same INSERT as the message so it can never appear in an inbox.
    // Unknown recipients stay visible to admins without granting a future
    // registrant access through any of the address-based mailbox queries.
    const unassigned = isJunk && verifiedAddressId === null;
    const columns = ['source', unassigned ? 'unassigned_recipient' : 'address'];
    const values: unknown[] = [source, address];
    const content = rawBlob ?? raw;
    const chunkKey = getBooleanValue(env.ENABLE_RAW_MAIL_CHUNKS) && exceedsChunkSize(content)
        && await canStoreChunks(env) ? crypto.randomUUID() : null;
    columns.push(chunkKey ? 'raw_chunk_key' : rawBlob ? 'raw_blob' : 'raw', 'message_id');
    values.push(chunkKey ?? content, messageId);
    if (readStatusEnabled && tableColumns?.has('is_unread')) {
        columns.push('is_unread');
        values.push(1);
    }
    // Message-ID is optional and may repeat. Persist the Worker-generated ID
    // in the original insert so delayed callbacks can identify this delivery.
    if (tableColumns && !tableColumns.has('metadata')) deliveryId = undefined;
    if (deliveryId) {
        columns.push('metadata');
        values.push(JSON.stringify({ delivery_id: deliveryId }));
    }
    if (isJunk) {
        columns.push('is_junk');
        values.push(1);
    }

    // A verified recipient can be deleted and re-created during attachment processing.
    // Check the same mailbox instance in the INSERT, inside the chunk transaction too.
    const placeholders = columns.map(() => '?').join(', ');
    const sourceSql = verifiedAddressId === null
        ? `VALUES (${placeholders})`
        : `SELECT ${placeholders} FROM address WHERE id = ? AND name = ?`;
    if (verifiedAddressId !== null) values.push(verifiedAddressId, address);
    let result: D1Result;
    try {
        const insert = env.DB.prepare(`INSERT INTO raw_mails (${columns.join(', ')}) ${sourceSql}`).bind(...values);

        // Write the mail row and its chunks in one batch, so a failure stores neither.
        result = chunkKey ? (await env.DB.batch([
            insert,
            ...splitRawMail(content, RAW_MAIL_CHUNK_BYTES).map((chunk, seq) => env.DB.prepare(
                `INSERT INTO raw_mail_chunks (chunk_key, seq, data) VALUES (?, ?, ?)`
            ).bind(chunkKey, seq, chunk)),
        ]))[0] : await insert.run();
    } catch (error) {
        // Plain delivery needs no schema probe. Only an explicit pre-v0.0.4
        // prepare error guarantees the first INSERT could not have committed.
        if (deliveryId && /table raw_mails has no column named metadata\b/i.test(String(error))) {
            return storeRawMail(env, source, address, messageId, raw, isJunk, verifiedAddressId);
        }
        throw error;
    }
    if (verifiedAddressId !== null && result.meta.changes === 0) {
        throw new Error('Recipient mailbox changed before delivery');
    }
    return { ...result, deliveryId };
}

const exceedsChunkSize = (content: string | ArrayBuffer): boolean => {
    if (typeof content !== 'string') return content.byteLength > RAW_MAIL_CHUNK_BYTES;
    // A UTF-16 code unit takes at most 3 bytes in UTF-8, so short text needs no encoding
    if (content.length * 3 <= RAW_MAIL_CHUNK_BYTES) return false;
    return new TextEncoder().encode(content).byteLength > RAW_MAIL_CHUNK_BYTES;
}

/**
 * Split stored mail content into pieces of at most maxBytes.
 * Text is split between characters and stays text; gzip data stays binary.
 */
export const splitRawMail = (
    content: string | ArrayBuffer, maxBytes: number
): (string | ArrayBuffer)[] => {
    const chunks: (string | ArrayBuffer)[] = [];
    if (typeof content !== 'string') {
        for (let start = 0; start < content.byteLength; start += maxBytes) {
            chunks.push(content.slice(start, start + maxBytes));
        }
        return chunks;
    }
    const encoder = new TextEncoder();
    const buffer = new Uint8Array(maxBytes);
    for (let start = 0; start < content.length;) {
        // encodeInto stops before a character that does not fit, so no character is cut
        const { read } = encoder.encodeInto(content.substring(start, start + maxBytes), buffer);
        chunks.push(content.substring(start, start + read));
        start += read;
    }
    return chunks;
}

export const deleteRawMail = async (
    env: Bindings, mailId: number, address: string, deliveryId: string
): Promise<void> => {
    try {
        const { success } = await env.DB.prepare(
            `DELETE FROM raw_mails WHERE id = ? AND address = ? AND ${inboxRowFilter(env)}`
            + ` AND json_extract(metadata, '$.delivery_id') = ?`
        ).bind(mailId, address, deliveryId).run();
        if (!success) throw new Error(`Failed to delete mail ${mailId}`);
    } catch (error) {
        console.error("delete mail error", error);
    }
};

export const sendAdminInternalMail = async (
    c: Context<HonoCustomType>, toMail: string, subject: string, text: string
): Promise<boolean> => {
    try {
        const msg = createMimeMessage();
        msg.setSender({
            name: "Admin",
            addr: "admin@internal"
        });
        msg.setRecipient(toMail);
        msg.setSubject(subject);
        msg.addMessage({
            contentType: 'text/plain',
            data: text
        });
        const messageId = Math.random().toString(36).substring(2, 15);
        const { success } = await storeRawMail(
            c.env, "admin@internal", toMail, messageId, msg.asRaw()
        );
        if (!success) {
            console.log(`Failed save message from admin@internal to ${toMail}`);
        }
        return success;
    } catch (error) {
        console.log("sendAdminInternalMail error", error);
        return false;
    }
};
