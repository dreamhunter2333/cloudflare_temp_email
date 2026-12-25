/**
 * Gzip compression/decompression utilities for D1 BLOB storage.
 * Uses Web Standard CompressionStream/DecompressionStream (native in CF Workers).
 */

import { RawMailRow } from "./models";

type RawMailChunk = { seq: number; data: string | ArrayLike<number> };

export async function compressText(text: string): Promise<ArrayBuffer> {
    const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Response(stream).arrayBuffer();
}

export async function decompressBlob(buffer: ArrayBuffer): Promise<string> {
    const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).text();
}

// A list reads the chunks of this many mails per D1 batch, which counts as one query
// against the per-invocation limit, while bounding how much chunk data is held at once.
const CHUNKED_MAILS_PER_BATCH = 10;

async function loadRawMailChunks(db: D1Database, chunkKeys: string[]): Promise<Map<string, RawMailChunk[]>> {
    if (chunkKeys.length === 0) return new Map();
    const results = await db.batch<RawMailChunk>(chunkKeys.map(chunkKey => db.prepare(
        `SELECT seq, data FROM raw_mail_chunks WHERE chunk_key = ? ORDER BY seq`
    ).bind(chunkKey)));
    return new Map(chunkKeys.map((chunkKey, index) => [chunkKey, results[index].results]));
}

/**
 * Join the chunks of a large mail: text chunks hold plaintext, BLOB chunks hold gzip data.
 */
async function joinRawMailChunks(chunks: RawMailChunk[]): Promise<string> {
    if (chunks.length === 0 || chunks.some((chunk, index) => chunk.seq !== index)) {
        throw new Error("raw mail chunks are missing or out of order");
    }
    const textChunks = chunks.filter(chunk => typeof chunk.data === 'string');
    if (textChunks.length === chunks.length) {
        return textChunks.map(chunk => chunk.data).join('');
    }
    if (textChunks.length > 0) {
        throw new Error("raw mail chunks mix text and binary data");
    }
    // D1 returns BLOB as Array<number>
    const parts = chunks.map(chunk => new Uint8Array(chunk.data as ArrayLike<number>));
    const bytes = new Uint8Array(parts.reduce((size, part) => size + part.byteLength, 0));
    let offset = 0;
    for (const part of parts) {
        bytes.set(part, offset);
        offset += part.byteLength;
    }
    return decompressBlob(bytes.buffer);
}

/**
 * Resolve the raw email text from raw_mail_chunks, raw_blob (gzip) or raw (plaintext).
 */
export async function resolveRawEmail(db: D1Database, row: RawMailRow): Promise<string> {
    const chunks = row.raw_chunk_key ? await loadRawMailChunks(db, [row.raw_chunk_key]) : undefined;
    return resolveLoadedRawEmail(row, chunks);
}

async function resolveLoadedRawEmail(row: RawMailRow, chunks?: Map<string, RawMailChunk[]>): Promise<string> {
    if (row.raw_chunk_key) {
        try {
            return await joinRawMailChunks(chunks?.get(row.raw_chunk_key) ?? []);
        } catch (e) {
            console.error(`failed to read the chunks of mail ${row.id}`, e);
            return row.raw ?? '';
        }
    }
    if (row.raw_blob) {
        try {
            // D1 returns BLOB as Array<number>, convert to ArrayBuffer for decompression
            return await decompressBlob(new Uint8Array(row.raw_blob as ArrayLike<number>).buffer);
        } catch (e) {
            console.error("decompressBlob failed, fallback to raw field", e);
            return row.raw ?? '';
        }
    }
    return row.raw ?? '';
}

/**
 * Resolve a single row: read chunks or decompress raw_blob, strip storage fields from result.
 */
export async function resolveRawEmailRow(db: D1Database, row: RawMailRow): Promise<RawMailRow> {
    return withRaw(row, await resolveRawEmail(db, row));
}

function withRaw(row: RawMailRow, raw: string): RawMailRow {
    const { raw_blob: _, raw_chunk_key: __, unassigned_recipient, ...rest } = row;
    if (unassigned_recipient != null) rest.address = unassigned_recipient;
    // The delivery ID is internal. Without an extraction result the public
    // metadata field should still be null, including when AI is disabled.
    if (rest.metadata?.includes('"delivery_id"')) {
        try {
            const metadata = JSON.parse(rest.metadata);
            if (Object.hasOwn(metadata, 'delivery_id')) {
                delete metadata.delivery_id;
                rest.metadata = Object.keys(metadata).length ? JSON.stringify(metadata) : null;
            }
        } catch {
            // Keep malformed legacy metadata unchanged so the mail remains readable.
        }
    }
    return { ...rest, raw };
}

/**
 * Resolve raw emails for list queries. A page without chunked mails is resolved
 * with Promise.all, as before. A page with chunked mails is resolved in order,
 * reading chunks for a group of chunked mails in one batch and decompressing
 * one mail at a time.
 */
export async function resolveRawEmailList(db: D1Database, rows: RawMailRow[]): Promise<RawMailRow[]> {
    if (!rows.some(row => row.raw_chunk_key)) {
        return Promise.all(rows.map(async row => withRaw(row, await resolveLoadedRawEmail(row))));
    }
    const resolved: RawMailRow[] = [];
    let group: RawMailRow[] = [];
    let chunkKeys: string[] = [];
    const resolveGroup = async () => {
        const chunks = await loadRawMailChunks(db, chunkKeys);
        for (const row of group) resolved.push(withRaw(row, await resolveLoadedRawEmail(row, chunks)));
        group = [];
        chunkKeys = [];
    };
    for (const row of rows) {
        group.push(row);
        if (row.raw_chunk_key) chunkKeys.push(row.raw_chunk_key);
        if (chunkKeys.length === CHUNKED_MAILS_PER_BATCH) await resolveGroup();
    }
    await resolveGroup();
    return resolved;
}
