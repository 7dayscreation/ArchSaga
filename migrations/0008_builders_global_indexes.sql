-- Standardize builders & builder_projects columns (slug, area, updated_at) and add performance indexes

ALTER TABLE builders ADD COLUMN slug TEXT DEFAULT '';
ALTER TABLE builders ADD COLUMN updated_at TEXT DEFAULT '';

ALTER TABLE builder_projects ADD COLUMN slug TEXT DEFAULT '';
ALTER TABLE builder_projects ADD COLUMN area TEXT DEFAULT '';
ALTER TABLE builder_projects ADD COLUMN updated_at TEXT DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_builders_country ON builders(country);
CREATE INDEX IF NOT EXISTS idx_builders_slug ON builders(slug);
CREATE INDEX IF NOT EXISTS idx_builders_country_slug ON builders(country, slug);
CREATE INDEX IF NOT EXISTS idx_builders_name_lower ON builders(lower(name));
CREATE INDEX IF NOT EXISTS idx_builders_status ON builders(status);

CREATE INDEX IF NOT EXISTS idx_builder_projects_builder_id ON builder_projects(builder_id);
CREATE INDEX IF NOT EXISTS idx_builder_projects_slug ON builder_projects(slug);
CREATE INDEX IF NOT EXISTS idx_builder_projects_country ON builder_projects(country);
CREATE INDEX IF NOT EXISTS idx_builder_projects_country_builder ON builder_projects(country, builder_id);
CREATE INDEX IF NOT EXISTS idx_builder_projects_country_city ON builder_projects(country, city, status);
CREATE INDEX IF NOT EXISTS idx_builder_projects_city_area ON builder_projects(city, area, status);
