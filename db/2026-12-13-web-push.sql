CREATE TABLE IF NOT EXISTS web_push_subscriptions (
    address_id INTEGER PRIMARY KEY REFERENCES address(id) ON DELETE CASCADE,
    address TEXT NOT NULL UNIQUE,
    binding_id TEXT NOT NULL,
    subscription TEXT NOT NULL,
    expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_web_push_expires_at ON web_push_subscriptions(expires_at);
