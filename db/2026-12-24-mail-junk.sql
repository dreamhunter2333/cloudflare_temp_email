ALTER TABLE raw_mails ADD COLUMN unassigned_recipient TEXT;

ALTER TABLE raw_mails ADD COLUMN is_junk INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_raw_mails_address_junk ON raw_mails(address, is_junk);

CREATE INDEX IF NOT EXISTS idx_raw_mails_junk ON raw_mails(is_junk);
CREATE INDEX IF NOT EXISTS idx_raw_mails_unassigned_junk ON raw_mails(unassigned_recipient, is_junk) WHERE unassigned_recipient IS NOT NULL;
