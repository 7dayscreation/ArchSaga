-- Add website column to providers table for studio URLs
ALTER TABLE providers ADD COLUMN website TEXT DEFAULT '';
