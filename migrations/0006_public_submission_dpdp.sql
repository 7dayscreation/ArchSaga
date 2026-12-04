-- Add Indian DPDP Act 2023 consent audit columns and submission source to providers
ALTER TABLE providers ADD COLUMN dpdp_consent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE providers ADD COLUMN dpdp_consent_version TEXT DEFAULT '';
ALTER TABLE providers ADD COLUMN dpdp_consent_at TEXT DEFAULT '';
ALTER TABLE providers ADD COLUMN dpdp_consent_notice TEXT DEFAULT '';
ALTER TABLE providers ADD COLUMN submission_source TEXT DEFAULT 'superadmin';
