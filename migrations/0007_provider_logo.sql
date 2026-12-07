-- Add dedicated studio logo R2 key column to providers
ALTER TABLE providers ADD COLUMN logo_r2_key TEXT NOT NULL DEFAULT '';
