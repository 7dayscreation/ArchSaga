-- Secondary Recovery Email & Account Source (Section 10)
ALTER TABLE providers ADD COLUMN secondary_email TEXT DEFAULT '';
ALTER TABLE providers ADD COLUMN secondary_email_verified INTEGER DEFAULT 0;
ALTER TABLE providers ADD COLUMN account_source TEXT DEFAULT '';
