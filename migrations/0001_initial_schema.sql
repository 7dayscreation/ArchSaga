-- ArchSaga Cloudflare D1 Initial Relational Schema
-- Covers Global Studios (Architects, Interiors, Suppliers), Builders & Projects,
-- Country Licenses, Business Leads (Direct & Multi-Provider), Support Tickets,
-- Broadcasts, Notifications, Admin Team & Audit Logs, and Platform Settings.

CREATE TABLE IF NOT EXISTS country_licenses (
  code TEXT PRIMARY KEY,
  country_name TEXT NOT NULL,
  currency_code TEXT NOT NULL,
  currency_symbol TEXT NOT NULL,
  license_title TEXT NOT NULL,
  example_code TEXT DEFAULT '',
  is_required INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS providers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL CHECK (role IN ('Architect', 'Interior', 'Supplier')),
  name TEXT NOT NULL,
  owner_name TEXT DEFAULT '',
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  specialty TEXT DEFAULT '',
  fee_display TEXT DEFAULT '',
  license_number TEXT DEFAULT '',
  country TEXT NOT NULL,
  state TEXT DEFAULT '',
  city TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Declined', 'Suspended')),
  decline_reason TEXT DEFAULT '',
  rating REAL NOT NULL DEFAULT 0,
  projects_count INTEGER NOT NULL DEFAULT 0,
  services_json TEXT NOT NULL DEFAULT '[]',
  banner_r2_key TEXT DEFAULT '',
  license_r2_key TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_providers_role_status ON providers(role, status);
CREATE INDEX IF NOT EXISTS idx_providers_geo ON providers(country, state, city);

CREATE TABLE IF NOT EXISTS builders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  state TEXT DEFAULT '',
  city TEXT NOT NULL,
  rera_id TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Pending', 'Inactive')),
  website TEXT DEFAULT '',
  logo_r2_key TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_builders_geo ON builders(country, state, city);

CREATE TABLE IF NOT EXISTS builder_projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  builder_id INTEGER REFERENCES builders(id) ON DELETE CASCADE,
  builder_name TEXT NOT NULL,
  name TEXT NOT NULL,
  project_type TEXT DEFAULT 'Residential',
  country TEXT NOT NULL,
  state TEXT DEFAULT '',
  city TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Upcoming', 'Completed')),
  linked_studios_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_projects_builder ON builder_projects(builder_id);

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_code TEXT NOT NULL UNIQUE,
  flow_type TEXT NOT NULL CHECK (flow_type IN ('Direct', 'Multi-Provider')),
  client_name TEXT NOT NULL,
  client_phone TEXT DEFAULT '',
  client_email TEXT DEFAULT '',
  otp_verified INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'Architect',
  service_title TEXT NOT NULL,
  country TEXT NOT NULL,
  state TEXT DEFAULT '',
  city TEXT NOT NULL,
  area_sqft TEXT DEFAULT '',
  budget_range TEXT DEFAULT '',
  brief TEXT DEFAULT '',
  selected_providers_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'Awaiting Verify',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  dispatched_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_leads_flow_status ON leads(flow_type, status);

CREATE TABLE IF NOT EXISTS support_tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_code TEXT NOT NULL UNIQUE,
  subject TEXT NOT NULL,
  requester_name TEXT NOT NULL,
  requester_email TEXT DEFAULT '',
  requester_phone TEXT DEFAULT '',
  requester_role TEXT NOT NULL DEFAULT 'Visitor',
  category TEXT NOT NULL DEFAULT 'General',
  priority TEXT NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Urgent', 'High', 'Normal')),
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Pending User', 'Resolved')),
  country TEXT DEFAULT '',
  location TEXT DEFAULT '',
  page_path TEXT DEFAULT '/',
  description TEXT NOT NULL,
  resolution_note TEXT DEFAULT '',
  closed_by TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_support_status_prio ON support_tickets(status, priority);

CREATE TABLE IF NOT EXISTS broadcasts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('Global', 'Country', 'State', 'City', 'Individual')),
  audience TEXT NOT NULL DEFAULT 'All Studios',
  country TEXT DEFAULT 'Global',
  state TEXT DEFAULT '',
  city TEXT DEFAULT '',
  target_label TEXT NOT NULL,
  recipients_label TEXT DEFAULT 'All Matching',
  channels TEXT NOT NULL DEFAULT 'Dashboard + Email',
  status TEXT NOT NULL DEFAULT 'Delivered',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  sent_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  module TEXT NOT NULL,
  country TEXT DEFAULT 'Global',
  location TEXT DEFAULT '',
  ref_code TEXT DEFAULT '',
  target_link TEXT DEFAULT 'dashboard.html',
  detail TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Unread' CHECK (status IN ('Unread', 'Read')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'Admin' CHECK (role IN ('Admin', 'Manager', 'Editor')),
  status TEXT NOT NULL DEFAULT 'Active',
  last_login TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT DEFAULT '',
  target_id TEXT DEFAULT '',
  meta_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS platform_settings (
  setting_key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
