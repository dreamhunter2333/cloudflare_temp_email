import { Context } from "hono";
import { CONSTANTS } from "../constants";
import utils from "../utils";
import { compareVersions } from "../utils/version";
import { invalidateMailSchema } from "../email/storage";

const DB_INIT_QUERIES = `
CREATE TABLE IF NOT EXISTS raw_mails (
    id INTEGER PRIMARY KEY,
    message_id TEXT,
    source TEXT,
    address TEXT,
    raw TEXT,
    raw_blob BLOB,
    raw_chunk_key TEXT,
    metadata TEXT,
    is_unread INTEGER,
    unassigned_recipient TEXT,
    is_junk INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_raw_mails_address ON raw_mails(address);

CREATE INDEX IF NOT EXISTS idx_raw_mails_created_at ON raw_mails(created_at);

CREATE INDEX IF NOT EXISTS idx_raw_mails_message_id ON raw_mails(message_id);

CREATE INDEX IF NOT EXISTS idx_raw_mails_cleanup_unknown ON raw_mails(created_at, id, address);

CREATE INDEX IF NOT EXISTS idx_raw_mails_source_domain_created_at ON raw_mails(lower(trim(substr(source, instr(source, '@') + 1), ' <>')), created_at, id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_raw_mails_raw_chunk_key ON raw_mails(raw_chunk_key);

CREATE TABLE IF NOT EXISTS raw_mail_chunks (
    chunk_key TEXT NOT NULL,
    seq INTEGER NOT NULL,
    data BLOB NOT NULL,
    PRIMARY KEY (chunk_key, seq),
    FOREIGN KEY (chunk_key) REFERENCES raw_mails(raw_chunk_key) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS address (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    password TEXT,
    source_meta TEXT,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_address_name ON address(name);

CREATE INDEX IF NOT EXISTS idx_address_created_at ON address(created_at);

CREATE INDEX IF NOT EXISTS idx_address_updated_at ON address(updated_at);

CREATE INDEX IF NOT EXISTS idx_address_source_meta ON address(source_meta);

CREATE INDEX IF NOT EXISTS idx_address_expires_at ON address(expires_at);

CREATE TABLE IF NOT EXISTS mailbox_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address_id INTEGER NOT NULL REFERENCES address(id) ON DELETE CASCADE,
    scope TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    expires_at INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(address_id, scope, key)
);

CREATE INDEX IF NOT EXISTS idx_mailbox_settings_expires_at ON mailbox_settings(expires_at) WHERE expires_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS auto_reply_mails (
    id INTEGER PRIMARY KEY,
    source_prefix TEXT,
    name TEXT,
    address TEXT UNIQUE,
    subject TEXT,
    message TEXT,
    enabled INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_auto_reply_mails_address ON auto_reply_mails(address);

CREATE TABLE IF NOT EXISTS address_sender (
    id INTEGER PRIMARY KEY,
    address TEXT UNIQUE,
    balance INTEGER DEFAULT 0,
    enabled INTEGER DEFAULT 1,
    review_status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_address_sender_address ON address_sender(address);

CREATE TABLE IF NOT EXISTS sendbox (
    id INTEGER PRIMARY KEY,
    address TEXT,
    raw TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sendbox_address ON sendbox(address);
CREATE INDEX IF NOT EXISTS idx_sendbox_created_at ON sendbox(created_at);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    user_email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    user_info TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_user_email ON users(user_email);

CREATE TABLE IF NOT EXISTS users_address (
    id INTEGER PRIMARY KEY,
    user_id INTEGER,
    address_id INTEGER UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_address_user_id ON users_address(user_id);

CREATE INDEX IF NOT EXISTS idx_users_address_address_id ON users_address(address_id);

CREATE TABLE IF NOT EXISTS user_roles (
    id INTEGER PRIMARY KEY,
    user_id INTEGER UNIQUE NOT NULL,
    role_text TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);

CREATE TABLE IF NOT EXISTS user_passkeys (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    passkey_name TEXT NOT NULL,
    passkey_id TEXT NOT NULL,
    passkey TEXT NOT NULL,
    counter INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_passkeys_user_id ON user_passkeys(user_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_passkeys_user_id_passkey_id ON user_passkeys(user_id, passkey_id);

CREATE TABLE IF NOT EXISTS redeem_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    redeem_type TEXT NOT NULL,
    value TEXT NOT NULL,
    result TEXT,
    enabled INTEGER NOT NULL DEFAULT 1,
    redeemed INTEGER NOT NULL DEFAULT 0 CHECK (redeemed IN (0, 1)),
    expires_at DATETIME NOT NULL,
    redeemed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_redeem_codes_type ON redeem_codes(redeem_type);
`

// A pre-v0.0.15 database can be initialized again before migration. Create these
// indexes only once both folder columns exist. They use rowid for newest-first lists.
const MAIL_FOLDER_INDEXES = `CREATE INDEX IF NOT EXISTS idx_raw_mails_address_junk ON raw_mails(address, is_junk);
CREATE INDEX IF NOT EXISTS idx_raw_mails_junk ON raw_mails(is_junk);
CREATE INDEX IF NOT EXISTS idx_raw_mails_unassigned_junk ON raw_mails(unassigned_recipient, is_junk) WHERE unassigned_recipient IS NOT NULL;`;

export default {
    initialize: async (c: Context<HonoCustomType>) => {
        // remove all \r and \n characters from the query string
        // split by ; and join with a ;\n
        const query = DB_INIT_QUERIES.replace(/[\r\n]/g, "")
            .split(";")
            .map((query) => query.trim())
            .join(";\n");
        await c.env.DB.exec(query);

        const version = await utils.getSetting(c, CONSTANTS.DB_VERSION_KEY);
        if (version) {
            return c.json({ message: "Database already initialized" });
        }
        await c.env.DB.exec(MAIL_FOLDER_INDEXES);
        invalidateMailSchema(c.env.DB);
        await utils.saveSetting(c, CONSTANTS.DB_VERSION_KEY, CONSTANTS.DB_VERSION);
        return c.json({ message: "Database initialized" });
    },
    migrate: async (c: Context<HonoCustomType>) => {
        const version = await utils.getSetting(c, CONSTANTS.DB_VERSION_KEY);
        if (version && compareVersions(version, "v0.0.2") <= 0) {
            // migration to v0.0.3: add password column
            const tableInfo = await c.env.DB.prepare(
                `PRAGMA table_info(address)`
            ).all();
            const hasPassword = tableInfo.results?.some(
                (col: any) => col.name === 'password'
            );
            if (!hasPassword) {
                await c.env.DB.exec(`ALTER TABLE address ADD COLUMN password TEXT;`);
            }
        }
        if (version && compareVersions(version, "v0.0.3") <= 0) {
            // migration to v0.0.4: add metadata column
            const tableInfo = await c.env.DB.prepare(
                `PRAGMA table_info(raw_mails)`
            ).all();
            const hasMetadata = tableInfo.results?.some(
                (col: any) => col.name === 'metadata'
            );
            if (!hasMetadata) {
                await c.env.DB.exec(`ALTER TABLE raw_mails ADD COLUMN metadata TEXT;`);
            }
        }
        if (version && compareVersions(version, "v0.0.4") <= 0) {
            // migration to v0.0.5: add source_meta column
            const tableInfo = await c.env.DB.prepare(
                `PRAGMA table_info(address)`
            ).all();
            const hasSourceMeta = tableInfo.results?.some(
                (col: any) => col.name === 'source_meta'
            );
            if (!hasSourceMeta) {
                await c.env.DB.exec(`ALTER TABLE address ADD COLUMN source_meta TEXT;`);
                await c.env.DB.exec(`CREATE INDEX IF NOT EXISTS idx_address_source_meta ON address(source_meta);`);
            }
        }
        if (version && compareVersions(version, "v0.0.5") <= 0) {
            // migration to v0.0.6: add message_id index on raw_mails
            await c.env.DB.exec(`CREATE INDEX IF NOT EXISTS idx_raw_mails_message_id ON raw_mails(message_id);`);
        }
        if (version && compareVersions(version, "v0.0.6") <= 0) {
            // migration to v0.0.7: add raw_blob column for gzip compressed email storage
            const tableInfo = await c.env.DB.prepare(
                `PRAGMA table_info(raw_mails)`
            ).all();
            const hasRawBlob = tableInfo.results?.some(
                (col: any) => col.name === 'raw_blob'
            );
            if (!hasRawBlob) {
                await c.env.DB.exec(`ALTER TABLE raw_mails ADD COLUMN raw_blob BLOB;`);
            }
        }
        if (version && compareVersions(version, "v0.0.7") <= 0) {
            const tableInfo = await c.env.DB.prepare(`PRAGMA table_info(raw_mails)`).all();
            if (!tableInfo.results?.some((col: any) => col.name === 'is_unread')) {
                await c.env.DB.exec(
                    `ALTER TABLE raw_mails ADD COLUMN is_unread INTEGER;`
                );
            }
        }
        if (!version || compareVersions(version, "v0.0.10") <= 0) {
            // migration to v0.0.11: add expires_at column when address table already exists without it
            const tableInfo = await c.env.DB.prepare(`PRAGMA table_info(address)`).all();
            if (tableInfo.results && tableInfo.results.length > 0
                && !tableInfo.results.some((col: any) => col.name === 'expires_at')) {
                try {
                    await c.env.DB.exec(`ALTER TABLE address ADD COLUMN expires_at DATETIME;`);
                } catch (error) {
                    const refreshedInfo = await c.env.DB.prepare(`PRAGMA table_info(address)`).all();
                    if (!refreshedInfo.results?.some((col: any) => col.name === 'expires_at')) {
                        throw error;
                    }
                }
            }
        }
        if (!version || compareVersions(version, "v0.0.11") <= 0) {
            // migration to v0.0.12: add raw_chunk_key before DB_INIT_QUERIES creates raw_mail_chunks,
            // whose foreign key needs it (and its unique index) on raw_mails
            const tableInfo = await c.env.DB.prepare(`PRAGMA table_info(raw_mails)`).all();
            if (tableInfo.results && tableInfo.results.length > 0
                && !tableInfo.results.some((col: any) => col.name === 'raw_chunk_key')) {
                await c.env.DB.exec(`ALTER TABLE raw_mails ADD COLUMN raw_chunk_key TEXT;`);
            }
        }
        if (!version || compareVersions(version, "v0.0.14") < 0) {
            const tableInfo = await c.env.DB.prepare(`PRAGMA table_info(address_sender)`).all();
            if (tableInfo.results.length && !tableInfo.results.some(col => col.name === 'review_status')) {
                await c.env.DB.exec(`ALTER TABLE address_sender ADD COLUMN review_status TEXT;`);
            }
        }
        if (!version || compareVersions(version, "v0.0.15") < 0) {
            const tableInfo = await c.env.DB.prepare(`PRAGMA table_info(raw_mails)`).all<{ name: string }>();
            if (tableInfo.results.length && !tableInfo.results.some(col => col.name === 'unassigned_recipient')) {
                await c.env.DB.exec(`ALTER TABLE raw_mails ADD COLUMN unassigned_recipient TEXT;`);
            }
            if (tableInfo.results.length && !tableInfo.results.some(col => col.name === 'is_junk')) {
                await c.env.DB.exec(`ALTER TABLE raw_mails ADD COLUMN is_junk INTEGER NOT NULL DEFAULT 0;`);
            }
        }
        if (!version || compareVersions(version, CONSTANTS.DB_VERSION) < 0) {
            // remove all \r and \n characters from the query string
            // split by ; and join with a ;\n
            const query = DB_INIT_QUERIES.replace(/[\r\n]/g, "")
                .split(";")
                .map((query) => query.trim())
                .join(";\n");
            await c.env.DB.exec(query);
            await c.env.DB.exec(MAIL_FOLDER_INDEXES);
            invalidateMailSchema(c.env.DB);
            // Update the version in the settings table
            await utils.saveSetting(c, CONSTANTS.DB_VERSION_KEY, CONSTANTS.DB_VERSION);
            return c.json({
                success: true,
                message: "Database migrated"
            });
        }
        return c.json({
            success: true,
            message: "Database does not need migration"
        });
    },
    getVersion: async (c: Context<HonoCustomType>) => {
        const version = await utils.getSetting(c, CONSTANTS.DB_VERSION_KEY);
        const sizeResult = await c.env.DB.prepare("SELECT 1").run();
        return c.json({
            need_initialization: !version,
            need_migration: version && compareVersions(version, CONSTANTS.DB_VERSION) < 0,
            current_db_version: version,
            code_db_version: CONSTANTS.DB_VERSION,
            database_size: sizeResult.meta.size_after ?? null
        });
    },
}
