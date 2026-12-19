-- Add studio brief / about us column for Dashboard Profile, Superadmin, and Public Listings
ALTER TABLE providers ADD COLUMN brief TEXT DEFAULT '';
