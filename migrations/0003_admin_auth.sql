-- Superadmin passwordless authentication schema extension (Email OTP + TOTP 2FA)

ALTER TABLE admin_users ADD COLUMN totp_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE admin_users ADD COLUMN totp_secret TEXT NOT NULL DEFAULT '';

INSERT OR IGNORE INTO admin_users (name, email, role, status, totp_enabled, totp_secret)
VALUES ('Super Admin', 'info@archsaga.com', 'Admin', 'Active', 0, '');
