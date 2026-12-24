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
