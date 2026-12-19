-- Section 5: SEO clean profile slugs + studio portfolio projects table
ALTER TABLE providers ADD COLUMN slug TEXT DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_providers_slug ON providers(slug);

CREATE TABLE IF NOT EXISTS studio_projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider_id INTEGER NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  location TEXT DEFAULT '',
  area TEXT DEFAULT '',
  builder_name TEXT DEFAULT '',
  cover_r2_key TEXT DEFAULT '',
  has_extra_images INTEGER NOT NULL DEFAULT 0,
  has_video INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Hidden')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_studio_projects_provider ON studio_projects(provider_id);
