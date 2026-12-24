type ValueMatch = { path: string; expected: string };

export function mailboxSetting<T>(scope: string, key: string) {
    const active = "(expires_at IS NULL OR expires_at > ?)";
    const target = "address_id = ? AND scope = ? AND key = ?";

    return {
        findAddressId(db: D1Database, address: string) {
            return db.prepare(
                "SELECT address_id FROM mailbox_settings WHERE address_id = (SELECT id FROM address WHERE name = ?) " +
                "AND scope = ? AND key = ? AND " + active
            ).bind(address, scope, key, Date.now()).first<number>("address_id");
        },

        async get(db: D1Database, addressId: number) {
            const row = await db.prepare(
                "SELECT value FROM mailbox_settings WHERE " + target + " AND " + active
            ).bind(addressId, scope, key, Date.now()).first<{ value: string }>();
            return row ? JSON.parse(row.value) as T : null;
        },

        async save(db: D1Database, addressId: number, value: T, expiresAt: number | null = null, match?: ValueMatch) {
            const data = JSON.stringify(value);
            if (match) {
                const { meta } = await db.prepare(
                    "UPDATE mailbox_settings SET value = ?, expires_at = ?, updated_at = CURRENT_TIMESTAMP " +
                    "WHERE " + target + " AND " + active + " AND json_extract(value, ?) = ?"
                ).bind(data, expiresAt, addressId, scope, key, Date.now(), match.path, match.expected).run();
                return meta.changes > 0;
            }
            await db.prepare(
                "INSERT INTO mailbox_settings (address_id, scope, key, value, expires_at) VALUES (?, ?, ?, ?, ?) " +
                "ON CONFLICT(address_id, scope, key) DO UPDATE SET value = excluded.value, " +
                "expires_at = excluded.expires_at, updated_at = CURRENT_TIMESTAMP"
            ).bind(addressId, scope, key, data, expiresAt).run();
            return true;
        },

        remove(db: D1Database, addressId: number, match: ValueMatch) {
            return db.prepare(
                "DELETE FROM mailbox_settings WHERE " + target + " AND json_extract(value, ?) = ?"
            ).bind(addressId, scope, key, match.path, match.expected).run();
        },

        cleanup(db: D1Database) {
            return db.prepare("DELETE FROM mailbox_settings WHERE scope = ? AND key = ? AND expires_at <= ?")
                .bind(scope, key, Date.now()).run();
        },
    };
}
