-- Profile Views & Studio Followers (Section 8)
ALTER TABLE providers ADD COLUMN profile_views INTEGER NOT NULL DEFAULT 0;
ALTER TABLE providers ADD COLUMN views_this_month INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS provider_follows (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  follow_code TEXT UNIQUE NOT NULL,
  provider_id INTEGER NOT NULL,
  visitor_token TEXT NOT NULL,
  follower_name TEXT NOT NULL DEFAULT 'ArchSaga Member',
  follower_role TEXT NOT NULL DEFAULT 'Homeowner / Client',
  follower_group TEXT NOT NULL DEFAULT 'client',
  follower_city TEXT DEFAULT '',
  source TEXT DEFAULT 'Studio Profile',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_provider_follows_unique
  ON provider_follows(provider_id, visitor_token);

CREATE INDEX IF NOT EXISTS idx_provider_follows_provider
  ON provider_follows(provider_id, created_at);
