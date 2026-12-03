-- Platform Configuration Seed (Static country license rules & default settings — no dummy entity data)

INSERT OR IGNORE INTO country_licenses (code, country_name, currency_code, currency_symbol, license_title, example_code, is_required) VALUES
  ('IN', 'India', 'INR', '₹ / sq.ft', 'COA Registration No.', 'COA/2023/1184', 1),
  ('AE', 'UAE', 'AED', 'AED / sq.ft', 'Dubai Municipality / RERA License', 'DM-ENG-44109', 1),
  ('US', 'USA', 'USD', '$ / sq.ft', 'AIA / State Architect License', 'AIA-NY-30921', 1),
  ('UK', 'UK', 'GBP', '£ / sq.ft', 'RIBA / ARB Registration No.', 'RIBA-LDN-7140', 1),
  ('SG', 'Singapore', 'SGD', 'S$ / sq.ft', 'BOA Practicing Certificate', 'BOA-SG-3109', 1),
  ('AU', 'Australia', 'AUD', 'A$ / sq.ft', 'State Architect Reg. Number', 'NSW-ARB-8821', 1),
  ('CA', 'Canada', 'CAD', 'C$ / sq.ft', 'OAA / Provincial License', 'OAA-ON-5412', 1),
  ('DE', 'Germany', 'EUR', '€ / sq.ft', 'Architektenkammer Member ID', 'AKBW-70192', 0);

INSERT OR IGNORE INTO platform_settings (setting_key, value_json) VALUES
  ('sla_policy', '{"autoAcknowledge":true,"escalateUrgentHours":2,"attachFrontendRoute":true}'),
  ('notification_prefs', '{"studioApprovalAlerts":true,"unclaimedLeadEscalations":true}');
