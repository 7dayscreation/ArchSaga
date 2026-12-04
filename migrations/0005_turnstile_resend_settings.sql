-- Seed active Resend Email and Cloudflare Turnstile Captcha configuration
INSERT OR REPLACE INTO platform_settings (setting_key, value_json, updated_at) VALUES
  ('email_config', '{"enabled":true,"fromEmail":"noreply@archsaga.com","fromName":"ArchSaga","replyTo":"support@archsaga.com","template":"default"}', datetime('now')),
  ('turnstile_config', '{"enabled":true,"sitekey":"0x4AAAAAAAcxywv95VLg_W8G","theme":"light","targets":["admin_login","contact_form"]}', datetime('now'));
