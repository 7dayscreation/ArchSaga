-- Client Reviews & Superadmin Moderation Queue (Section 7)
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  review_code TEXT UNIQUE NOT NULL,
  provider_id INTEGER NOT NULL,
  author_name TEXT NOT NULL,
  reviewer_email TEXT NOT NULL,
  gmail_verified INTEGER DEFAULT 1,
  project_name TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  review_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  delete_requested INTEGER DEFAULT 0,
  delete_reason TEXT,
  delete_note TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  approved_at TEXT,
  moderated_at TEXT,
  FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_reviews_provider_status
  ON reviews(provider_id, status);

CREATE INDEX IF NOT EXISTS idx_reviews_moderation
  ON reviews(status, delete_requested, created_at);
