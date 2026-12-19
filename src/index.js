/**
 * ArchSaga Cloudflare Worker Entrypoint
 * - Serves static assets via env.ASSETS
 * - Blocks unauthenticated direct access to protected /superadmin/* pages and /api/* endpoints
 * - Passwordless Superadmin Auth: Email lookup -> 2FA (TOTP) if active, else 6-digit Email OTP
 * - Full CRUD endpoints backed by D1, KV, and R2
 */

const SESSION_COOKIE_NAME = 'archsaga_admin_session';
const STUDIO_SESSION_COOKIE = 'archsaga_studio_session';
const GLOBE_CACHE_KEY = 'globe:countries:v4';
const CITIES_CACHE_KEY = 'public:cities:v1';
const PROVIDERS_CACHE_KEY = 'public:providers:v1';

const GLOBE_COUNTRY_META = {
  India: { country: 'India', code: 'IN', coords: [78.96, 20.59] },
  'United States': { country: 'United States', code: 'US', coords: [-95.71, 37.09] },
  'United Kingdom': { country: 'United Kingdom', code: 'UK', coords: [-3.43, 55.37] },
  'United Arab Emirates': { country: 'United Arab Emirates', code: 'AE', coords: [53.84, 23.42] },
  Singapore: { country: 'Singapore', code: 'SG', coords: [103.81, 1.35] },
  Japan: { country: 'Japan', code: 'JP', coords: [138.25, 36.20] },
  Canada: { country: 'Canada', code: 'CA', coords: [-106.34, 56.13] },
  Australia: { country: 'Australia', code: 'AU', coords: [133.77, -25.27] },
  Germany: { country: 'Germany', code: 'DE', coords: [10.45, 51.16] },
  France: { country: 'France', code: 'FR', coords: [2.21, 46.22] },
  Italy: { country: 'Italy', code: 'IT', coords: [12.56, 41.87] },
  Spain: { country: 'Spain', code: 'ES', coords: [-3.74, 40.46] },
  Netherlands: { country: 'Netherlands', code: 'NL', coords: [5.29, 52.13] },
  Switzerland: { country: 'Switzerland', code: 'CH', coords: [8.22, 46.81] },
  Brazil: { country: 'Brazil', code: 'BR', coords: [-51.92, -14.23] },
  'South Korea': { country: 'South Korea', code: 'KR', coords: [127.76, 35.90] }
};

const COUNTRY_ALIAS_MAP = {
  in: 'India',
  india: 'India',
  us: 'United States',
  usa: 'United States',
  'united states': 'United States',
  'united states of america': 'United States',
  uk: 'United Kingdom',
  gb: 'United Kingdom',
  'united kingdom': 'United Kingdom',
  britain: 'United Kingdom',
  ae: 'United Arab Emirates',
  uae: 'United Arab Emirates',
  'united arab emirates': 'United Arab Emirates',
  sg: 'Singapore',
  singapore: 'Singapore',
  jp: 'Japan',
  japan: 'Japan',
  ca: 'Canada',
  canada: 'Canada',
  au: 'Australia',
  australia: 'Australia',
  de: 'Germany',
  germany: 'Germany',
  fr: 'France',
  france: 'France',
  it: 'Italy',
  italy: 'Italy',
  es: 'Spain',
  spain: 'Spain',
  nl: 'Netherlands',
  netherlands: 'Netherlands',
  ch: 'Switzerland',
  switzerland: 'Switzerland',
  br: 'Brazil',
  brazil: 'Brazil',
  kr: 'South Korea',
  'south korea': 'South Korea'
};

function normalizeGlobeCountryName(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  return COUNTRY_ALIAS_MAP[trimmed.toLowerCase()] || trimmed;
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders
    }
  });
}

async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function normalizeCode(prefix, num) {
  return `${prefix}-${String(num || Math.floor(1000 + Math.random() * 9000))}`;
}

function maskEmailAddress(email) {
  const parts = String(email || '').split('@');
  if (parts.length !== 2) return email;
  const local = parts[0];
  const domain = parts[1];
  if (local.length <= 2) return email;
  return `${local.slice(0, 2)}${'•'.repeat(Math.min(local.length - 2, 6))}@${domain}`;
}

function generateSixDigitOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

function generateRandomToken(byteLen = 24) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function generateBase32Secret(byteLen = 20) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += alphabet[(value << (5 - bits)) & 31];
  }
  return output;
}

function decodeBase32(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = String(secret || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  const out = [];
  let bits = 0;
  let value = 0;
  for (let i = 0; i < clean.length; i++) {
    const idx = alphabet.indexOf(clean[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

async function computeTotpAtCounter(secretBytes, counter) {
  const counterBytes = new Uint8Array(8);
  let tmp = BigInt(counter);
  for (let i = 7; i >= 0; i--) {
    counterBytes[i] = Number(tmp & 0xffn);
    tmp >>= 8n;
  }
  const key = await crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, counterBytes));
  const offset = sig[sig.length - 1] & 0x0f;
  const binCode =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff);
  return String(binCode % 1000000).padStart(6, '0');
}

async function verifyTotpCode(secret, code) {
  const normalizedCode = String(code || '').trim();
  if (!/^\d{6}$/.test(normalizedCode) || !secret) return false;
  const secretBytes = decodeBase32(secret);
  if (!secretBytes.length) return false;
  const currentStep = Math.floor(Date.now() / 1000 / 30);
  for (let drift = -1; drift <= 1; drift++) {
    const expected = await computeTotpAtCounter(secretBytes, currentStep + drift);
    if (expected === normalizedCode) return true;
  }
  return false;
}

function parseCookies(request) {
  const header = request.headers.get('cookie') || '';
  const map = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      map[k] = decodeURIComponent(v);
    }
  });
  return map;
}

function buildSessionCookie(request, token, maxAgeSeconds) {
  const url = new URL(request.url);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`
  ];
  if (url.protocol === 'https:') {
    parts.push('Secure');
  }
  return parts.join('; ');
}

async function getAuthenticatedSession(request, env) {
  const cookies = parseCookies(request);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  const raw = await env.KV.get(`auth:session:${token}`);
  if (!raw) return null;
  try {
    return { token, session: JSON.parse(raw) };
  } catch {
    return null;
  }
}

function isPublicSuperadminPath(pathname) {
  const p = pathname.toLowerCase();
  if (p === '/superadmin' || p === '/superadmin/' || p === '/superadmin/index' || p === '/superadmin/index.html') {
    return true;
  }
  if (p.startsWith('/superadmin/assets/')) {
    return true;
  }
  return false;
}

async function getPlatformSetting(env, key, fallback) {
  try {
    const row = await env.DB.prepare(
      'SELECT value_json FROM platform_settings WHERE setting_key = ?'
    ).bind(key).first();
    if (row && row.value_json) {
      return { ...fallback, ...JSON.parse(row.value_json) };
    }
  } catch {
    // Fall back cleanly if table or JSON is unavailable
  }
  return fallback;
}

const DEFAULT_THEME_CONFIG = {
  primary: '#4A5D4E',
  secondary: '#1a1a1a',
  accent: '#667D6B',
  bg: '#f7f7f7',
  text: '#4A5D4E',
  link: '#4A5D4E',
  fontFamily: 'Satoshi',
  headingFont: 'Satoshi'
};

const ALLOWED_THEME_FONTS = [
  'Satoshi',
  'DM Sans',
  'Inter',
  'Poppins',
  'Roboto',
  'Open Sans',
  'Outfit',
  'Nunito',
  'Montserrat',
  'Playfair Display'
];

function sanitizeHexColor(val, fallback) {
  const s = String(val || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : fallback;
}

function sanitizeThemeFont(val, fallback) {
  const s = String(val || '').trim();
  const hit = ALLOWED_THEME_FONTS.find((f) => f.toLowerCase() === s.toLowerCase());
  return hit || fallback;
}

function normalizeThemeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    primary: sanitizeHexColor(src.primary, DEFAULT_THEME_CONFIG.primary),
    secondary: sanitizeHexColor(src.secondary, DEFAULT_THEME_CONFIG.secondary),
    accent: sanitizeHexColor(src.accent, DEFAULT_THEME_CONFIG.accent),
    bg: sanitizeHexColor(src.bg, DEFAULT_THEME_CONFIG.bg),
    text: sanitizeHexColor(src.text, DEFAULT_THEME_CONFIG.text),
    link: sanitizeHexColor(src.link, DEFAULT_THEME_CONFIG.link),
    fontFamily: sanitizeThemeFont(src.fontFamily, DEFAULT_THEME_CONFIG.fontFamily),
    headingFont: sanitizeThemeFont(src.headingFont, DEFAULT_THEME_CONFIG.headingFont)
  };
}

async function handlePublicTheme(env) {
  const cacheKey = 'public:theme_config';
  try {
    const cached = await env.KV.get(cacheKey, 'json');
    if (cached && typeof cached === 'object' && cached.primary) {
      return jsonResponse(
        { ok: true, theme: normalizeThemeConfig(cached), source: 'kv' },
        200,
        { 'Cache-Control': 'public, max-age=60' }
      );
    }
  } catch {
    // Fall back to D1
  }

  const stored = await getPlatformSetting(env, 'theme_config', DEFAULT_THEME_CONFIG);
  const theme = normalizeThemeConfig(stored);
  try {
    await env.KV.put(cacheKey, JSON.stringify(theme), { expirationTtl: 3600 });
  } catch {
    // Ignore KV cache write failures
  }
  return jsonResponse(
    { ok: true, theme, source: 'd1' },
    200,
    { 'Cache-Control': 'public, max-age=60' }
  );
}

async function savePlatformSetting(env, key, value) {
  await env.DB.prepare(
    `INSERT INTO platform_settings (setting_key, value_json, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(setting_key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')`
  ).bind(key, JSON.stringify(value)).run();
}

async function verifyTurnstileToken(token, request, env, expectedAction) {
  const secret = env.TURNSTILE_SECRET;
  const isLocal = (env.ENVIRONMENT || 'local') === 'local';
  const defaultLocalHosts = isLocal ? 'localhost,127.0.0.1' : '';
  const expectedHostnames = new Set(
    String(env.TURNSTILE_HOSTNAMES || defaultLocalHosts)
      .split(',')
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean)
  );

  if (!secret) {
    if (isLocal) {
      return { ok: true, bypassedLocal: true };
    }
    return { ok: false, error: 'Turnstile secret is not configured.' };
  }

  if (typeof token !== 'string' || token.length === 0 || token.length > 2048 || expectedHostnames.size === 0) {
    return { ok: false, error: 'Security verification failed. Please complete the Cloudflare Turnstile check.' };
  }

  const clientIp = request.headers.get('CF-Connecting-IP') || '';
  const form = new URLSearchParams({
    secret,
    response: token
  });
  if (clientIp) form.set('remoteip', clientIp);

  let result;
  try {
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10000),
      body: form
    });
    if (!resp.ok) {
      return { ok: false, error: `Turnstile verification upstream error (${resp.status}).` };
    }
    result = await resp.json();
  } catch {
    return { ok: false, error: 'Could not verify Cloudflare Turnstile challenge.' };
  }

  const returnedHost = String(result?.hostname || '').trim().toLowerCase();
  if (
    !result ||
    result.success !== true ||
    result.action !== expectedAction ||
    !expectedHostnames.has(returnedHost)
  ) {
    return { ok: false, error: 'Turnstile check rejected or expired. Please try again.' };
  }

  return { ok: true, hostname: returnedHost };
}

async function sendEmailViaResend({ to, subject, html }, env) {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey || apiKey === 're_local_placeholder') {
    return { sentViaResend: false };
  }

  const emailCfg = await getPlatformSetting(env, 'email_config', {
    enabled: true,
    fromEmail: 'noreply@archsaga.com',
    fromName: 'ArchSaga',
    replyTo: 'support@archsaga.com'
  });

  if (emailCfg.enabled === false) {
    throw new Error('Resend Email delivery is disabled in Superadmin Settings.');
  }

  const fromName = String(emailCfg.fromName || 'ArchSaga').trim();
  const fromEmail = String(env.RESEND_FROM_EMAIL || emailCfg.fromEmail || 'noreply@archsaga.com').trim();
  const body = {
    from: `${fromName} <${fromEmail}>`,
    to: [to],
    subject,
    html
  };
  if (emailCfg.replyTo) {
    body.reply_to = String(emailCfg.replyTo).trim();
  }

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data?.message || data?.error || `Failed to send email via Resend (${resp.status}).`);
  }
  return { sentViaResend: true, id: data?.id || '' };
}

async function sendEmailOtpIfConfigured(email, otp, env) {
  return await sendEmailViaResend(
    {
      to: email,
      subject: `ArchSaga Superadmin Verification OTP: ${otp}`,
      html: `<div style="font-family:Inter,Arial,sans-serif;padding:24px;color:#111;"><h2 style="margin:0 0 12px;">ArchSaga Superadmin Verification</h2><p style="margin:0 0 16px;">Your 6-digit login OTP code is:</p><div style="font-size:28px;font-weight:800;letter-spacing:6px;padding:14px 20px;background:#f4f5f7;border-radius:10px;display:inline-block;">${otp}</div><p style="margin:16px 0 0;color:#666;font-size:13px;">This code expires in 5 minutes. Do not share it with anyone.</p></div>`
    },
    env
  );
}

async function logAudit(env, actor, action, targetType, targetId, meta = {}) {
  try {
    await env.DB.prepare(
      'INSERT INTO audit_logs (actor, action, target_type, target_id, meta_json) VALUES (?, ?, ?, ?, ?)'
    ).bind(actor, action, targetType, String(targetId || ''), JSON.stringify(meta)).run();
  } catch {
    // Non-blocking audit log write
  }
}

async function handleAuth(request, url, env) {
  const path = url.pathname;

  if (path === '/api/auth/config' && request.method === 'GET') {
    const turnstileCfg = await getPlatformSetting(env, 'turnstile_config', {
      enabled: true,
      theme: 'light',
      targets: ['admin_login', 'contact_form']
    });
    const emailCfg = await getPlatformSetting(env, 'email_config', { enabled: true });
    const hasTurnstileSecret = Boolean(env.TURNSTILE_SECRET) || (env.ENVIRONMENT || 'local') === 'local';
    const sitekey = String(env.TURNSTILE_SITEKEY || '0x4AAAAAAAcxywv95VLg_W8G').trim();
    const targets = Array.isArray(turnstileCfg.targets) ? turnstileCfg.targets : ['admin_login'];
    return jsonResponse({
      turnstileEnabled: Boolean(turnstileCfg.enabled && hasTurnstileSecret && sitekey && targets.includes('admin_login')),
      sitekey,
      theme: turnstileCfg.theme || 'light',
      resendConfigured: Boolean(env.RESEND_API_KEY && env.RESEND_API_KEY !== 're_local_placeholder' && emailCfg.enabled !== false)
    });
  }

  if (path === '/api/auth/session' && request.method === 'GET') {
    const auth = await getAuthenticatedSession(request, env);
    if (!auth) {
      return jsonResponse({ authenticated: false }, 401);
    }
    const extProfile = await getPlatformSetting(env, `profile_admin_${auth.session.adminId}`, {});
    const avatarUrl = extProfile?.avatarR2Key ? `/api/media/${encodeURIComponent(extProfile.avatarR2Key)}` : (auth.session.avatarUrl || '');
    return jsonResponse({
      authenticated: true,
      user: {
        name: auth.session.name,
        email: auth.session.email,
        role: auth.session.role,
        totpEnabled: Boolean(auth.session.totpEnabled),
        avatarUrl
      }
    });
  }

  if (path === '/api/auth/check-email' && request.method === 'POST') {
    const body = await readJsonBody(request);
    const email = String(body?.email || '').trim().toLowerCase();
    const rememberMe = Boolean(body?.rememberMe);

    const turnstileCfg = await getPlatformSetting(env, 'turnstile_config', {
      enabled: true,
      targets: ['admin_login', 'contact_form']
    });
    const targets = Array.isArray(turnstileCfg.targets) ? turnstileCfg.targets : ['admin_login'];
    if (turnstileCfg.enabled && targets.includes('admin_login')) {
      const verification = await verifyTurnstileToken(body?.turnstileToken, request, env, 'admin_login');
      if (!verification.ok) {
        return jsonResponse({ error: verification.error }, 403);
      }
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
    }

    const admin = await env.DB.prepare(
      "SELECT id, name, email, role, status, totp_enabled, totp_secret FROM admin_users WHERE lower(email) = ? AND status = 'Active' LIMIT 1"
    ).bind(email).first();

    if (!admin) {
      await logAudit(env, email, 'LOGIN_DENIED_UNKNOWN_EMAIL', 'admin_user', email);
      return jsonResponse({ error: 'This email is not authorized for Superadmin access.' }, 403);
    }

    const is2faActive = Number(admin.totp_enabled) === 1 && Boolean(admin.totp_secret);
    const challengeToken = generateRandomToken(20);
    const method = is2faActive ? '2fa' : 'otp';
    let otp = null;

    if (!is2faActive) {
      otp = generateSixDigitOtp();
      await sendEmailOtpIfConfigured(admin.email, otp, env);
    }

    await env.KV.put(
      `auth:challenge:${challengeToken}`,
      JSON.stringify({
        adminId: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        method,
        otp,
        rememberMe
      }),
      { expirationTtl: 300 }
    );

    await logAudit(env, admin.email, is2faActive ? 'AUTH_CHALLENGE_2FA' : 'AUTH_CHALLENGE_OTP', 'admin_user', admin.id);

    const payload = {
      ok: true,
      method,
      challengeToken,
      email: admin.email,
      maskedEmail: maskEmailAddress(admin.email)
    };
    if (!is2faActive && (env.ENVIRONMENT || 'local') === 'local') {
      payload.devOtp = otp;
    }
    return jsonResponse(payload);
  }

  if (path === '/api/auth/resend-otp' && request.method === 'POST') {
    const body = await readJsonBody(request);
    const token = String(body?.challengeToken || '').trim();
    if (!token) return jsonResponse({ error: 'Missing challenge token.' }, 400);

    const raw = await env.KV.get(`auth:challenge:${token}`);
    if (!raw) return jsonResponse({ error: 'Verification session expired. Please enter your email again.' }, 401);

    const challenge = JSON.parse(raw);
    if (challenge.method !== 'otp') {
      return jsonResponse({ error: 'Resend is only available for Email OTP login.' }, 400);
    }

    const newOtp = generateSixDigitOtp();
    await sendEmailOtpIfConfigured(challenge.email, newOtp, env);
    challenge.otp = newOtp;
    await env.KV.put(`auth:challenge:${token}`, JSON.stringify(challenge), { expirationTtl: 300 });

    const payload = { ok: true, maskedEmail: maskEmailAddress(challenge.email) };
    if ((env.ENVIRONMENT || 'local') === 'local') {
      payload.devOtp = newOtp;
    }
    return jsonResponse(payload);
  }

  if (path === '/api/auth/verify' && request.method === 'POST') {
    const body = await readJsonBody(request);
    const token = String(body?.challengeToken || '').trim();
    const code = String(body?.code || '').trim();

    if (!token || !/^\d{6}$/.test(code)) {
      return jsonResponse({ error: 'Enter a valid 6-digit verification code.' }, 400);
    }

    const raw = await env.KV.get(`auth:challenge:${token}`);
    if (!raw) {
      return jsonResponse({ error: 'Verification session expired. Please sign in again.' }, 401);
    }
    const challenge = JSON.parse(raw);

    let verified = false;
    if (challenge.method === '2fa') {
      const admin = await env.DB.prepare(
        'SELECT totp_secret, totp_enabled FROM admin_users WHERE id = ? LIMIT 1'
      ).bind(challenge.adminId).first();
      if (admin && Number(admin.totp_enabled) === 1) {
        verified = await verifyTotpCode(admin.totp_secret, code);
      }
    } else {
      verified = challenge.otp === code;
    }

    if (!verified) {
      await logAudit(env, challenge.email, 'LOGIN_VERIFY_FAILED', 'admin_user', challenge.adminId, { method: challenge.method });
      return jsonResponse({
        error: challenge.method === '2fa' ? 'Invalid 2FA authenticator code.' : 'Invalid Email OTP code.'
      }, 401);
    }

    // Consume one-time challenge immediately
    await env.KV.delete(`auth:challenge:${token}`);

    const extProfile = await getPlatformSetting(env, `profile_admin_${challenge.adminId}`, {});
    const avatarUrl = extProfile?.avatarR2Key ? `/api/media/${encodeURIComponent(extProfile.avatarR2Key)}` : '';

    const sessionToken = generateRandomToken(32);
    const maxAge = challenge.rememberMe ? 30 * 24 * 60 * 60 : 12 * 60 * 60;
    const sessionData = {
      adminId: challenge.adminId,
      email: challenge.email,
      name: challenge.name,
      role: challenge.role,
      totpEnabled: challenge.method === '2fa',
      avatarUrl,
      loginAt: new Date().toISOString()
    };

    await env.KV.put(`auth:session:${sessionToken}`, JSON.stringify(sessionData), { expirationTtl: maxAge });
    await env.DB.prepare("UPDATE admin_users SET last_login = datetime('now') WHERE id = ?").bind(challenge.adminId).run();
    await logAudit(env, challenge.email, 'LOGIN_SUCCESS', 'admin_user', challenge.adminId, { method: challenge.method });

    return jsonResponse(
      {
        ok: true,
        user: {
          name: challenge.name,
          email: challenge.email,
          role: challenge.role,
          totpEnabled: challenge.method === '2fa',
          avatarUrl
        }
      },
      200,
      { 'set-cookie': buildSessionCookie(request, sessionToken, maxAge) }
    );
  }

  if (path === '/api/auth/logout' && request.method === 'POST') {
    const auth = await getAuthenticatedSession(request, env);
    if (auth) {
      await env.KV.delete(`auth:session:${auth.token}`);
      await logAudit(env, auth.session.email, 'LOGOUT', 'admin_user', auth.session.adminId);
    }
    return jsonResponse(
      { ok: true },
      200,
      { 'set-cookie': buildSessionCookie(request, '', 0) }
    );
  }

  if (path === '/api/auth/2fa') {
    const auth = await getAuthenticatedSession(request, env);
    if (!auth) return jsonResponse({ error: 'Unauthorized' }, 401);

    if (request.method === 'GET') {
      const admin = await env.DB.prepare(
        'SELECT email, totp_enabled, totp_secret FROM admin_users WHERE id = ? LIMIT 1'
      ).bind(auth.session.adminId).first();
      return jsonResponse({
        email: admin?.email || auth.session.email,
        totpEnabled: Number(admin?.totp_enabled) === 1,
        hasSecret: Boolean(admin?.totp_secret)
      });
    }

    if (request.method === 'POST') {
      const body = await readJsonBody(request);
      const action = String(body?.action || '').trim();
      if (action === 'generate') {
        const secret = generateBase32Secret(20);
        return jsonResponse({
          ok: true,
          secret,
          otpauthUrl: `otpauth://totp/ArchSaga:${encodeURIComponent(auth.session.email)}?secret=${secret}&issuer=ArchSaga`
        });
      }
      if (action === 'verify') {
        const code = String(body?.code || '').replace(/\s+/g, '');
        const candidateSecret = String(body?.secret || '').replace(/\s+/g, '').toUpperCase();
        const admin = await env.DB.prepare(
          'SELECT totp_secret FROM admin_users WHERE id = ? LIMIT 1'
        ).bind(auth.session.adminId).first();
        const secretToTest = candidateSecret || admin?.totp_secret || '';
        if (!secretToTest || !/^\d{6}$/.test(code)) {
          return jsonResponse({ error: 'Enter a valid 6-digit authenticator code and generate secret first.' }, 400);
        }
        const ok = await verifyTotpCode(secretToTest, code);
        if (!ok) {
          return jsonResponse({ error: 'Code does not match Authenticator secret.' }, 400);
        }
        return jsonResponse({ ok: true, verified: true });
      }
      return jsonResponse({ error: 'Unsupported 2FA action.' }, 400);
    }

    if (request.method === 'PUT' || request.method === 'PATCH') {
      const body = await readJsonBody(request);
      const enable = Boolean(body?.enabled);
      const admin = await env.DB.prepare(
        'SELECT email, totp_secret FROM admin_users WHERE id = ? LIMIT 1'
      ).bind(auth.session.adminId).first();

      let secret = body?.secret
        ? String(body.secret).replace(/\s+/g, '').toUpperCase()
        : (admin?.totp_secret || '');
      if (enable && !secret) {
        secret = generateBase32Secret(20);
      }

      await env.DB.prepare(
        'UPDATE admin_users SET totp_enabled = ?, totp_secret = ? WHERE id = ?'
      ).bind(enable ? 1 : 0, secret, auth.session.adminId).run();

      auth.session.totpEnabled = enable;
      await env.KV.put(`auth:session:${auth.token}`, JSON.stringify(auth.session), { expirationTtl: 12 * 60 * 60 });
      await logAudit(env, auth.session.email, enable ? 'ENABLE_2FA' : 'DISABLE_2FA', 'admin_user', auth.session.adminId);

      return jsonResponse({
        ok: true,
        totpEnabled: enable,
        totpSecret: enable ? secret : '',
        otpauthUrl: enable
          ? `otpauth://totp/ArchSaga:${encodeURIComponent(auth.session.email)}?secret=${secret}&issuer=ArchSaga`
          : ''
      });
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



const COUNTRY_CODE_MAP = {
  india: 'in',
  in: 'in',
  'united states': 'us',
  usa: 'us',
  us: 'us',
  'united arab emirates': 'ae',
  uae: 'ae',
  ae: 'ae',
  'united kingdom': 'uk',
  uk: 'uk',
  gb: 'uk',
  singapore: 'sg',
  sg: 'sg',
  japan: 'jp',
  jp: 'jp',
  canada: 'ca',
  ca: 'ca',
  australia: 'au',
  au: 'au',
  germany: 'de',
  de: 'de'
};

function countryToCode(country) {
  const key = String(country || '').trim().toLowerCase();
  if (COUNTRY_CODE_MAP[key]) return COUNTRY_CODE_MAP[key];
  const letters = key.replace(/[^a-z]/g, '');
  return letters.length >= 2 ? letters.slice(0, 2) : 'in';
}

function roleToCategorySlug(role) {
  const r = String(role || '').trim().toLowerCase();
  if (r === 'interior' || r === 'interior designer' || r === 'interiors') return 'interior-designers';
  if (r === 'supplier' || r === 'suppliers') return 'suppliers';
  if (r === 'agency') return 'agency';
  return 'architects';
}

function slugifyStudioName(name) {
  const s = String(name || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'studio';
}

async function ensureProviderSlug(env, providerId, name, currentSlug) {
  const existing = String(currentSlug || '').trim();
  if (existing) return existing;
  const base = slugifyStudioName(name);
  let candidate = base;
  let suffix = 2;
  while (suffix < 50) {
    const clash = await env.DB.prepare(
      'SELECT id FROM providers WHERE slug = ? AND id != ? LIMIT 1'
    ).bind(candidate, Number(providerId)).first();
    if (!clash) break;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  await env.DB.prepare('UPDATE providers SET slug = ? WHERE id = ?').bind(candidate, Number(providerId)).run().catch(() => {});
  return candidate;
}

function buildProviderProfileUrl(row) {
  if (!row) return '/architect.html';
  const cc = countryToCode(row.country);
  const cat = roleToCategorySlug(row.role || row.category);
  const slug = String(row.slug || '').trim() || slugifyStudioName(row.name) || String(row.id || '');
  return `/${cc}/${cat}/${slug}/`;
}

async function handlePublicGlobeCountries(request, env) {
  let payload = null;

  try {
    payload = await env.KV.get(GLOBE_CACHE_KEY, 'json');
  } catch {
    payload = null;
  }

  if (!payload) {
    const [countRows, studioRows, roleCountRows] = await Promise.all([
      env.DB.prepare(
        `SELECT country, COUNT(*) AS architect_count
         FROM providers
         WHERE role = 'Architect' AND status = 'Approved'
         GROUP BY country`
      ).all(),
      env.DB.prepare(
        `SELECT id, name, owner_name, website, country, state, city, specialty, fee_display, rating, projects_count, banner_r2_key, logo_r2_key, slug, role
         FROM providers
         WHERE role = 'Architect' AND status = 'Approved'
         ORDER BY rating DESC, projects_count DESC, id ASC`
      ).all(),
      env.DB.prepare(
        `SELECT role, COUNT(*) AS total_count
         FROM providers
         WHERE status = 'Approved'
         GROUP BY role`
      ).all()
    ]);

    const registeredCounts = { architects: 0, interiorDesigners: 0, suppliers: 0 };
    for (const r of roleCountRows?.results || []) {
      const roleStr = String(r.role || '').trim().toLowerCase();
      const cnt = Number(r.total_count || 0);
      if (roleStr === 'architect') registeredCounts.architects += cnt;
      else if (roleStr === 'interior designer') registeredCounts.interiorDesigners += cnt;
      else if (roleStr === 'supplier') registeredCounts.suppliers += cnt;
    }

    const byCountry = new Map();
    for (const row of countRows?.results || []) {
      const canonical = normalizeGlobeCountryName(row.country);
      if (!canonical) continue;
      const meta = GLOBE_COUNTRY_META[canonical] || null;
      const existing = byCountry.get(canonical) || {
        country: canonical,
        code: meta ? meta.code : '',
        coords: meta ? meta.coords : null,
        count: 0,
        topStudio: null
      };
      existing.count += Number(row.architect_count || 0);
      byCountry.set(canonical, existing);
    }

    const studios = [];
    for (const studio of studioRows?.results || []) {
      const canonical = normalizeGlobeCountryName(studio.country);
      const entry = byCountry.get(canonical);
      if (!entry) continue;
      const slug = await ensureProviderSlug(env, studio.id, studio.name, studio.slug);
      const studioObj = {
        id: studio.id,
        slug,
        profileUrl: buildProviderProfileUrl({ ...studio, slug }),
        name: studio.name || '',
        ownerName: studio.owner_name || '',
        website: studio.website || '',
        country: canonical,
        state: studio.state || '',
        city: studio.city || '',
        coords: entry.coords || null,
        specialty: studio.specialty || '',
        feeDisplay: studio.fee_display || '',
        rating: Number(studio.rating || 0),
        projectsCount: Number(studio.projects_count || 0),
        logoUrl: studio.logo_r2_key ? `/api/public/logo?id=${studio.id}&v=${encodeURIComponent(studio.logo_r2_key)}` : '',
        bannerUrl: studio.banner_r2_key ? `/api/media/${encodeURIComponent(studio.banner_r2_key)}` : ''
      };
      if (!entry.topStudio) {
        entry.topStudio = studioObj;
      }
      if (studios.length < 50) {
        studios.push(studioObj);
      }
    }

    const countries = Array.from(byCountry.values())
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count);

    const totalArchitects = countries.reduce((sum, item) => sum + item.count, 0);
    payload = {
      countries,
      studios,
      totalArchitects,
      registeredCounts,
      updatedAt: new Date().toISOString()
    };

    try {
      await env.KV.put(GLOBE_CACHE_KEY, JSON.stringify(payload), { expirationTtl: 60 });
    } catch {
      // Non-fatal KV cache write failure
    }
  }

  const cfGeo = request.cf || {};
  return jsonResponse({
    ...payload,
    geo: {
      city: typeof cfGeo.city === 'string' ? cfGeo.city : '',
      country: normalizeGlobeCountryName(typeof cfGeo.country === 'string' ? cfGeo.country : '')
    }
  });
}

async function handlePublicProviders(env) {
  let payload = null;
  try {
    payload = await env.KV.get(PROVIDERS_CACHE_KEY, 'json');
  } catch {
    payload = null;
  }

  if (!payload) {
    const { results } = await env.DB.prepare(
      `SELECT id, name, owner_name, role, specialty, website, country, state, city,
              fee_display, rating, projects_count, logo_r2_key, banner_r2_key, brief, services_json, slug
       FROM providers
       WHERE status = 'Approved'
       ORDER BY rating DESC, projects_count DESC, id ASC`
    ).all();

    const providers = [];
    for (const p of results || []) {
      const feeText = String(p.fee_display || '').trim() || 'Ask for Price';
      const isAsk = feeText.toLowerCase().includes('ask');
      const roleCat = p.role === 'Interior' ? 'Interior Designer' : (p.role || 'Architect');
      const slug = await ensureProviderSlug(env, p.id, p.name, p.slug);
      let svcList = [];
      try { svcList = JSON.parse(p.services_json || '[]'); } catch { svcList = []; }
      providers.push({
        id: p.id,
        slug,
        profileUrl: buildProviderProfileUrl({ ...p, slug }),
        name: p.name || '',
        monogram: String(p.name || '').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'AS',
        ownerName: p.owner_name || '',
        category: roleCat,
        specialty: p.specialty || '',
        website: p.website || '',
        country: normalizeGlobeCountryName(p.country) || String(p.country || '').trim(),
        state: p.state || '',
        city: String(p.city || '').trim(),
        credential: 'Authorised License',
        pricingMode: isAsk ? 'Ask for Price' : 'Open Rate',
        rateLabel: feeText,
        rating: Number(p.rating || 0),
        projectsCount: Number(p.projects_count || 0),
        brief: p.brief || '',
        servicesList: Array.isArray(svcList) ? svcList : [],
        services: (Array.isArray(svcList) && svcList.length ? svcList.join(', ') : '') || p.specialty || 'Verified ArchSaga Practice',
        logoUrl: p.logo_r2_key ? `/api/public/logo?id=${p.id}&v=${encodeURIComponent(p.logo_r2_key)}` : '',
        bannerUrl: p.banner_r2_key ? `/api/media/${encodeURIComponent(p.banner_r2_key)}` : ''
      });
    }

    payload = {
      ok: true,
      providers,
      totalApproved: providers.length,
      updatedAt: new Date().toISOString()
    };

    try {
      await env.KV.put(PROVIDERS_CACHE_KEY, JSON.stringify(payload), { expirationTtl: 60 });
    } catch {}
  }

  return jsonResponse(payload, 200, { 'Cache-Control': 'public, max-age=60' });
}

async function handlePublicProviderDetail(url, env) {
  const id = Number(url.searchParams.get('id') || 0);
  const slug = String(url.searchParams.get('slug') || '').trim().toLowerCase();
  if (!id && !slug) {
    return jsonResponse({ error: 'Provider id or slug is required.' }, 400);
  }

  let row = null;
  if (id > 0) {
    row = await env.DB.prepare(
      `SELECT id, name, owner_name, role, specialty, website, country, state, city, license_number,
              fee_display, rating, projects_count, logo_r2_key, banner_r2_key, brief, services_json, slug
       FROM providers WHERE id = ? AND status = 'Approved' LIMIT 1`
    ).bind(id).first();
  } else {
    row = await env.DB.prepare(
      `SELECT id, name, owner_name, role, specialty, website, country, state, city, license_number,
              fee_display, rating, projects_count, logo_r2_key, banner_r2_key, brief, services_json, slug
       FROM providers WHERE lower(slug) = ? AND status = 'Approved' LIMIT 1`
    ).bind(slug).first();
    if (!row) {
      // Fallback: match by generated slug from name
      const { results } = await env.DB.prepare(
        `SELECT id, name, owner_name, role, specialty, website, country, state, city, license_number,
                fee_display, rating, projects_count, logo_r2_key, banner_r2_key, brief, services_json, slug
         FROM providers WHERE status = 'Approved'`
      ).all();
      for (const candidate of results || []) {
        if (slugifyStudioName(candidate.name) === slug) {
          row = candidate;
          break;
        }
      }
    }
  }

  if (!row) {
    return jsonResponse({ error: 'Verified practice not found.' }, 404);
  }

  const resolvedSlug = await ensureProviderSlug(env, row.id, row.name, row.slug);
  const { results: projRows } = await env.DB.prepare(
    `SELECT id, title, location, area, builder_name, cover_r2_key, has_extra_images, has_video, created_at
     FROM studio_projects WHERE provider_id = ? AND status = 'Active' ORDER BY id DESC`
  ).bind(Number(row.id)).all();

  const projects = (projRows || []).map((pr) => ({
    id: pr.id,
    title: pr.title || '',
    location: pr.location || '',
    area: pr.area || '',
    builder: pr.builder_name || '',
    coverUrl: pr.cover_r2_key ? `/api/public/project-image?id=${pr.id}&v=${encodeURIComponent(pr.cover_r2_key)}` : '',
    hasExtraImages: Boolean(pr.has_extra_images),
    hasVideo: Boolean(pr.has_video),
    createdAt: pr.created_at || ''
  }));

  const feeText = String(row.fee_display || '').trim() || 'Ask for Price';
  const isAsk = feeText.toLowerCase().includes('ask');
  const numMatch = !isAsk ? feeText.match(/(\d+(?:\.\d+)?)/) : null;
  let svcList = [];
  try { svcList = JSON.parse(row.services_json || '[]'); } catch { svcList = []; }

  return jsonResponse({
    ok: true,
    provider: {
      id: row.id,
      slug: resolvedSlug,
      profileUrl: buildProviderProfileUrl({ ...row, slug: resolvedSlug }),
      name: row.name || '',
      ownerName: row.owner_name || '',
      category: row.role === 'Interior' ? 'Interior Designer' : (row.role || 'Architect'),
      specialty: row.specialty || '',
      website: row.website || '',
      country: normalizeGlobeCountryName(row.country) || String(row.country || '').trim(),
      state: row.state || '',
      city: String(row.city || '').trim(),
      licenseId: row.license_number || '',
      pricingMode: isAsk ? 'Ask for Price' : 'Open Rate',
      rateLabel: feeText,
      feeRate: numMatch ? Number(numMatch[1]) : 0,
      rating: Number(row.rating || 0),
      projectsCount: projects.length || Number(row.projects_count || 0),
      brief: row.brief || '',
      servicesList: Array.isArray(svcList) ? svcList : [],
      logoUrl: row.logo_r2_key ? `/api/public/logo?id=${row.id}&v=${encodeURIComponent(row.logo_r2_key)}` : '',
      projects
    }
  });
}

async function handlePublicProjectImage(url, env) {
  const id = Number(url.searchParams.get('id') || 0);
  if (!id) return jsonResponse({ error: 'Project id required.' }, 400);
  const row = await env.DB.prepare(
    "SELECT cover_r2_key FROM studio_projects WHERE id = ? AND status = 'Active' LIMIT 1"
  ).bind(id).first();
  if (!row || !row.cover_r2_key || !String(row.cover_r2_key).startsWith('providers/')) {
    return jsonResponse({ error: 'Project image not found.' }, 404);
  }
  const object = await env.R2.get(String(row.cover_r2_key));
  if (!object) return jsonResponse({ error: 'Image missing.' }, 404);
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('cache-control', 'public, max-age=3600');
  return new Response(object.body, { headers });
}

async function handlePublicBuilders(env) {
  const { results } = await env.DB.prepare(
    "SELECT id, name, country, state, city, rera_id, website FROM builders WHERE status = 'Active' ORDER BY name ASC"
  ).all();
  return jsonResponse({ ok: true, builders: results || [] });
}

async function handleStudioProjects(request, url, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) {
    return jsonResponse({ error: 'Please sign in to manage portfolio projects.' }, 401);
  }
  const providerId = Number(auth.provider.id);

  if (request.method === 'GET') {
    const [projRes, builderRes] = await Promise.all([
      env.DB.prepare(
        `SELECT id, title, location, area, builder_name, cover_r2_key, has_extra_images, has_video, status, created_at
         FROM studio_projects WHERE provider_id = ? ORDER BY id DESC`
      ).bind(providerId).all(),
      env.DB.prepare(
        "SELECT id, name, city, country FROM builders WHERE status = 'Active' ORDER BY name ASC"
      ).all()
    ]);

    const projects = (projRes?.results || []).map((pr) => ({
      id: pr.id,
      title: pr.title || '',
      location: pr.location || '',
      area: pr.area || '',
      builder: pr.builder_name || 'Independent Private Client',
      coverKey: pr.cover_r2_key || '',
      coverUrl: pr.cover_r2_key ? `/api/public/project-image?id=${pr.id}&v=${encodeURIComponent(pr.cover_r2_key)}` : '',
      hasExtraImages: Boolean(pr.has_extra_images),
      hasVideo: Boolean(pr.has_video),
      status: pr.status || 'Active',
      createdAt: pr.created_at || ''
    }));
    return jsonResponse({ ok: true, projects, builders: builderRes?.results || [] });
  }

  if (request.method === 'POST') {
    const body = await readJsonBody(request);
    const title = String(body?.title || '').trim();
    if (!title) return jsonResponse({ error: 'Project Title is required.' }, 400);
    const location = String(body?.location || '').trim();
    const area = String(body?.area || '').trim();
    const builderName = String(body?.builder || 'Independent Private Client').trim();
    const rawCover = String(body?.coverKey || '').trim();
    const coverKey = rawCover.startsWith('providers/projects/') ? rawCover : '';
    const hasExtra = body?.hasExtraImages ? 1 : 0;
    const hasVid = body?.hasVideo ? 1 : 0;

    const res = await env.DB.prepare(
      `INSERT INTO studio_projects (provider_id, title, location, area, builder_name, cover_r2_key, has_extra_images, has_video, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')`
    ).bind(providerId, title, location, area, builderName, coverKey, hasExtra, hasVid).run();

    const newId = res?.meta?.last_row_id;
    await env.DB.prepare(
      "UPDATE providers SET projects_count = (SELECT COUNT(*) FROM studio_projects WHERE provider_id = ? AND status = 'Active') WHERE id = ?"
    ).bind(providerId, providerId).run();
    await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});

    return jsonResponse({
      ok: true,
      project: {
        id: newId,
        title,
        location,
        area,
        builder: builderName,
        coverKey,
        coverUrl: coverKey ? `/api/public/project-image?id=${newId}&v=${encodeURIComponent(coverKey)}` : '',
        hasExtraImages: Boolean(hasExtra),
        hasVideo: Boolean(hasVid),
        status: 'Active'
      }
    }, 201);
  }

  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    const projId = Number(body?.id || 0);
    if (!projId) return jsonResponse({ error: 'Project id is required.' }, 400);
    const existing = await env.DB.prepare(
      'SELECT id FROM studio_projects WHERE id = ? AND provider_id = ? LIMIT 1'
    ).bind(projId, providerId).first();
    if (!existing) return jsonResponse({ error: 'Project not found.' }, 404);

    const title = String(body?.title || '').trim();
    if (!title) return jsonResponse({ error: 'Project Title is required.' }, 400);
    const location = String(body?.location || '').trim();
    const area = String(body?.area || '').trim();
    const builderName = String(body?.builder || 'Independent Private Client').trim();
    const hasExtra = body?.hasExtraImages ? 1 : 0;
    const hasVid = body?.hasVideo ? 1 : 0;
    const rawCover = body?.coverKey !== undefined ? String(body.coverKey || '').trim() : null;

    if (rawCover !== null && (!rawCover || rawCover.startsWith('providers/projects/'))) {
      await env.DB.prepare(
        `UPDATE studio_projects
         SET title = ?, location = ?, area = ?, builder_name = ?, cover_r2_key = ?, has_extra_images = ?, has_video = ?, updated_at = datetime('now')
         WHERE id = ? AND provider_id = ?`
      ).bind(title, location, area, builderName, rawCover, hasExtra, hasVid, projId, providerId).run();
    } else {
      await env.DB.prepare(
        `UPDATE studio_projects
         SET title = ?, location = ?, area = ?, builder_name = ?, has_extra_images = ?, has_video = ?, updated_at = datetime('now')
         WHERE id = ? AND provider_id = ?`
      ).bind(title, location, area, builderName, hasExtra, hasVid, projId, providerId).run();
    }
    await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});

    const updated = await env.DB.prepare(
      'SELECT id, title, location, area, builder_name, cover_r2_key, has_extra_images, has_video, status FROM studio_projects WHERE id = ?'
    ).bind(projId).first();
    return jsonResponse({
      ok: true,
      project: {
        id: updated.id,
        title: updated.title,
        location: updated.location,
        area: updated.area,
        builder: updated.builder_name,
        coverKey: updated.cover_r2_key || '',
        coverUrl: updated.cover_r2_key ? `/api/public/project-image?id=${updated.id}&v=${encodeURIComponent(updated.cover_r2_key)}` : '',
        hasExtraImages: Boolean(updated.has_extra_images),
        hasVideo: Boolean(updated.has_video),
        status: updated.status
      }
    });
  }

  if (request.method === 'DELETE') {
    const projId = Number(url.searchParams.get('id') || 0);
    if (!projId) return jsonResponse({ error: 'Project id is required.' }, 400);
    await env.DB.prepare('DELETE FROM studio_projects WHERE id = ? AND provider_id = ?').bind(projId, providerId).run();
    await env.DB.prepare(
      "UPDATE providers SET projects_count = (SELECT COUNT(*) FROM studio_projects WHERE provider_id = ? AND status = 'Active') WHERE id = ?"
    ).bind(providerId, providerId).run();
    await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});
    return jsonResponse({ ok: true, deleted: projId });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleStudioUploadProjectCover(request, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) {
    return jsonResponse({ error: 'Please sign in to upload project images.' }, 401);
  }
  const contentType = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const extMap = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
  const ext = extMap[contentType];
  if (!ext) return jsonResponse({ error: 'Only PNG, JPG, or WEBP project images are allowed.' }, 400);
  const data = await request.arrayBuffer();
  if (!data || data.byteLength === 0) return jsonResponse({ error: 'Uploaded image is empty.' }, 400);
  if (data.byteLength > 3 * 1024 * 1024) return jsonResponse({ error: 'Project cover image max size is 3 MB.' }, 400);

  const key = `providers/projects/${Number(auth.provider.id)}-${Date.now()}-${generateRandomToken(4)}.${ext}`;
  const uploaded = await env.R2.put(key, data, { httpMetadata: { contentType } });
  return jsonResponse({ ok: true, key: uploaded.key }, 201);
}

async function handlePublicCities(request, env) {
  let payload = null;
  try {
    payload = await env.KV.get(CITIES_CACHE_KEY, 'json');
  } catch {
    payload = null;
  }

  if (!payload) {
    const { results } = await env.DB.prepare(
      `SELECT city, country, COUNT(*) AS studio_count,
              SUM(CASE WHEN role = 'Architect' THEN 1 ELSE 0 END) AS architects,
              SUM(CASE WHEN role = 'Interior Designer' THEN 1 ELSE 0 END) AS interiors,
              SUM(CASE WHEN role = 'Supplier' THEN 1 ELSE 0 END) AS suppliers
       FROM providers
       WHERE status = 'Approved' AND TRIM(COALESCE(city, '')) != ''
       GROUP BY city, country
       ORDER BY studio_count DESC, city ASC`
    ).all();

    const cities = (results || []).map((row) => ({
      city: String(row.city || '').trim(),
      country: normalizeGlobeCountryName(row.country) || String(row.country || '').trim(),
      count: Number(row.studio_count || 0),
      architects: Number(row.architects || 0),
      interiors: Number(row.interiors || 0),
      suppliers: Number(row.suppliers || 0)
    })).filter((c) => c.city);

    payload = {
      ok: true,
      cities,
      totalApprovedCities: cities.length,
      updatedAt: new Date().toISOString()
    };

    try {
      await env.KV.put(CITIES_CACHE_KEY, JSON.stringify(payload), { expirationTtl: 60 });
    } catch {}
  }

  const cfGeo = request.cf || {};
  return jsonResponse(
    {
      ...payload,
      geo: {
        city: typeof cfGeo.city === 'string' ? cfGeo.city : '',
        country: normalizeGlobeCountryName(typeof cfGeo.country === 'string' ? cfGeo.country : '')
      }
    },
    200,
    { 'Cache-Control': 'public, max-age=60' }
  );
}

async function handlePublicCountryRules(env) {
  const [licensesRes, turnstileCfg] = await Promise.all([
    env.DB.prepare(
      'SELECT code, country_name, currency_code, currency_symbol, license_title, example_code, is_required FROM country_licenses ORDER BY country_name ASC'
    ).all(),
    getPlatformSetting(env, 'turnstile_config', {
      enabled: true,
      theme: 'light',
      targets: ['admin_login', 'contact_form']
    })
  ]);

  const targets = Array.isArray(turnstileCfg.targets) ? turnstileCfg.targets : ['admin_login', 'contact_form'];
  const hasSecret = Boolean(env.TURNSTILE_SECRET) || (env.ENVIRONMENT || 'local') === 'local';
  const sitekey = String(env.TURNSTILE_SITEKEY || '0x4AAAAAAAcxywv95VLg_W8G').trim();
  const turnstileActive = Boolean(
    turnstileCfg.enabled &&
    hasSecret &&
    sitekey &&
    (targets.includes('contact_form') || targets.includes('studio_submit'))
  );

  return jsonResponse({
    countries: licensesRes?.results || [],
    turnstile: {
      enabled: turnstileActive,
      sitekey,
      theme: turnstileCfg.theme || 'light'
    }
  });
}

function escapeEmailHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBrandedWhiteEmail({ heading, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#FFFFFF;color:#09090B;font-family:'Plus Jakarta Sans',Inter,Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="background-color:#FFFFFF;width:100%;">
    <tr>
      <td align="center" style="padding:40px 20px;background-color:#FFFFFF;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;margin:0 auto;background-color:#FFFFFF;">
          <tr>
            <td align="center" style="padding:0 0 28px 0;text-align:center;">
              <a href="https://archsaga.com" target="_blank" style="text-decoration:none;">
                <img src="https://archsaga.com/assets/images/archsaga.png" alt="ArchSaga" width="148" style="display:block;margin:0 auto;width:148px;height:auto;border:0;" />
              </a>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:0 0 14px 0;text-align:center;">
              <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:800;color:#09090B;letter-spacing:-0.02em;">${escapeEmailHtml(heading)}</h1>
            </td>
          </tr>
          <tr>
            <td align="center" style="text-align:center;font-size:15px;line-height:1.65;color:#3F3F46;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:32px 0 20px 0;">
              <div style="height:1px;width:100%;background-color:#E4E4E7;"></div>
            </td>
          </tr>
          <tr>
            <td align="center" style="text-align:center;font-size:12.5px;line-height:1.7;color:#71717A;">
              <p style="margin:0 0 6px 0;font-weight:700;color:#18181B;">ArchSaga Worldwide &middot; <a href="https://archsaga.com" style="color:#18181B;text-decoration:none;">archsaga.com</a></p>
              <p style="margin:0 0 8px 0;">
                <a href="https://archsaga.com/privacy-policy.html" style="color:#52525B;text-decoration:underline;">Privacy Policy</a>
                &nbsp;&bull;&nbsp;
                <a href="https://archsaga.com/terms-and-conditions.html" style="color:#52525B;text-decoration:underline;">Terms &amp; Conditions</a>
              </p>
              <p style="margin:0;font-size:12px;color:#71717A;">Managed by <strong>7 Days Creation</strong></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildStudioOtpEmailHtml(otp) {
  return renderBrandedWhiteEmail({
    heading: 'Verify Your Studio Email Address',
    bodyHtml: `
      <p style="margin:0 0 22px 0;color:#52525B;">
        Use the 6-digit verification code below to confirm your contact email for your ArchSaga studio submission:
      </p>
      <div style="margin:0 auto 22px auto;display:inline-block;padding:16px 32px;border:1px solid #E4E4E7;border-radius:12px;background-color:#FFFFFF;">
        <span style="font-size:32px;line-height:1;font-weight:800;letter-spacing:8px;color:#09090B;">${escapeEmailHtml(otp)}</span>
      </div>
      <p style="margin:0 0 10px 0;font-size:13.5px;color:#52525B;">
        This code is valid for <strong>10 minutes</strong>. For your security, please do not share this code with anyone.
      </p>
      <p style="margin:0;font-size:12.5px;color:#71717A;">
        If you did not initiate this studio registration on ArchSaga, you may safely ignore this email.
      </p>
    `
  });
}

function buildStudioWelcomeEmailHtml({ name, role, city, country, referenceId, consentVersion }) {
  const safeName = escapeEmailHtml(name);
  const safeRole = escapeEmailHtml(role);
  const safeLocation = escapeEmailHtml([city, country].filter(Boolean).join(', '));
  const safeRef = escapeEmailHtml(referenceId);
  const safeVer = escapeEmailHtml(consentVersion);

  return renderBrandedWhiteEmail({
    heading: 'Welcome to ArchSaga Worldwide',
    bodyHtml: `
      <p style="margin:0 0 20px 0;color:#52525B;">
        Thank you for registering <strong style="color:#09090B;">${safeName}</strong>. Your studio profile has been received and queued for pre-launch verification.
      </p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:420px;margin:0 auto 22px auto;border:1px solid #E4E4E7;border-radius:12px;background-color:#FFFFFF;">
        <tr>
          <td align="center" style="padding:18px 20px;text-align:center;font-size:13.5px;line-height:1.8;color:#3F3F46;">
            <div><strong>Reference ID:</strong> ${safeRef}</div>
            <div><strong>Category:</strong> ${safeRole}</div>
            <div><strong>Location:</strong> ${safeLocation}</div>
            <div><strong>Status:</strong> Pending Verification</div>
          </td>
        </tr>
      </table>
      <p style="margin:0 0 12px 0;font-size:14px;color:#52525B;">
        Our verification team will review your statutory license credentials before publishing your profile on the upcoming global ArchSaga directory.
      </p>
      <p style="margin:0;font-size:12.5px;color:#71717A;">
        DPDP Act 2023 Consent Version: ${safeVer} &middot; To update or withdraw consent anytime, email <a href="mailto:privacy@archsaga.com" style="color:#09090B;text-decoration:underline;">privacy@archsaga.com</a>.
      </p>
    `
  });
}

async function handlePublicSendStudioOtp(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const ipRlKey = `ratelimit:pubotp:ip:${ip}`;
  const ipAttempts = Number((await env.KV.get(ipRlKey)) || 0);
  if (ipAttempts >= 12) {
    return jsonResponse({ error: 'Too many OTP requests. Please wait and try again later.' }, 429);
  }

  const body = await readJsonBody(request);
  const email = String(body?.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ error: 'Please enter a valid Contact Email address.' }, 400);
  }

  const cooldownKey = `pubotp:cooldown:${email}`;
  const inCooldown = await env.KV.get(cooldownKey);
  if (inCooldown) {
    return jsonResponse({ error: 'OTP already sent. Please wait 60 seconds before requesting another.' }, 429);
  }

  const otp = generateSixDigitOtp();
  await env.KV.put(`pubotp:challenge:${email}`, JSON.stringify({ otp, attempts: 0 }), { expirationTtl: 600 });
  await env.KV.put(cooldownKey, '1', { expirationTtl: 60 });
  await env.KV.put(ipRlKey, String(ipAttempts + 1), { expirationTtl: 3600 }).catch(() => {});

  let delivery = { sentViaResend: false };
  try {
    delivery = await sendEmailViaResend(
      {
        to: email,
        subject: `Your ArchSaga Verification Code: ${otp}`,
        html: buildStudioOtpEmailHtml(otp)
      },
      env
    );
  } catch (err) {
    await env.KV.delete(`pubotp:challenge:${email}`).catch(() => {});
    await env.KV.delete(cooldownKey).catch(() => {});
    return jsonResponse({ error: err.message || 'Unable to deliver verification OTP email right now.' }, 502);
  }

  const payload = {
    ok: true,
    email,
    maskedEmail: maskEmailAddress(email),
    expiresInSeconds: 600
  };
  if (!delivery.sentViaResend && (env.ENVIRONMENT || 'local') === 'local') {
    payload.devOtp = otp;
  }
  return jsonResponse(payload);
}

async function handlePublicVerifyStudioOtp(request, env) {
  const body = await readJsonBody(request);
  const email = String(body?.email || '').trim().toLowerCase();
  const code = String(body?.otp || '').trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ error: 'Please enter a valid Contact Email address.' }, 400);
  }
  if (!/^\d{6}$/.test(code)) {
    return jsonResponse({ error: 'Please enter the 6-digit OTP sent to your email.' }, 400);
  }

  const challengeKey = `pubotp:challenge:${email}`;
  const raw = await env.KV.get(challengeKey);
  if (!raw) {
    return jsonResponse({ error: 'OTP expired or not found. Please request a new code.' }, 400);
  }

  let record;
  try {
    record = JSON.parse(raw);
  } catch {
    record = null;
  }
  if (!record || !record.otp) {
    return jsonResponse({ error: 'OTP expired. Please request a new code.' }, 400);
  }

  if (record.otp !== code) {
    const nextAttempts = Number(record.attempts || 0) + 1;
    if (nextAttempts >= 5) {
      await env.KV.delete(challengeKey);
      return jsonResponse({ error: 'Too many invalid OTP attempts. Please request a new code.' }, 429);
    }
    await env.KV.put(challengeKey, JSON.stringify({ otp: record.otp, attempts: nextAttempts }), { expirationTtl: 600 });
    return jsonResponse({ error: 'Invalid 6-digit OTP code. Please check and try again.' }, 401);
  }

  await env.KV.delete(challengeKey);
  const emailVerificationToken = generateRandomToken(20);
  await env.KV.put(
    `pubotp:verified:${emailVerificationToken}`,
    JSON.stringify({ email }),
    { expirationTtl: 1800 }
  );

  return jsonResponse({
    ok: true,
    email,
    emailVerificationToken
  });
}

function formatPublicStudioSessionRow(row) {
  if (!row) return null;
  const feeText = String(row.fee_display || '').trim() || 'Ask for Price';
  const isAsk = feeText.toLowerCase().includes('ask');
  const numMatch = !isAsk ? feeText.match(/(\d+(?:\.\d+)?)/) : null;
  let svcList = [];
  try { svcList = JSON.parse(row.services_json || '[]'); } catch { svcList = []; }
  return {
    id: row.id,
    name: row.name || '',
    owner: row.owner_name || '',
    category: row.role === 'Interior' ? 'Interior Designer' : (row.role || 'Architect'),
    specialty: row.specialty || '',
    email: row.email || '',
    secondaryEmail: row.secondary_email || '',
    secondaryEmailVerified: Boolean(row.secondary_email_verified),
    accountSource: row.account_source || '',
    totalViews: Number(row.profile_views || 0),
    viewsThisMonth: Number(row.views_this_month || 0),
    website: row.website || '',
    country: row.country || '',
    state: row.state || '',
    city: row.city || '',
    licenseId: row.license_number || '',
    brief: row.brief || '',
    services: Array.isArray(svcList) ? svcList : [],
    feeMode: isAsk ? 'ask' : 'open',
    feeRate: numMatch ? numMatch[1] : '0',
    feeDisplay: feeText,
    status: row.status || 'Pending',
    rating: Number(row.rating || 0),
    projectsCount: Number(row.projects_count || 0),
    slug: row.slug || slugifyStudioName(row.name),
    profileUrl: buildProviderProfileUrl(row),
    logoUrl: row.logo_r2_key ? `/api/public/logo?id=${row.id}&v=${encodeURIComponent(row.logo_r2_key)}` : ''
  };
}

function makeStudioCookieHeader(request, token, maxAgeSeconds) {
  const isSecure = new URL(request.url).protocol === 'https:';
  return [
    `${STUDIO_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
    isSecure ? 'Secure' : ''
  ].filter(Boolean).join('; ');
}

async function getAuthenticatedStudio(request, env) {
  const cookies = parseCookies(request);
  const token = cookies[STUDIO_SESSION_COOKIE];
  if (!token) return null;
  const raw = await env.KV.get(`studio:session:${token}`);
  if (!raw) return null;
  let session;
  try {
    session = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!session || !session.providerId) return null;
  const row = await env.DB.prepare(
    `SELECT id, name, owner_name, role, specialty, email, website, country, state, city,
            license_number, fee_display, status, rating, projects_count, logo_r2_key, brief, services_json
     FROM providers WHERE id = ? LIMIT 1`
  ).bind(Number(session.providerId)).first();
  if (!row) return null;
  return { token, session, provider: row };
}

async function handleStudioAuth(request, url, env) {
  const path = url.pathname;

  if (path === '/api/studio/auth/google' && request.method === 'GET') {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      return Response.redirect(new URL('/auth.html?google_error=not_configured', request.url).toString(), 302);
    }
    const mode = url.searchParams.get('mode') === 'register' ? 'register' : 'login';
    const state = generateRandomToken(24);
    await env.KV.put(
      `studio:google:state:${state}`,
      JSON.stringify({ mode, createdAt: Date.now() }),
      { expirationTtl: 600 }
    );
    const redirectUri = 'https://archsaga.com/api/studio/auth/google/callback';
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('prompt', 'select_account');
    return Response.redirect(authUrl.toString(), 302);
  }

  if (path === '/api/studio/auth/google/callback' && request.method === 'GET') {
    const errParam = url.searchParams.get('error');
    const code = url.searchParams.get('code') || '';
    const state = url.searchParams.get('state') || '';
    const failRedirect = (reason) => Response.redirect(new URL(`/auth.html?google_error=${encodeURIComponent(reason)}`, request.url).toString(), 302);

    if (errParam) return failRedirect('cancelled');
    if (!code || !state) return failRedirect('invalid_request');
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return failRedirect('not_configured');

    const stateKey = `studio:google:state:${state}`;
    const rawState = await env.KV.get(stateKey);
    await env.KV.delete(stateKey).catch(() => {});
    if (!rawState) return failRedirect('expired');

    const redirectUri = 'https://archsaga.com/api/studio/auth/google/callback';
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      }).toString()
    });
    if (!tokenRes.ok) {
      console.error('Google token exchange failed:', tokenRes.status);
      return failRedirect('token_failed');
    }
    const tokenData = await tokenRes.json().catch(() => null);
    if (!tokenData || !tokenData.access_token) return failRedirect('token_failed');

    const profileRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    if (!profileRes.ok) return failRedirect('profile_failed');
    const profile = await profileRes.json().catch(() => null);
    const email = String(profile?.email || '').trim().toLowerCase();
    const emailVerified = Boolean(profile?.email_verified);
    const name = String(profile?.name || '').trim();
    if (!email || !emailVerified) return failRedirect('unverified_email');

    const provider = await env.DB.prepare(
      'SELECT id, name, email, status FROM providers WHERE LOWER(email) = ? LIMIT 1'
    ).bind(email).first();

    if (provider) {
      const st = String(provider.status || '').toLowerCase();
      if (st === 'rejected' || st === 'suspended' || st === 'deleted') {
        return failRedirect('inactive');
      }
      const sessionToken = generateRandomToken(32);
      const ttl = 60 * 60 * 24 * 7;
      await env.KV.put(
        `studio:session:${sessionToken}`,
        JSON.stringify({ providerId: provider.id, email: provider.email, createdAt: new Date().toISOString() }),
        { expirationTtl: ttl }
      );
      return new Response(null, {
        status: 302,
        headers: {
          Location: new URL('/dashboard/index.html', request.url).toString(),
          'Set-Cookie': makeStudioCookieHeader(request, sessionToken, ttl)
        }
      });
    }

    // New user -> issue verified Google token for Registration page
    const regToken = generateRandomToken(20);
    await env.KV.put(
      `pubotp:verified:${regToken}`,
      JSON.stringify({ email, name, googleVerified: true }),
      { expirationTtl: 1800 }
    );
    const regUrl = new URL('/registration.html', request.url);
    regUrl.searchParams.set('google_token', regToken);
    regUrl.searchParams.set('email', email);
    if (name) regUrl.searchParams.set('name', name);
    return Response.redirect(regUrl.toString(), 302);
  }

  if (path === '/api/studio/auth/session' && request.method === 'GET') {
    const auth = await getAuthenticatedStudio(request, env);
    if (!auth) {
      return jsonResponse({ authenticated: false }, 401);
    }
    return jsonResponse({
      authenticated: true,
      studio: formatPublicStudioSessionRow(auth.provider)
    });
  }

  if (path === '/api/studio/auth/logout' && request.method === 'POST') {
    const cookies = parseCookies(request);
    const token = cookies[STUDIO_SESSION_COOKIE];
    if (token) {
      await env.KV.delete(`studio:session:${token}`).catch(() => {});
    }
    return jsonResponse(
      { ok: true },
      200,
      { 'Set-Cookie': makeStudioCookieHeader(request, '', 0) }
    );
  }

  if (path === '/api/studio/auth/send-otp' && request.method === 'POST') {
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    const ipRlKey = `ratelimit:studiootp:ip:${ip}`;
    const ipAttempts = Number((await env.KV.get(ipRlKey)) || 0);
    if (ipAttempts >= 15) {
      return jsonResponse({ error: 'Too many login OTP requests. Please wait and try again later.' }, 429);
    }

    const body = await readJsonBody(request);
    const email = String(body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: 'Please enter a valid studio email address.' }, 400);
    }

    const provider = await env.DB.prepare(
      'SELECT id, name, email, status FROM providers WHERE LOWER(email) = ? LIMIT 1'
    ).bind(email).first();

    if (!provider) {
      return jsonResponse(
        { error: 'No registered studio account found for this email. Please register your practice first.' },
        404
      );
    }

    const st = String(provider.status || '').toLowerCase();
    if (st === 'rejected' || st === 'suspended' || st === 'deleted') {
      return jsonResponse(
        { error: 'This studio account is currently inactive. Please contact ArchSaga Support.' },
        403
      );
    }

    const cooldownKey = `studio:otp:cooldown:${email}`;
    const inCooldown = await env.KV.get(cooldownKey);
    if (inCooldown) {
      return jsonResponse({ error: 'OTP already sent. Please wait 60 seconds before requesting another.' }, 429);
    }

    const otp = generateSixDigitOtp();
    await env.KV.put(
      `studio:otp:${email}`,
      JSON.stringify({ otp, providerId: provider.id, attempts: 0 }),
      { expirationTtl: 600 }
    );
    await env.KV.put(cooldownKey, '1', { expirationTtl: 60 });
    await env.KV.put(ipRlKey, String(ipAttempts + 1), { expirationTtl: 3600 }).catch(() => {});

    let delivery = { sentViaResend: false };
    try {
      delivery = await sendEmailViaResend(
        {
          to: email,
          subject: `Your ArchSaga Studio Login Code: ${otp}`,
          html: buildStudioOtpEmailHtml(otp)
        },
        env
      );
    } catch (err) {
      await env.KV.delete(`studio:otp:${email}`).catch(() => {});
      await env.KV.delete(cooldownKey).catch(() => {});
      return jsonResponse({ error: err.message || 'Unable to deliver login OTP email right now.' }, 502);
    }

    const payload = {
      ok: true,
      email,
      maskedEmail: maskEmailAddress(email),
      studioName: provider.name || '',
      status: provider.status || 'Pending',
      expiresInSeconds: 600
    };
    if (!delivery.sentViaResend && (env.ENVIRONMENT || 'local') === 'local') {
      payload.devOtp = otp;
    }
    return jsonResponse(payload);
  }

  if (path === '/api/studio/auth/verify-otp' && request.method === 'POST') {
    const body = await readJsonBody(request);
    const email = String(body?.email || '').trim().toLowerCase();
    const code = String(body?.otp || '').replace(/\D/g, '').trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: 'Please enter a valid studio email address.' }, 400);
    }
    if (!/^\d{6}$/.test(code)) {
      return jsonResponse({ error: 'Please enter the 6-digit login code sent to your email.' }, 400);
    }

    const challengeKey = `studio:otp:${email}`;
    const raw = await env.KV.get(challengeKey);
    if (!raw) {
      return jsonResponse({ error: 'OTP expired or not found. Please request a new code.' }, 400);
    }
    let record;
    try {
      record = JSON.parse(raw);
    } catch {
      record = null;
    }
    if (!record || !record.otp || !record.providerId) {
      return jsonResponse({ error: 'OTP expired. Please request a new code.' }, 400);
    }
    if (record.otp !== code) {
      const nextAttempts = Number(record.attempts || 0) + 1;
      if (nextAttempts >= 5) {
        await env.KV.delete(challengeKey);
        return jsonResponse({ error: 'Too many invalid attempts. Please request a new OTP.' }, 429);
      }
      await env.KV.put(
        challengeKey,
        JSON.stringify({ otp: record.otp, providerId: record.providerId, attempts: nextAttempts }),
        { expirationTtl: 600 }
      );
      return jsonResponse({ error: 'Invalid 6-digit OTP code. Please check and try again.' }, 401);
    }

    await env.KV.delete(challengeKey);
    const row = await env.DB.prepare(
      `SELECT id, name, owner_name, role, specialty, email, website, country, state, city,
              license_number, fee_display, status, rating, projects_count, logo_r2_key, brief, services_json
       FROM providers WHERE id = ? LIMIT 1`
    ).bind(Number(record.providerId)).first();
    if (!row) {
      return jsonResponse({ error: 'Studio account not found.' }, 404);
    }

    const token = generateRandomToken(32);
    const ttl = 60 * 60 * 24 * 7;
    await env.KV.put(
      `studio:session:${token}`,
      JSON.stringify({ providerId: row.id, email: row.email, createdAt: new Date().toISOString() }),
      { expirationTtl: ttl }
    );

    return jsonResponse(
      { ok: true, studio: formatPublicStudioSessionRow(row) },
      200,
      { 'Set-Cookie': makeStudioCookieHeader(request, token, ttl) }
    );
  }

  return jsonResponse({ error: 'Studio auth endpoint not found.' }, 404);
}

async function handleStudioUpdateProfile(request, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) {
    return jsonResponse({ error: 'Please sign in to update your studio profile.' }, 401);
  }
  const body = await readJsonBody(request);
  if (!body || typeof body !== 'object') {
    return jsonResponse({ error: 'Invalid profile update payload.' }, 400);
  }

  const fields = [];
  const params = [];

  if (body.name !== undefined) {
    const v = String(body.name || '').trim();
    if (!v) return jsonResponse({ error: 'Studio / Firm Name cannot be empty.' }, 400);
    fields.push('name = ?');
    params.push(v);
  }
  if (body.owner !== undefined) {
    fields.push('owner_name = ?');
    params.push(String(body.owner || '').trim());
  }
  if (body.category !== undefined) {
    const rawRole = String(body.category || '').trim();
    const mappedRole = rawRole === 'Interior Designer' ? 'Interior' : rawRole;
    if (['Architect', 'Interior', 'Supplier'].includes(mappedRole)) {
      fields.push('role = ?');
      params.push(mappedRole);
    }
  }
  if (body.licenseId !== undefined) {
    fields.push('license_number = ?');
    params.push(String(body.licenseId || '').trim());
  }
  if (body.city !== undefined) {
    const v = String(body.city || '').trim();
    if (!v) return jsonResponse({ error: 'City cannot be empty.' }, 400);
    fields.push('city = ?');
    params.push(v);
  }
  if (body.country !== undefined) {
    const v = String(body.country || '').trim();
    if (!v) return jsonResponse({ error: 'Country cannot be empty.' }, 400);
    fields.push('country = ?');
    params.push(v);
  }
  if (body.state !== undefined) {
    fields.push('state = ?');
    params.push(String(body.state || '').trim());
  }
  if (body.website !== undefined) {
    const v = String(body.website || '').trim();
    if (v && !/^https?:\/\//i.test(v)) {
      return jsonResponse({ error: 'Official Website URL must start with http:// or https://.' }, 400);
    }
    fields.push('website = ?');
    params.push(v);
  }
  if (body.brief !== undefined) {
    fields.push('brief = ?');
    params.push(String(body.brief || '').trim().slice(0, 450));
  }
  if (body.feeMode !== undefined || body.feeRate !== undefined) {
    const mode = body.feeMode === 'ask' ? 'ask' : 'open';
    const rawRate = String(body.feeRate || '').replace(/[^0-9.]/g, '').trim();
    const sym = String(body.currency || '').trim() || (String(auth.provider.country || '').toLowerCase() === 'india' ? 'INR' : 'USD');
    const feeDisplay = (mode === 'ask' || !rawRate || Number(rawRate) <= 0)
      ? 'Ask for Price'
      : `${sym} ${rawRate} / sq.ft`;
    fields.push('fee_display = ?');
    params.push(feeDisplay);
  }
  if (Array.isArray(body.services)) {
    const cleanSvc = body.services.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 12);
    fields.push('services_json = ?');
    params.push(JSON.stringify(cleanSvc));
  }

  if (!fields.length) {
    return jsonResponse({ error: 'No profile fields supplied to update.' }, 400);
  }

  fields.push("updated_at = datetime('now')");
  params.push(Number(auth.provider.id));

  await env.DB.prepare(`UPDATE providers SET ${fields.join(', ')} WHERE id = ?`).bind(...params).run();
  await env.KV.delete(GLOBE_CACHE_KEY).catch(() => {});
  await env.KV.delete(CITIES_CACHE_KEY).catch(() => {});
  await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});

  const updated = await env.DB.prepare(
    `SELECT id, name, owner_name, role, specialty, email, website, country, state, city,
            license_number, fee_display, status, rating, projects_count, logo_r2_key, brief, services_json
     FROM providers WHERE id = ? LIMIT 1`
  ).bind(Number(auth.provider.id)).first();

  return jsonResponse({ ok: true, studio: formatPublicStudioSessionRow(updated) });
}

async function handleStudioUploadLogo(request, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) {
    return jsonResponse({ error: 'Please sign in to update your studio logo.' }, 401);
  }

  const contentType = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const extMap = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp'
  };
  const ext = extMap[contentType];
  if (!ext) {
    return jsonResponse({ error: 'Only PNG, JPG, or WEBP logo images are allowed.' }, 400);
  }

  const data = await request.arrayBuffer();
  if (!data || data.byteLength === 0) {
    return jsonResponse({ error: 'Uploaded logo file is empty.' }, 400);
  }
  if (data.byteLength > 2 * 1024 * 1024) {
    return jsonResponse({ error: 'Logo file must be 2 MB or smaller.' }, 400);
  }

  const providerId = Number(auth.provider.id);
  const key = `providers/logos/${providerId}-${Date.now()}.${ext}`;
  const uploaded = await env.R2.put(key, data, { httpMetadata: { contentType } });

  await env.DB.prepare(
    'UPDATE providers SET logo_r2_key = ? WHERE id = ?'
  ).bind(uploaded.key, providerId).run();

  await env.KV.delete(GLOBE_CACHE_KEY).catch(() => {});
  await env.KV.delete(CITIES_CACHE_KEY).catch(() => {});
  await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});

  const logoUrl = `/api/public/logo?id=${providerId}&v=${encodeURIComponent(uploaded.key)}`;
  return jsonResponse({ ok: true, key: uploaded.key, logoUrl }, 200);
}

async function handlePublicSubmitBrief(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const rlKey = `ratelimit:brief:${ip}`;
  const attempts = Number((await env.KV.get(rlKey)) || 0);
  if (attempts >= 15) {
    return jsonResponse({ error: 'Too many brief submissions. Please try again later.' }, 429);
  }

  const body = await readJsonBody(request);
  if (!body || typeof body !== 'object') {
    return jsonResponse({ error: 'Invalid project brief payload.' }, 400);
  }

  const clientName = String(body.name || '').trim();
  const clientEmail = String(body.email || '').trim().toLowerCase();
  const city = String(body.city || '').trim() || 'India';
  const country = String(body.country || 'India').trim();
  const typology = String(body.typology || 'Architectural Design').trim();
  const areaSqft = String(body.area || '').trim();
  const timeline = String(body.timeline || '').trim();
  const briefNotes = String(body.notes || '').trim();
  const flowType = body.flowType === 'Direct' ? 'Direct' : 'Multi-Provider';
  const otpVerified = body.otpVerified ? 1 : 0;

  if (clientName.length < 2) {
    return jsonResponse({ error: 'Please enter your full name.' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
  }
  if (briefNotes.length < 5) {
    return jsonResponse({ error: 'Please describe your project brief and expectations.' }, 400);
  }
  if (body.dpdpConsent !== true) {
    return jsonResponse({ error: 'Please accept Terms & Policy and Universal Data Policy.' }, 400);
  }

  const requestedIds = Array.isArray(body.providerIds)
    ? body.providerIds.map((x) => Number(x)).filter((n) => n > 0)
    : (Number(body.providerId) > 0 ? [Number(body.providerId)] : []);

  let matchedProviders = [];
  if (requestedIds.length) {
    const placeholders = requestedIds.map(() => '?').join(',');
    const { results } = await env.DB.prepare(
      `SELECT id, name, email, role, city, country FROM providers WHERE id IN (${placeholders}) AND status = 'Approved'`
    ).bind(...requestedIds).all();
    matchedProviders = results || [];
  } else if (body.studioName) {
    const sRow = await env.DB.prepare(
      "SELECT id, name, email, role, city, country FROM providers WHERE lower(name) = lower(?) AND status = 'Approved' LIMIT 1"
    ).bind(String(body.studioName).trim()).first();
    if (sRow) matchedProviders = [sRow];
  }

  if (!matchedProviders.length) {
    const { results } = await env.DB.prepare(
      "SELECT id, name, email, role, city, country FROM providers WHERE status = 'Approved' ORDER BY rating DESC, id ASC LIMIT 4"
    ).all();
    matchedProviders = results || [];
  }

  const nowMs = Date.now();
  const slaHours = 48;
  const expiresAtMs = nowMs + slaHours * 3600 * 1000;
  const recipientsPayload = matchedProviders.map((p) => ({
    id: Number(p.id),
    name: p.name || '',
    email: p.email || '',
    status: 'New',
    slaHours,
    expiresAtMs,
    replyMessage: '',
    confirmationType: '',
    repliedAt: ''
  }));

  const leadCode = 'LEAD-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900);
  const serviceTitle = typology + (timeline ? (' • ' + timeline) : '');
  const primaryCat = matchedProviders[0]?.role || 'Architect';

  await env.DB.prepare(
    `INSERT INTO leads (
      lead_code, flow_type, client_name, client_email, otp_verified, category,
      service_title, country, city, area_sqft, budget_range, brief,
      selected_providers_json, status, dispatched_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Dispatched', datetime('now'))`
  ).bind(
    leadCode,
    flowType,
    clientName,
    clientEmail,
    otpVerified,
    primaryCat,
    serviceTitle,
    country,
    city,
    areaSqft,
    timeline || 'Flexible',
    briefNotes,
    JSON.stringify(recipientsPayload)
  ).run();

  await env.KV.put(rlKey, String(attempts + 1), { expirationTtl: 3600 }).catch(() => {});

  // Notify matched studios via Resend (best-effort)
  for (const p of matchedProviders) {
    if (!p.email) continue;
    try {
      await sendEmailViaResend({
        to: p.email,
        subject: `New Project Brief (${leadCode}) from ${clientName}`,
        html: `<p>Hello ${p.name},</p><p>You have received a direct project brief on ArchSaga (<strong>${leadCode}</strong>).</p><p><strong>Client:</strong> ${clientName} (${clientEmail})<br><strong>City:</strong> ${city}<br><strong>Scope:</strong> ${serviceTitle}${areaSqft ? `<br><strong>Area:</strong> ${areaSqft} sq.ft` : ''}</p><p><strong>Brief:</strong><br>${briefNotes}</p><p>Please reply within 48 hours from your Studio Dashboard → Client Inquiries.</p>`
      }, env);
    } catch {}
  }

  return jsonResponse({
    ok: true,
    leadCode,
    dispatchedCount: recipientsPayload.length,
    recipients: recipientsPayload.map((r) => r.name)
  }, 201);
}

async function handleStudioInquiries(request, url, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) return jsonResponse({ error: 'Please sign in to view client inquiries.' }, 401);
  const providerId = Number(auth.provider.id);

  if (request.method === 'GET') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM leads ORDER BY id DESC LIMIT 100'
    ).all();

    const inquiries = [];
    const now = Date.now();
    for (const lead of results || []) {
      let recs = [];
      try { recs = JSON.parse(lead.selected_providers_json || '[]'); } catch { recs = []; }
      const match = recs.find((r) => Number(r.id) === providerId);
      if (!match) continue;
      const expMs = Number(match.expiresAtMs || 0);
      let st = match.status || 'New';
      if (st === 'New' && expMs > 0 && now >= expMs) st = 'Blocked';
      inquiries.push({
        id: lead.lead_code || String(lead.id),
        leadDbId: lead.id,
        clientName: lead.client_name || 'Client',
        clientEmail: lead.client_email || '',
        clientPhone: lead.client_phone || '',
        city: lead.city || '',
        siteLocation: lead.city || '',
        scope: lead.service_title || lead.category || 'Project Brief',
        area: lead.area_sqft ? (lead.area_sqft + ' sq.ft') : 'Flexible',
        budget: lead.budget_range || 'Flexible',
        timeline: lead.budget_range || 'Flexible',
        received: (lead.created_at || 'Recent') + ' · ' + (lead.flow_type || 'Direct'),
        slaHours: Number(match.slaHours || 48),
        expiresAtMs: expMs || (now + 48 * 3600 * 1000),
        message: lead.brief || '',
        status: st,
        replyMessage: match.replyMessage || '',
        confirmationType: match.confirmationType || '',
        repliedAt: match.repliedAt || ''
      });
    }
    return jsonResponse({ ok: true, inquiries });
  }

  if (request.method === 'POST' && url.pathname === '/api/studio/inquiries/reply') {
    const body = await readJsonBody(request);
    const leadCode = String(body?.id || '').trim();
    const replyMessage = String(body?.replyMessage || '').trim();
    const confirmationType = String(body?.confirmationType || 'Confirm Availability & Accept Brief').trim();
    if (!leadCode || !replyMessage) {
      return jsonResponse({ error: 'Inquiry ID and reply message are required.' }, 400);
    }

    const lead = await env.DB.prepare(
      'SELECT * FROM leads WHERE lead_code = ? OR id = ? LIMIT 1'
    ).bind(leadCode, Number(leadCode) || 0).first();
    if (!lead) return jsonResponse({ error: 'Inquiry not found.' }, 404);

    let recs = [];
    try { recs = JSON.parse(lead.selected_providers_json || '[]'); } catch { recs = []; }
    const idx = recs.findIndex((r) => Number(r.id) === providerId);
    if (idx === -1) return jsonResponse({ error: 'Inquiry is not assigned to your studio.' }, 403);

    const expMs = Number(recs[idx].expiresAtMs || 0);
    if (recs[idx].status === 'Blocked' || (recs[idx].status === 'New' && expMs > 0 && Date.now() >= expMs)) {
      return jsonResponse({ error: 'SLA window expired for this inquiry.' }, 410);
    }

    const repliedAt = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
    recs[idx] = {
      ...recs[idx],
      status: 'Replied',
      replyMessage,
      confirmationType,
      repliedAt
    };

    await env.DB.prepare(
      "UPDATE leads SET selected_providers_json = ?, status = 'Responded' WHERE id = ?"
    ).bind(JSON.stringify(recs), lead.id).run();

    if (lead.client_email) {
      try {
        await sendEmailViaResend({
          to: lead.client_email,
          subject: `${auth.provider.name} responded to your ArchSaga Brief (${lead.lead_code})`,
          html: `<p>Hello ${lead.client_name},</p><p><strong>${auth.provider.name}</strong> has responded to your brief (${lead.lead_code}) with action: <strong>${confirmationType}</strong>.</p><p><strong>Message:</strong><br>${replyMessage}</p>`
        }, env);
      } catch {}
    }

    return jsonResponse({ ok: true, repliedAt, status: 'Replied' });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

async function handlePublicProfileView(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }
  const body = await readJsonBody(request);
  const provider = await resolveApprovedProviderForReview(env, {
    providerId: body?.providerId,
    slug: body?.slug,
    studioName: body?.studioName
  });
  if (!provider) {
    return jsonResponse({ error: 'Studio not found.' }, 404);
  }

  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const viewKey = `view:${provider.id}:${ip}`;
  const seen = await env.KV.get(viewKey);
  if (!seen) {
    await env.KV.put(viewKey, '1', { expirationTtl: 3600 });
    await env.DB.prepare(
      'UPDATE providers SET profile_views = profile_views + 1, views_this_month = views_this_month + 1 WHERE id = ?'
    ).bind(provider.id).run();
  }

  const row = await env.DB.prepare(
    'SELECT profile_views, views_this_month FROM providers WHERE id = ? LIMIT 1'
  ).bind(provider.id).first();

  return jsonResponse({
    ok: true,
    providerId: provider.id,
    totalViews: Number(row?.profile_views || 0),
    viewsThisMonth: Number(row?.views_this_month || 0)
  });
}

async function handlePublicFollow(request, url, env) {
  if (request.method === 'GET') {
    const provider = await resolveApprovedProviderForReview(env, {
      providerId: url.searchParams.get('providerId') || url.searchParams.get('id') || '',
      slug: url.searchParams.get('slug') || '',
      studioName: url.searchParams.get('studioName') || ''
    });
    if (!provider) {
      return jsonResponse({ followersCount: 0, isFollowing: false });
    }
    const visitorToken = String(url.searchParams.get('visitorToken') || '').trim();
    const countRow = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM provider_follows WHERE provider_id = ?'
    ).bind(provider.id).first();
    let isFollowing = false;
    if (visitorToken) {
      const existing = await env.DB.prepare(
        'SELECT id FROM provider_follows WHERE provider_id = ? AND visitor_token = ? LIMIT 1'
      ).bind(provider.id, visitorToken).first();
      isFollowing = Boolean(existing);
    }
    return jsonResponse({
      providerId: provider.id,
      followersCount: Number(countRow?.cnt || 0),
      isFollowing
    });
  }

  if (request.method === 'POST') {
    const body = await readJsonBody(request);
    const visitorToken = String(body?.visitorToken || '').trim();
    if (!visitorToken) {
      return jsonResponse({ error: 'Visitor token is required.' }, 400);
    }
    const provider = await resolveApprovedProviderForReview(env, {
      providerId: body?.providerId,
      slug: body?.slug,
      studioName: body?.studioName
    });
    if (!provider) {
      return jsonResponse({ error: 'Verified studio profile not found.' }, 404);
    }

    const action = String(body?.action || 'toggle').trim().toLowerCase();
    const existing = await env.DB.prepare(
      'SELECT id FROM provider_follows WHERE provider_id = ? AND visitor_token = ? LIMIT 1'
    ).bind(provider.id, visitorToken).first();

    let isFollowing = Boolean(existing);
    if (action === 'unfollow' || (action === 'toggle' && existing)) {
      if (existing) {
        await env.DB.prepare('DELETE FROM provider_follows WHERE id = ?').bind(existing.id).run();
      }
      isFollowing = false;
    } else if (action === 'follow' || (action === 'toggle' && !existing)) {
      if (!existing) {
        const followCode = `FOL-${Date.now().toString().slice(-5)}${Math.floor(10 + Math.random() * 90)}`;
        const followerName = String(body?.name || 'ArchSaga Member').trim().slice(0, 80) || 'ArchSaga Member';
        const followerRole = String(body?.role || 'Homeowner / Client').trim().slice(0, 60) || 'Homeowner / Client';
        const followerGroup = body?.group === 'trade' ? 'trade' : 'client';
        const followerCity = String(body?.city || provider.city || '').trim().slice(0, 60);
        const source = String(body?.source || 'Studio Profile').trim().slice(0, 60) || 'Studio Profile';
        await env.DB.prepare(
          `INSERT INTO provider_follows (follow_code, provider_id, visitor_token, follower_name, follower_role, follower_group, follower_city, source)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(followCode, provider.id, visitorToken, followerName, followerRole, followerGroup, followerCity, source).run();
      }
      isFollowing = true;
    }

    const countRow = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM provider_follows WHERE provider_id = ?'
    ).bind(provider.id).first();

    return jsonResponse({
      ok: true,
      providerId: provider.id,
      isFollowing,
      followersCount: Number(countRow?.cnt || 0)
    });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

async function handleStudioFollowers(request, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) {
    return jsonResponse({ error: 'Please sign in to view studio followers.' }, 401);
  }
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const { results } = await env.DB.prepare(
    `SELECT follow_code, follower_name, follower_role, follower_group, follower_city, source, created_at
     FROM provider_follows
     WHERE provider_id = ?
     ORDER BY id DESC`
  ).bind(auth.provider.id).all();

  const followers = (results || []).map((f) => {
    const parts = String(f.follower_name || 'AM').trim().split(/\s+/);
    const initials = ((parts[0] ? parts[0][0] : 'A') + (parts[1] ? parts[1][0] : '')).toUpperCase();
    const createdDate = String(f.created_at || '');
    const createdMs = Date.parse(createdDate.replace(' ', 'T') + 'Z');
    const isNew = Number.isFinite(createdMs) ? (Date.now() - createdMs) < (7 * 24 * 60 * 60 * 1000) : false;
    return {
      id: f.follow_code,
      name: f.follower_name,
      role: f.follower_role,
      group: f.follower_group === 'trade' ? 'trade' : 'client',
      city: f.follower_city || '',
      followedDate: createdDate.slice(0, 10),
      source: f.source || 'Studio Profile',
      verified: true,
      isNew,
      initials
    };
  });

  const stats = await env.DB.prepare(
    'SELECT profile_views, views_this_month FROM providers WHERE id = ? LIMIT 1'
  ).bind(auth.provider.id).first();

  return jsonResponse({
    followers,
    totalViews: Number(stats?.profile_views || 0),
    viewsThisMonth: Number(stats?.views_this_month || 0)
  });
}

async function handlePublicSupport(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const rlKey = `ratelimit:support:${ip}`;
  const attempts = Number((await env.KV.get(rlKey)) || 0);
  if (attempts >= 8) {
    return jsonResponse({ error: 'Too many support requests. Please try again later.' }, 429);
  }

  const body = await readJsonBody(request);
  const email = String(body?.email || '').trim().toLowerCase();
  const topic = String(body?.topic || 'General').trim();
  const priority = ['Urgent', 'High', 'Normal'].includes(body?.priority) ? body.priority : 'Normal';
  const subject = String(body?.subject || '').trim();
  const description = String(body?.description || '').trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
  }
  if (!subject || !description) {
    return jsonResponse({ error: 'Please enter a subject and description.' }, 400);
  }

  await env.KV.put(rlKey, String(attempts + 1), { expirationTtl: 600 });

  const ticketCode = `#TK-${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 90)}`;
  const requesterName = email.split('@')[0] || 'Visitor';

  await env.DB.prepare(
    `INSERT INTO support_tickets (ticket_code, subject, requester_name, requester_email, requester_phone, requester_role, category, priority, status, country, location, page_path, description)
     VALUES (?, ?, ?, ?, '', 'Member / Visitor', ?, ?, 'Open', '', '', '/support.html', ?)`
  ).bind(ticketCode, subject, requesterName, email, topic, priority, description).run();

  return jsonResponse({ ok: true, ticketCode }, 201);
}

async function handleStudioBroadcasts(request, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) {
    return jsonResponse({ error: 'Please sign in to view broadcasts.' }, 401);
  }
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const { results } = await env.DB.prepare(
    'SELECT * FROM broadcasts ORDER BY id DESC LIMIT 50'
  ).all();

  const studioCountry = String(auth.provider.country || '').trim().toLowerCase();
  const studioState = String(auth.provider.state || '').trim().toLowerCase();
  const studioCity = String(auth.provider.city || '').trim().toLowerCase();
  const studioName = String(auth.provider.name || '').trim().toLowerCase();

  const broadcasts = (results || []).filter((b) => {
    const scope = String(b.scope || 'Global');
    if (scope === 'Global') return true;
    if (scope === 'Country') return !b.country || String(b.country).trim().toLowerCase() === studioCountry;
    if (scope === 'State') return !b.state || String(b.state).trim().toLowerCase() === studioState;
    if (scope === 'City') return !b.city || String(b.city).trim().toLowerCase() === studioCity;
    if (scope === 'Individual') return String(b.target_label || '').toLowerCase().includes(studioName);
    return true;
  }).map((b) => ({
    id: 'bc-' + b.id,
    title: b.title,
    message: b.message,
    scope: b.scope === 'Global' ? 'Global Broadcast' : (b.target_label || b.scope),
    audience: b.audience || 'All Studios',
    date: String(b.created_at || '').slice(0, 10),
    unread: false
  }));

  return jsonResponse({ broadcasts });
}

async function handleStudioAccountOtp(request, url, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) {
    return jsonResponse({ error: 'Please sign in to manage your studio account.' }, 401);
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const body = await readJsonBody(request);
  const purpose = String(body?.purpose || '').trim();
  if (!['primary_email', 'secondary_email', 'delete_account'].includes(purpose)) {
    return jsonResponse({ error: 'Invalid account verification purpose.' }, 400);
  }

  const kvKey = `studio:accotp:${auth.provider.id}:${purpose}`;

  if (url.pathname === '/api/studio/account/send-otp') {
    let targetEmail = String(auth.provider.email || '').trim().toLowerCase();
    const reason = String(body?.reason || '').trim();
    const newWebsite = String(body?.newWebsite || '').trim();

    if (purpose === 'primary_email' || purpose === 'secondary_email') {
      targetEmail = String(body?.targetEmail || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
        return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
      }
      if (targetEmail === String(auth.provider.email || '').trim().toLowerCase()) {
        return jsonResponse({
          error: purpose === 'primary_email'
            ? 'This is already your primary registered email.'
            : 'Secondary recovery email must be different from your primary registered email.'
        }, 400);
      }
      if (purpose === 'primary_email') {
        const existing = await env.DB.prepare(
          'SELECT id FROM providers WHERE lower(email) = ? AND id != ? LIMIT 1'
        ).bind(targetEmail, auth.provider.id).first();
        if (existing) {
          return jsonResponse({ error: 'Another studio account is already registered with this email.' }, 409);
        }
      }
    }

    if (!targetEmail) {
      return jsonResponse({ error: 'Target email is missing for OTP delivery.' }, 400);
    }

    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const otp = String(100000 + (buf[0] % 900000));

    await env.KV.put(kvKey, JSON.stringify({
      otp,
      purpose,
      targetEmail,
      reason,
      newWebsite,
      providerId: auth.provider.id
    }), { expirationTtl: 600 });

    const subjectMap = {
      primary_email: 'ArchSaga: Verify Your New Primary Studio Email',
      secondary_email: 'ArchSaga: Verify Your Secondary Recovery Email',
      delete_account: 'ArchSaga: Confirm Permanent Studio Account Deletion'
    };

    try {
      await sendEmailViaResend({
        to: targetEmail,
        subject: subjectMap[purpose],
        html: `<p>Hello ${auth.provider.owner_name || auth.provider.name},</p><p>Your 6-digit ArchSaga verification code is:</p><h2 style="letter-spacing:4px;">${otp}</h2><p>This code expires in 10 minutes. If you did not request this, please ignore this email.</p>`
      }, env);
    } catch {
      return jsonResponse({ error: 'Unable to send verification email right now. Please try again.' }, 502);
    }

    return jsonResponse({ ok: true, sentTo: targetEmail });
  }

  if (url.pathname === '/api/studio/account/verify-otp') {
    const entered = String(body?.otp || '').replace(/\D/g, '');
    if (entered.length !== 6) {
      return jsonResponse({ error: 'Please enter the 6-digit OTP code.' }, 400);
    }

    const raw = await env.KV.get(kvKey);
    if (!raw) {
      return jsonResponse({ error: 'OTP expired or not found. Please request a new code.' }, 400);
    }

    let pending = null;
    try { pending = JSON.parse(raw); } catch { pending = null; }
    if (!pending || pending.otp !== entered || Number(pending.providerId) !== Number(auth.provider.id)) {
      return jsonResponse({ error: 'Incorrect 6-digit OTP code.' }, 400);
    }

    await env.KV.delete(kvKey).catch(() => {});

    if (purpose === 'primary_email') {
      const nextSource = pending.reason
        ? `Owner-Verified Primary Email (${pending.reason})`
        : 'Owner-Verified Primary Email';
      await env.DB.prepare(
        `UPDATE providers
         SET email = ?,
             website = CASE WHEN ? != '' THEN ? ELSE website END,
             account_source = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      ).bind(pending.targetEmail, pending.newWebsite || '', pending.newWebsite || '', nextSource, auth.provider.id).run();

      const cookies = parseCookies(request);
      const token = cookies[STUDIO_SESSION_COOKIE];
      if (token) {
        await env.KV.put(`studio:session:${token}`, JSON.stringify({
          providerId: auth.provider.id,
          email: pending.targetEmail
        }), { expirationTtl: 7 * 24 * 60 * 60 }).catch(() => {});
      }

      return jsonResponse({
        ok: true,
        purpose,
        email: pending.targetEmail,
        website: pending.newWebsite || auth.provider.website || '',
        accountSource: nextSource
      });
    }

    if (purpose === 'secondary_email') {
      await env.DB.prepare(
        `UPDATE providers
         SET secondary_email = ?, secondary_email_verified = 1, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      ).bind(pending.targetEmail, auth.provider.id).run();

      return jsonResponse({
        ok: true,
        purpose,
        secondaryEmail: pending.targetEmail,
        secondaryEmailVerified: true
      });
    }

    if (purpose === 'delete_account') {
      await env.DB.prepare('DELETE FROM providers WHERE id = ?').bind(auth.provider.id).run();
      const cookies = parseCookies(request);
      const token = cookies[STUDIO_SESSION_COOKIE];
      if (token) {
        await env.KV.delete(`studio:session:${token}`).catch(() => {});
      }
      return jsonResponse(
        { ok: true, purpose, deleted: true },
        200,
        { 'Set-Cookie': makeStudioCookieHeader(request, '', 0) }
      );
    }
  }

  return jsonResponse({ error: 'API route not found.' }, 404);
}

async function resolveApprovedProviderForReview(env, { providerId, slug, studioName }) {
  const idNum = Number(providerId || 0);
  if (idNum > 0) {
    return await env.DB.prepare(
      "SELECT id, name, slug, city, country FROM providers WHERE id = ? AND status = 'Approved' LIMIT 1"
    ).bind(idNum).first();
  }
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (cleanSlug) {
    const bySlug = await env.DB.prepare(
      "SELECT id, name, slug, city, country FROM providers WHERE lower(slug) = ? AND status = 'Approved' LIMIT 1"
    ).bind(cleanSlug).first();
    if (bySlug) return bySlug;
    const { results } = await env.DB.prepare(
      "SELECT id, name, slug, city, country FROM providers WHERE status = 'Approved'"
    ).all();
    for (const candidate of results || []) {
      if (slugifyStudioName(candidate.name) === cleanSlug) return candidate;
    }
  }
  const cleanName = String(studioName || '').trim().toLowerCase();
  if (cleanName) {
    return await env.DB.prepare(
      "SELECT id, name, slug, city, country FROM providers WHERE lower(name) = ? AND status = 'Approved' LIMIT 1"
    ).bind(cleanName).first();
  }
  return null;
}

async function recalculateProviderRating(env, providerId) {
  const agg = await env.DB.prepare(
    "SELECT COALESCE(ROUND(AVG(rating), 1), 0) AS avg_rating FROM reviews WHERE provider_id = ? AND status = 'Approved'"
  ).bind(providerId).first();
  const nextRating = Number(agg?.avg_rating || 0);
  await env.DB.prepare(
    'UPDATE providers SET rating = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
  ).bind(nextRating, providerId).run();
  return nextRating;
}

async function handlePublicReviews(request, url, env) {
  if (request.method === 'GET') {
    const providerId = url.searchParams.get('providerId') || url.searchParams.get('id') || '';
    const slug = url.searchParams.get('slug') || '';
    const studioName = url.searchParams.get('studioName') || '';
    const reviewerEmail = String(url.searchParams.get('reviewerEmail') || '').trim().toLowerCase();

    const provider = await resolveApprovedProviderForReview(env, { providerId, slug, studioName });
    if (!provider) {
      return jsonResponse({ reviews: [], pendingReviews: [], averageRating: 0, total: 0 });
    }

    const { results } = await env.DB.prepare(
      `SELECT review_code, author_name, project_name, rating, review_text, created_at, approved_at
       FROM reviews
       WHERE provider_id = ? AND status = 'Approved'
       ORDER BY id DESC`
    ).bind(provider.id).all();

    const reviews = (results || []).map((r) => ({
      id: r.review_code,
      author: r.author_name,
      project: r.project_name,
      rating: Number(r.rating || 5),
      text: r.review_text,
      date: (r.approved_at || r.created_at || '').slice(0, 10),
      status: 'Approved'
    }));

    let pendingReviews = [];
    if (/^[^\s@]+@(gmail\.com|googlemail\.com)$/i.test(reviewerEmail)) {
      const { results: pendingRows } = await env.DB.prepare(
        `SELECT review_code, author_name, reviewer_email, project_name, rating, review_text, created_at
         FROM reviews
         WHERE provider_id = ? AND lower(reviewer_email) = ? AND status = 'Pending'
         ORDER BY id DESC`
      ).bind(provider.id, reviewerEmail).all();
      pendingReviews = (pendingRows || []).map((p) => ({
        id: p.review_code,
        author: p.author_name,
        gmail: p.reviewer_email,
        project: p.project_name,
        rating: Number(p.rating || 5),
        text: p.review_text,
        date: (p.created_at || '').slice(0, 10),
        status: 'Pending Superadmin Approval'
      }));
    }

    const total = reviews.length;
    const sum = reviews.reduce((acc, item) => acc + Number(item.rating || 5), 0);
    const averageRating = total > 0 ? Number((sum / total).toFixed(1)) : 0;

    return jsonResponse({ providerId: provider.id, reviews, pendingReviews, averageRating, total });
  }

  if (request.method === 'POST') {
    const ip = request.headers.get('CF-Connecting-IP') || 'local';
    const rlKey = `ratelimit:review:${ip}`;
    const attempts = Number((await env.KV.get(rlKey)) || 0);
    if (attempts >= 10) {
      return jsonResponse({ error: 'Too many review submissions. Please try again later.' }, 429);
    }

    const body = await readJsonBody(request);
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid review payload.' }, 400);
    }

    const author = String(body.author || '').trim();
    const gmail = String(body.gmail || '').trim().toLowerCase();
    const project = String(body.project || '').trim();
    const text = String(body.text || '').trim();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));

    if (!/^[^\s@]+@(gmail\.com|googlemail\.com)$/i.test(gmail)) {
      return jsonResponse({ error: 'Only Gmail-verified accounts (@gmail.com) can submit reviews.' }, 400);
    }
    if (!author || !project || !text) {
      return jsonResponse({ error: 'Please fill in your name, project name, and review text.' }, 400);
    }

    const provider = await resolveApprovedProviderForReview(env, {
      providerId: body.providerId,
      slug: body.slug,
      studioName: body.studioName
    });
    if (!provider) {
      return jsonResponse({ error: 'Verified studio profile not found.' }, 404);
    }

    await env.KV.put(rlKey, String(attempts + 1), { expirationTtl: 600 });

    const reviewCode = `REV-${Date.now().toString().slice(-5)}${Math.floor(10 + Math.random() * 90)}`;
    await env.DB.prepare(
      `INSERT INTO reviews (review_code, provider_id, author_name, reviewer_email, gmail_verified, project_name, rating, review_text, status)
       VALUES (?, ?, ?, ?, 1, ?, ?, ?, 'Pending')`
    ).bind(reviewCode, provider.id, author, gmail, project, rating, text).run();

    return jsonResponse({
      ok: true,
      review: {
        id: reviewCode,
        author,
        gmail,
        project,
        rating,
        text,
        date: 'Submitted just now',
        status: 'Pending Superadmin Approval'
      }
    }, 201);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleStudioReviews(request, url, env) {
  const auth = await getAuthenticatedStudio(request, env);
  if (!auth) {
    return jsonResponse({ error: 'Please sign in to manage studio reviews.' }, 401);
  }

  if (request.method === 'GET' && url.pathname === '/api/studio/reviews') {
    const { results } = await env.DB.prepare(
      `SELECT review_code, author_name, reviewer_email, project_name, rating, review_text,
              status, delete_requested, delete_reason, delete_note, created_at, approved_at
       FROM reviews
       WHERE provider_id = ? AND status != 'Deleted'
       ORDER BY id DESC`
    ).bind(auth.provider.id).all();

    const reviews = (results || []).map((r) => ({
      id: r.review_code,
      author: r.author_name,
      gmail: r.reviewer_email,
      project: r.project_name,
      rating: Number(r.rating || 5),
      date: (r.approved_at || r.created_at || '').slice(0, 10),
      status: r.status,
      unread: r.status === 'Pending',
      text: r.review_text,
      deleteRequested: Boolean(r.delete_requested),
      deleteReason: r.delete_reason || '',
      deleteNote: r.delete_note || ''
    }));

    return jsonResponse({ reviews });
  }

  if (request.method === 'POST' && url.pathname === '/api/studio/reviews/request-delete') {
    const body = await readJsonBody(request);
    const reviewId = String(body?.reviewId || '').trim();
    const reason = String(body?.reason || '').trim();
    const note = String(body?.note || '').trim();
    if (!reviewId || !reason || !note) {
      return jsonResponse({ error: 'Review ID, reason, and explanation note are required.' }, 400);
    }

    const row = await env.DB.prepare(
      "SELECT id, status FROM reviews WHERE review_code = ? AND provider_id = ? AND status = 'Approved' LIMIT 1"
    ).bind(reviewId, auth.provider.id).first();
    if (!row) {
      return jsonResponse({ error: 'Approved review not found for this studio.' }, 404);
    }

    await env.DB.prepare(
      `UPDATE reviews
       SET delete_requested = 1, delete_reason = ?, delete_note = ?, moderated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    ).bind(reason, note, row.id).run();

    return jsonResponse({ ok: true, reviewId });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleReviews(request, url, env) {
  if (request.method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT r.id, r.review_code, r.provider_id, r.author_name, r.reviewer_email, r.project_name,
              r.rating, r.review_text, r.status, r.delete_requested, r.delete_reason, r.delete_note,
              r.created_at, r.approved_at,
              p.name AS studio_name, p.role AS studio_role, p.city AS studio_city, p.country AS studio_country
       FROM reviews r
       JOIN providers p ON p.id = r.provider_id
       WHERE r.status != 'Deleted'
       ORDER BY CASE WHEN r.delete_requested = 1 THEN 0 WHEN r.status = 'Pending' THEN 1 ELSE 2 END, r.id DESC`
    ).all();

    const reviews = (results || []).map((r) => ({
      id: r.review_code,
      dbId: r.id,
      providerId: r.provider_id,
      studioName: r.studio_name,
      studioRole: r.studio_role,
      studioCity: r.studio_city,
      studioCountry: r.studio_country,
      author: r.author_name,
      gmail: r.reviewer_email,
      project: r.project_name,
      rating: Number(r.rating || 5),
      text: r.review_text,
      status: r.status,
      deleteRequested: Boolean(r.delete_requested),
      deleteReason: r.delete_reason || '',
      deleteNote: r.delete_note || '',
      createdAt: r.created_at,
      approvedAt: r.approved_at || ''
    }));

    const counts = {
      total: reviews.length,
      pending: reviews.filter((r) => r.status === 'Pending').length,
      approved: reviews.filter((r) => r.status === 'Approved').length,
      deleteRequested: reviews.filter((r) => r.deleteRequested).length,
      rejected: reviews.filter((r) => r.status === 'Rejected').length
    };

    return jsonResponse({ reviews, counts });
  }

  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    const reviewId = String(body?.reviewId || '').trim();
    const action = String(body?.action || '').trim().toLowerCase();
    if (!reviewId || !['approve', 'reject', 'delete', 'dismiss_delete'].includes(action)) {
      return jsonResponse({ error: 'Valid reviewId and moderation action are required.' }, 400);
    }

    const row = await env.DB.prepare(
      'SELECT id, provider_id, status FROM reviews WHERE review_code = ? LIMIT 1'
    ).bind(reviewId).first();
    if (!row) {
      return jsonResponse({ error: 'Review not found.' }, 404);
    }

    let nextStatus = row.status;
    if (action === 'approve') {
      nextStatus = 'Approved';
      await env.DB.prepare(
        `UPDATE reviews
         SET status = 'Approved', delete_requested = 0, delete_reason = NULL, delete_note = NULL,
             approved_at = COALESCE(approved_at, CURRENT_TIMESTAMP), moderated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      ).bind(row.id).run();
    } else if (action === 'reject') {
      nextStatus = 'Rejected';
      await env.DB.prepare(
        `UPDATE reviews
         SET status = 'Rejected', delete_requested = 0, moderated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      ).bind(row.id).run();
    } else if (action === 'delete') {
      nextStatus = 'Deleted';
      await env.DB.prepare(
        `UPDATE reviews
         SET status = 'Deleted', delete_requested = 0, moderated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      ).bind(row.id).run();
    } else if (action === 'dismiss_delete') {
      await env.DB.prepare(
        `UPDATE reviews
         SET delete_requested = 0, delete_reason = NULL, delete_note = NULL, moderated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      ).bind(row.id).run();
    }

    const rating = await recalculateProviderRating(env, row.provider_id);
    return jsonResponse({ ok: true, reviewId, status: nextStatus, providerRating: rating });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handlePublicSubmitStudio(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const rlKey = `ratelimit:submit:${ip}`;
  const attempts = Number((await env.KV.get(rlKey)) || 0);
  if (attempts >= 8) {
    return jsonResponse({ error: 'Too many studio submissions. Please try again later.' }, 429);
  }

  const body = await readJsonBody(request);
  if (!body || typeof body !== 'object') {
    return jsonResponse({ error: 'Invalid submission payload.' }, 400);
  }

  const turnstileCfg = await getPlatformSetting(env, 'turnstile_config', {
    enabled: true,
    targets: ['admin_login', 'contact_form']
  });
  const targets = Array.isArray(turnstileCfg.targets) ? turnstileCfg.targets : ['admin_login', 'contact_form'];
  if (turnstileCfg.enabled && (targets.includes('contact_form') || targets.includes('studio_submit'))) {
    const verification = await verifyTurnstileToken(body.turnstileToken, request, env, 'studio_submit');
    if (!verification.ok) {
      return jsonResponse({ error: verification.error }, 403);
    }
  }

  if (body.dpdpConsent !== true) {
    return jsonResponse({
      error: 'Explicit DPDP Act 2023 consent tickmark is required before submitting your studio.'
    }, 400);
  }

  const validRoles = ['Architect', 'Interior', 'Supplier'];
  const role = validRoles.includes(body.role) ? body.role : 'Architect';
  const rawSpecialty = String(body.specialty || '').trim();
  const interiorSpecialties = ['Residential', 'Commercial', 'Hospitality', 'Turnkey', 'Interior Designer'];
  const supplierSpecialties = ['Furniture Store', 'Stone & Marble', 'Lighting', 'Timber & Veneer', 'Glass & Facade', 'Sanitaryware', 'Supplier'];
  const specialty = role === 'Interior'
    ? (interiorSpecialties.includes(rawSpecialty) ? rawSpecialty : 'Interior Designer')
    : role === 'Supplier'
      ? (supplierSpecialties.includes(rawSpecialty) ? rawSpecialty : 'Stone & Marble')
      : 'Architect';

  const name = String(body.name || '').trim();
  const ownerName = String(body.owner_name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const emailVerificationToken = String(body.emailVerificationToken || '').trim();
  const website = String(body.website || '').trim();
  const countryRaw = String(body.country || '').trim();
  const country = normalizeGlobeCountryName(countryRaw);
  const state = String(body.state || '').trim();
  const city = String(body.city || '').trim();
  const feeMode = body.fee_mode === 'ask' ? 'ask' : 'open';
  const rawFee = String(body.fee_display || '').trim();
  const licenseNumber = String(body.license_number || '').trim();
  const services = Array.isArray(body.services)
    ? body.services.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 8)
    : [];

  if (!name || !country || !city) {
    return jsonResponse({ error: 'Studio / Firm Name, Country, and City are required.' }, 400);
  }
  if (website && !/^https?:\/\//i.test(website)) {
    return jsonResponse({ error: 'Official Website URL must start with http:// or https://.' }, 400);
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse({ error: 'Contact Email is required and must be valid.' }, 400);
  }

  const verifiedKey = emailVerificationToken ? `pubotp:verified:${emailVerificationToken}` : '';
  const verifiedRaw = verifiedKey ? await env.KV.get(verifiedKey) : null;
  let verifiedRecord = null;
  if (verifiedRaw) {
    try {
      verifiedRecord = JSON.parse(verifiedRaw);
    } catch {
      verifiedRecord = null;
    }
  }
  if (!verifiedRecord || verifiedRecord.email !== email) {
    return jsonResponse({
      error: 'Please verify your Contact Email with the 6-digit OTP before submitting.'
    }, 403);
  }

  const countryRule = await env.DB.prepare(
    'SELECT license_title, currency_symbol, is_required FROM country_licenses WHERE lower(country_name) = lower(?) OR lower(code) = lower(?) LIMIT 1'
  ).bind(countryRaw, countryRaw).first();

  // Certificate / Statutory License / Gov Tax ID is optional for all categories
  let feeDisplay = 'Ask for Price';
  if (feeMode !== 'ask' && rawFee && rawFee.toLowerCase() !== 'ask for price') {
    if (/^\d+(\.\d+)?$/.test(rawFee)) {
      const rawSym = (countryRule && countryRule.currency_symbol)
        ? String(countryRule.currency_symbol).replace(/\s*\/\s*sq\.?ft\b/gi, '').trim()
        : '';
      const sym = rawSym || (country === 'India' ? '₹' : country === 'UAE' ? 'AED' : country === 'UK' ? '£' : '$');
      const sep = /^[A-Za-z]+$/.test(sym) ? ' ' : '';
      feeDisplay = `${sym}${sep}${rawFee} / sq.ft`;
    } else {
      feeDisplay = rawFee;
    }
  }

  const consentVersion = '2026-v1';
  const consentNotice = 'DPDP Act 2023 Section 6 explicit consent for studio verification, directory publication upon approval, and inquiry routing.';
  const logoR2Key = String(body.logo_r2_key || '').startsWith('providers/pending/logos/')
    ? String(body.logo_r2_key).trim()
    : '';
  if (!logoR2Key) {
    return jsonResponse({
      error: 'Studio / Brand Logo is required before submitting your listing.'
    }, 400);
  }

  const insertRes = await env.DB.prepare(
    `INSERT INTO providers (
      role, name, owner_name, email, phone, website, specialty, fee_display, license_number,
      country, state, city, status, rating, projects_count, services_json,
      banner_r2_key, license_r2_key, logo_r2_key,
      dpdp_consent, dpdp_consent_version, dpdp_consent_at, dpdp_consent_notice, submission_source
    ) VALUES (?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, 'Pending', 0, 0, ?, '', '', ?, 1, ?, datetime('now'), ?, 'public_form')`
  ).bind(
    role,
    name,
    ownerName,
    email,
    website,
    specialty,
    feeDisplay,
    licenseNumber,
    country,
    state,
    city,
    JSON.stringify(services),
    logoR2Key,
    consentVersion,
    consentNotice
  ).run();

  const newId = insertRes.meta.last_row_id;
  await env.KV.delete(verifiedKey).catch(() => {});
  await env.KV.put(rlKey, String(attempts + 1), { expirationTtl: 3600 }).catch(() => {});

  try {
    await env.DB.prepare(
      `INSERT INTO notifications (title, module, country, location, ref_code, target_link, detail, status)
       VALUES (?, 'Directory', ?, ?, ?, 'studios.html#sectionApprovals', ?, 'Unread')`
    ).bind(
      `New Studio Submission: ${name}`,
      country,
      [city, state, country].filter(Boolean).join(', '),
      `SUB-${newId}`,
      `${role} submitted via public Coming Soon form (Email OTP Verified · DPDP Consent ${consentVersion}).`
    ).run();
  } catch {
    // Non-blocking admin notification
  }

  await logAudit(env, email, 'PUBLIC_STUDIO_SUBMIT', 'provider', newId, {
    country,
    city,
    emailVerified: true,
    dpdpConsentVersion: consentVersion
  });

  try {
    await sendEmailViaResend(
      {
        to: email,
        subject: `Welcome to ArchSaga — Studio Submission Received (SUB-${newId})`,
        html: buildStudioWelcomeEmailHtml({
          name,
          role,
          city,
          country,
          referenceId: `SUB-${newId}`,
          consentVersion
        })
      },
      env
    );
  } catch {
    // Do not fail submission if transactional email fails
  }

  return jsonResponse({
    ok: true,
    referenceId: `SUB-${newId}`,
    status: 'Pending',
    country,
    dpdpConsentVersion: consentVersion
  }, 201);
}

async function handlePublicUploadLogo(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const rlKey = `ratelimit:logo:${ip}`;
  const currentCount = Number((await env.KV.get(rlKey)) || 0);
  if (currentCount >= 20) {
    return jsonResponse({ error: 'Logo upload rate limit exceeded. Please try again later.' }, 429);
  }

  const contentType = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const extMap = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp'
  };
  const ext = extMap[contentType];
  if (!ext) {
    return jsonResponse({ error: 'Only PNG, JPG, or WEBP studio logo images are allowed.' }, 400);
  }

  const data = await request.arrayBuffer();
  if (!data || data.byteLength === 0) {
    return jsonResponse({ error: 'Uploaded logo file is empty.' }, 400);
  }
  if (data.byteLength > 2 * 1024 * 1024) {
    return jsonResponse({ error: 'Studio logo maximum size is 2 MB.' }, 400);
  }

  const key = `providers/pending/logos/${Date.now()}-${generateRandomToken(6)}.${ext}`;
  const uploaded = await env.R2.put(key, data, { httpMetadata: { contentType } });
  await env.KV.put(rlKey, String(currentCount + 1), { expirationTtl: 3600 }).catch(() => {});

  return jsonResponse({ ok: true, key: uploaded.key, size: uploaded.size }, 201);
}

async function handlePublicLogo(url, env) {
  const id = Number(url.searchParams.get('id'));
  if (!id) {
    return jsonResponse({ error: 'Studio id is required.' }, 400);
  }
  const row = await env.DB.prepare(
    "SELECT logo_r2_key FROM providers WHERE id = ? AND status = 'Approved' LIMIT 1"
  ).bind(id).first();
  if (!row || !row.logo_r2_key || !String(row.logo_r2_key).startsWith('providers/')) {
    return jsonResponse({ error: 'Logo not found.' }, 404);
  }
  const object = await env.R2.get(String(row.logo_r2_key));
  if (!object) {
    return jsonResponse({ error: 'Logo file missing.' }, 404);
  }
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('cache-control', 'public, max-age=3600');
  return new Response(object.body, { headers });
}

async function handleHealth(env) {
  const checks = { d1: false, kv: false, r2: false };
  const details = {};

  try {
    const row = await env.DB.prepare('SELECT 1 AS ok').first();
    checks.d1 = Boolean(row && row.ok === 1);
  } catch (err) {
    details.d1Error = err.message;
  }

  try {
    await env.KV.put('health:last_ping', new Date().toISOString(), { expirationTtl: 120 });
    const val = await env.KV.get('health:last_ping');
    checks.kv = Boolean(val);
  } catch (err) {
    details.kvError = err.message;
  }

  try {
    await env.R2.list({ limit: 1 });
    checks.r2 = true;
  } catch (err) {
    details.r2Error = err.message;
  }

  const allOk = checks.d1 && checks.kv && checks.r2;
  return jsonResponse({
    ok: allOk,
    service: env.APP_NAME || 'ArchSaga',
    environment: env.ENVIRONMENT || 'local',
    bindings: checks,
    details,
    timestamp: new Date().toISOString()
  }, allOk ? 200 : 503);
}

async function handleBootstrap(env) {
  const [
    providerStats,
    builderCountRow,
    projectCountRow,
    leadStats,
    ticketStats,
    broadcastCountRow,
    unreadNotifRow,
    countryLicenses,
    kvActiveUsers
  ] = await Promise.all([
    env.DB.prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN role = 'Architect' THEN 1 ELSE 0 END) AS architects,
        SUM(CASE WHEN role = 'Interior' THEN 1 ELSE 0 END) AS interiors,
        SUM(CASE WHEN role = 'Supplier' THEN 1 ELSE 0 END) AS suppliers
      FROM providers`
    ).first(),
    env.DB.prepare('SELECT COUNT(*) AS count FROM builders').first(),
    env.DB.prepare('SELECT COUNT(*) AS count FROM builder_projects').first(),
    env.DB.prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'Awaiting Verify' THEN 1 ELSE 0 END) AS awaiting_verify
      FROM leads`
    ).first(),
    env.DB.prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status IN ('Open', 'Pending User') THEN 1 ELSE 0 END) AS open_count
      FROM support_tickets`
    ).first(),
    env.DB.prepare('SELECT COUNT(*) AS count FROM broadcasts').first(),
    env.DB.prepare("SELECT COUNT(*) AS count FROM notifications WHERE status = 'Unread'").first(),
    env.DB.prepare('SELECT * FROM country_licenses ORDER BY code ASC').all(),
    env.KV.get('metrics:active_users')
  ]);

  return jsonResponse({
    activeUsers: kvActiveUsers ? Number(kvActiveUsers) : 0,
    overview: {
      totalProviders: providerStats?.total || 0,
      approvedProviders: providerStats?.approved || 0,
      pendingProviders: providerStats?.pending || 0,
      architects: providerStats?.architects || 0,
      interiors: providerStats?.interiors || 0,
      suppliers: providerStats?.suppliers || 0,
      builders: builderCountRow?.count || 0,
      builderProjects: projectCountRow?.count || 0,
      totalLeads: leadStats?.total || 0,
      awaitingVerifyLeads: leadStats?.awaiting_verify || 0,
      totalTickets: ticketStats?.total || 0,
      openTickets: ticketStats?.open_count || 0,
      broadcastsSent: broadcastCountRow?.count || 0,
      unreadNotifications: unreadNotifRow?.count || 0
    },
    countryLicenses: countryLicenses?.results || []
  });
}

async function handleCountryLicenses(request, env) {
  if (request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM country_licenses ORDER BY country_name ASC').all();
    return jsonResponse({ items: results || [] });
  }

  if (request.method === 'PUT' || request.method === 'PATCH') {
    const body = await readJsonBody(request);
    if (!body || !body.code) {
      return jsonResponse({ error: 'Country code is required.' }, 400);
    }

    const code = String(body.code).toUpperCase().trim();
    const isReq = body.is_required ? 1 : 0;
    const title = body.license_title !== undefined ? String(body.license_title).trim() : null;

    if (title !== null && !title) {
      return jsonResponse({ error: 'License title cannot be empty.' }, 400);
    }

    const res = title !== null
      ? await env.DB.prepare(
          "UPDATE country_licenses SET license_title = ?, is_required = ?, updated_at = datetime('now') WHERE code = ?"
        ).bind(title, isReq, code).run()
      : await env.DB.prepare(
          "UPDATE country_licenses SET is_required = ?, updated_at = datetime('now') WHERE code = ?"
        ).bind(isReq, code).run();

    if ((res.meta?.changes || 0) === 0) {
      return jsonResponse({ error: 'Country license record not found.' }, 404);
    }
    const updated = await env.DB.prepare('SELECT * FROM country_licenses WHERE code = ?').bind(code).first();
    return jsonResponse({ item: updated });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleProviders(request, url, env) {
  if (request.method === 'GET') {
    const role = url.searchParams.get('role');
    const status = url.searchParams.get('status');
    const country = url.searchParams.get('country');
    const q = url.searchParams.get('q');

    const conditions = [];
    const params = [];

    if (role && role !== 'ALL') {
      conditions.push('role = ?');
      params.push(role);
    }
    if (status && status !== 'ALL') {
      conditions.push('status = ?');
      params.push(status);
    }
    if (country && country !== 'ALL') {
      conditions.push('country = ?');
      params.push(country);
    }
    if (q) {
      conditions.push('(name LIKE ? OR city LIKE ? OR license_number LIKE ? OR specialty LIKE ?)');
      const like = `%${q.trim()}%`;
      params.push(like, like, like, like);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM providers ${whereClause} ORDER BY id DESC`;
    const { results } = await env.DB.prepare(sql).bind(...params).all();
    return jsonResponse({ items: results || [] });
  }

  if (request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body || !body.name || !body.country || !body.city) {
      return jsonResponse({ error: 'name, country, and city are required.' }, 400);
    }
    const validRoles = ['Architect', 'Interior', 'Supplier'];
    const role = validRoles.includes(body.role) ? body.role : 'Architect';
    const validStatuses = ['Pending', 'Approved', 'Declined', 'Suspended'];
    const status = validStatuses.includes(body.status) ? body.status : 'Pending';

    const logoR2Key = String(body.logo_r2_key || '').startsWith('providers/')
      ? String(body.logo_r2_key).trim()
      : '';

    const result = await env.DB.prepare(
      `INSERT INTO providers (role, name, owner_name, email, phone, website, specialty, fee_display, license_number, country, state, city, status, rating, projects_count, services_json, logo_r2_key)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      role,
      String(body.name).trim(),
      String(body.owner_name || '').trim(),
      String(body.email || '').trim(),
      String(body.phone || '').trim(),
      String(body.website || '').trim(),
      String(body.specialty || '').trim(),
      String(body.fee_display || '').trim(),
      String(body.license_number || '').trim(),
      String(body.country).trim(),
      String(body.state || '').trim(),
      String(body.city).trim(),
      status,
      Number(body.rating || 0),
      Number(body.projects_count || 0),
      JSON.stringify(Array.isArray(body.services) ? body.services : []),
      logoR2Key
    ).run();

    const created = await env.DB.prepare('SELECT * FROM providers WHERE id = ?').bind(result.meta.last_row_id).first();
    await env.KV.delete(GLOBE_CACHE_KEY).catch(() => {});
    await env.KV.delete(CITIES_CACHE_KEY).catch(() => {});
    await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});
    return jsonResponse({ item: created }, 201);
  }

  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    if (!body || !body.id) {
      return jsonResponse({ error: 'Provider id is required.' }, 400);
    }
    const validStatuses = ['Pending', 'Approved', 'Declined', 'Suspended'];
    const fields = [];
    const params = [];

    if (body.status && validStatuses.includes(body.status)) {
      fields.push('status = ?');
      params.push(body.status);
    }
    if (body.role && ['Architect', 'Interior', 'Supplier'].includes(body.role)) {
      fields.push('role = ?');
      params.push(body.role);
    }
    if (body.decline_reason !== undefined) {
      fields.push('decline_reason = ?');
      params.push(String(body.decline_reason).trim());
    }
    if (body.name) {
      fields.push('name = ?');
      params.push(String(body.name).trim());
    }
    if (body.owner_name !== undefined) {
      fields.push('owner_name = ?');
      params.push(String(body.owner_name).trim());
    }
    if (body.specialty !== undefined) {
      fields.push('specialty = ?');
      params.push(String(body.specialty).trim());
    }
    if (body.fee_display !== undefined) {
      fields.push('fee_display = ?');
      params.push(String(body.fee_display).trim());
    }
    if (body.license_number !== undefined) {
      fields.push('license_number = ?');
      params.push(String(body.license_number).trim());
    }
    if (body.country) {
      fields.push('country = ?');
      params.push(String(body.country).trim());
    }
    if (body.state !== undefined) {
      fields.push('state = ?');
      params.push(String(body.state).trim());
    }
    if (body.city) {
      fields.push('city = ?');
      params.push(String(body.city).trim());
    }
    if (body.website !== undefined) {
      fields.push('website = ?');
      params.push(String(body.website).trim());
    }
    if (body.brief !== undefined) {
      fields.push('brief = ?');
      params.push(String(body.brief || '').trim().slice(0, 450));
    }
    if (body.logo_r2_key !== undefined) {
      const nextLogoKey = String(body.logo_r2_key || '').trim();
      if (!nextLogoKey || nextLogoKey.startsWith('providers/')) {
        fields.push('logo_r2_key = ?');
        params.push(nextLogoKey);
      }
    }
    if (!fields.length) {
      return jsonResponse({ error: 'No valid update fields supplied.' }, 400);
    }

    fields.push("updated_at = datetime('now')");
    params.push(Number(body.id));

    await env.DB.prepare(`UPDATE providers SET ${fields.join(', ')} WHERE id = ?`).bind(...params).run();
    await env.KV.delete(GLOBE_CACHE_KEY).catch(() => {});
    await env.KV.delete(CITIES_CACHE_KEY).catch(() => {});
    await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});
    const updated = await env.DB.prepare('SELECT * FROM providers WHERE id = ?').bind(Number(body.id)).first();
    return updated ? jsonResponse({ item: updated }) : jsonResponse({ error: 'Provider not found.' }, 404);
  }

  if (request.method === 'DELETE') {
    const id = Number(url.searchParams.get('id'));
    if (!id) return jsonResponse({ error: 'Provider id is required.' }, 400);
    await env.DB.prepare('DELETE FROM providers WHERE id = ?').bind(id).run();
    await env.KV.delete(GLOBE_CACHE_KEY).catch(() => {});
    await env.KV.delete(CITIES_CACHE_KEY).catch(() => {});
    await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});
    return jsonResponse({ deleted: id });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



function sanitizeBuilderLogoKey(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  return s.startsWith('builders/logos/') && !s.includes('..') ? s : '';
}

function normalizeBuilderStatus(raw) {
  const s = String(raw || '').trim();
  if (s === 'Pending' || s === 'Reviewing') return 'Pending';
  if (s === 'Inactive') return 'Inactive';
  return 'Active';
}

function normalizeProjectStatus(raw) {
  const s = String(raw || '').trim();
  if (s === 'Upcoming' || s === 'Pending') return 'Upcoming';
  if (s === 'Completed') return 'Completed';
  return 'Active';
}

async function handleBuilders(request, url, env) {
  if (url.pathname === '/api/projects') {
    if (request.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT * FROM builder_projects ORDER BY id DESC').all();
      return jsonResponse({ items: results || [] });
    }
    if (request.method === 'POST') {
      const body = await readJsonBody(request);
      if (!body || !body.name || (!body.builder_name && !body.builder_id) || !body.country || !body.city) {
        return jsonResponse({ error: 'name, builder, country, and city are required.' }, 400);
      }
      let resolvedBuilderId = body.builder_id ? Number(body.builder_id) : null;
      let resolvedBuilderName = String(body.builder_name || '').trim();
      if (resolvedBuilderId) {
        const bRow = await env.DB.prepare('SELECT id, name FROM builders WHERE id = ?').bind(resolvedBuilderId).first();
        if (bRow) resolvedBuilderName = bRow.name;
      } else if (resolvedBuilderName) {
        const bRow = await env.DB.prepare('SELECT id, name FROM builders WHERE lower(name) = lower(?) LIMIT 1').bind(resolvedBuilderName).first();
        if (bRow) {
          resolvedBuilderId = bRow.id;
          resolvedBuilderName = bRow.name;
        }
      }
      const country = normalizeGlobeCountryName(body.country);
      const res = await env.DB.prepare(
        `INSERT INTO builder_projects (builder_id, builder_name, name, project_type, country, state, city, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        resolvedBuilderId,
        resolvedBuilderName,
        String(body.name).trim(),
        String(body.project_type || 'Residential').trim(),
        country,
        String(body.state || '').trim(),
        String(body.city).trim(),
        normalizeProjectStatus(body.status)
      ).run();
      const created = await env.DB.prepare('SELECT * FROM builder_projects WHERE id = ?').bind(res.meta.last_row_id).first();
      return jsonResponse({ item: created }, 201);
    }
    if (request.method === 'PATCH') {
      const body = await readJsonBody(request);
      if (!body || !body.id) {
        return jsonResponse({ error: 'Project id is required.' }, 400);
      }
      const fields = [];
      const params = [];
      if (body.name !== undefined) {
        fields.push('name = ?');
        params.push(String(body.name).trim());
      }
      if (body.builder_id !== undefined || body.builder_name !== undefined) {
        let bId = body.builder_id ? Number(body.builder_id) : null;
        let bName = String(body.builder_name || '').trim();
        if (bId) {
          const bRow = await env.DB.prepare('SELECT id, name FROM builders WHERE id = ?').bind(bId).first();
          if (bRow) bName = bRow.name;
        } else if (bName) {
          const bRow = await env.DB.prepare('SELECT id, name FROM builders WHERE lower(name) = lower(?) LIMIT 1').bind(bName).first();
          if (bRow) {
            bId = bRow.id;
            bName = bRow.name;
          }
        }
        fields.push('builder_id = ?');
        params.push(bId);
        fields.push('builder_name = ?');
        params.push(bName);
      }
      if (body.project_type !== undefined) {
        fields.push('project_type = ?');
        params.push(String(body.project_type || 'Residential').trim());
      }
      if (body.country !== undefined) {
        fields.push('country = ?');
        params.push(normalizeGlobeCountryName(body.country));
      }
      if (body.state !== undefined) {
        fields.push('state = ?');
        params.push(String(body.state || '').trim());
      }
      if (body.city !== undefined) {
        fields.push('city = ?');
        params.push(String(body.city).trim());
      }
      if (body.status !== undefined) {
        fields.push('status = ?');
        params.push(normalizeProjectStatus(body.status));
      }
      if (!fields.length) {
        return jsonResponse({ error: 'No fields provided to update.' }, 400);
      }
      params.push(Number(body.id));
      await env.DB.prepare(`UPDATE builder_projects SET ${fields.join(', ')} WHERE id = ?`).bind(...params).run();
      const updated = await env.DB.prepare('SELECT * FROM builder_projects WHERE id = ?').bind(Number(body.id)).first();
      return updated ? jsonResponse({ item: updated }) : jsonResponse({ error: 'Project not found.' }, 404);
    }
    if (request.method === 'DELETE') {
      const body = await readJsonBody(request);
      const id = Number(url.searchParams.get('id') || body?.id);
      if (!id) return jsonResponse({ error: 'Project id is required.' }, 400);
      await env.DB.prepare('DELETE FROM builder_projects WHERE id = ?').bind(id).run();
      return jsonResponse({ deleted: id });
    }
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  if (request.method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT b.*,
        COALESCE((SELECT COUNT(*) FROM builder_projects p WHERE p.builder_id = b.id OR lower(p.builder_name) = lower(b.name)), 0) AS projects_count
       FROM builders b
       ORDER BY b.id DESC`
    ).all();
    return jsonResponse({ items: results || [] });
  }
  if (request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body || !body.name || !body.country || !body.city) {
      return jsonResponse({ error: 'name, country, and city are required.' }, 400);
    }
    const website = String(body.website || '').trim();
    if (website && !/^https?:\/\//i.test(website)) {
      return jsonResponse({ error: 'Website URL must start with http:// or https://.' }, 400);
    }
    const country = normalizeGlobeCountryName(body.country);
    const logoR2Key = sanitizeBuilderLogoKey(body.logo_r2_key);
    const res = await env.DB.prepare(
      `INSERT INTO builders (name, country, state, city, rera_id, status, website, logo_r2_key)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      String(body.name).trim(),
      country,
      String(body.state || '').trim(),
      String(body.city).trim(),
      String(body.rera_id || '').trim(),
      normalizeBuilderStatus(body.status),
      website,
      logoR2Key
    ).run();
    const created = await env.DB.prepare(
      `SELECT b.*, 0 AS projects_count FROM builders b WHERE b.id = ?`
    ).bind(res.meta.last_row_id).first();
    return jsonResponse({ item: created }, 201);
  }
  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    if (!body || !body.id) {
      return jsonResponse({ error: 'Builder id is required.' }, 400);
    }
    const fields = [];
    const params = [];
    if (body.name !== undefined) {
      fields.push('name = ?');
      params.push(String(body.name).trim());
    }
    if (body.country !== undefined) {
      fields.push('country = ?');
      params.push(normalizeGlobeCountryName(body.country));
    }
    if (body.state !== undefined) {
      fields.push('state = ?');
      params.push(String(body.state || '').trim());
    }
    if (body.city !== undefined) {
      fields.push('city = ?');
      params.push(String(body.city).trim());
    }
    if (body.rera_id !== undefined) {
      fields.push('rera_id = ?');
      params.push(String(body.rera_id || '').trim());
    }
    if (body.website !== undefined) {
      const website = String(body.website || '').trim();
      if (website && !/^https?:\/\//i.test(website)) {
        return jsonResponse({ error: 'Website URL must start with http:// or https://.' }, 400);
      }
      fields.push('website = ?');
      params.push(website);
    }
    if (body.status !== undefined) {
      fields.push('status = ?');
      params.push(normalizeBuilderStatus(body.status));
    }
    if (body.logo_r2_key !== undefined) {
      fields.push('logo_r2_key = ?');
      params.push(sanitizeBuilderLogoKey(body.logo_r2_key));
    }
    if (!fields.length) {
      return jsonResponse({ error: 'No fields provided to update.' }, 400);
    }
    params.push(Number(body.id));
    await env.DB.prepare(`UPDATE builders SET ${fields.join(', ')} WHERE id = ?`).bind(...params).run();
    if (body.name) {
      await env.DB.prepare('UPDATE builder_projects SET builder_name = ? WHERE builder_id = ?')
        .bind(String(body.name).trim(), Number(body.id)).run();
    }
    const updated = await env.DB.prepare(
      `SELECT b.*,
        COALESCE((SELECT COUNT(*) FROM builder_projects p WHERE p.builder_id = b.id OR lower(p.builder_name) = lower(b.name)), 0) AS projects_count
       FROM builders b WHERE b.id = ?`
    ).bind(Number(body.id)).first();
    return updated ? jsonResponse({ item: updated }) : jsonResponse({ error: 'Builder not found.' }, 404);
  }
  if (request.method === 'DELETE') {
    const body = await readJsonBody(request);
    const id = Number(url.searchParams.get('id') || body?.id);
    if (!id) return jsonResponse({ error: 'Builder id is required.' }, 400);
    await env.DB.prepare('DELETE FROM builders WHERE id = ?').bind(id).run();
    return jsonResponse({ deleted: id });
  }
  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleLeads(request, env) {
  if (request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM leads ORDER BY id DESC').all();
    return jsonResponse({ items: results || [] });
  }

  if (request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body || !body.client_name || !body.service_title || !body.country || !body.city) {
      return jsonResponse({ error: 'client_name, service_title, country, and city are required.' }, 400);
    }
    const flow = body.flow_type === 'Direct' ? 'Direct' : 'Multi-Provider';
    const initialStatus = flow === 'Direct' ? 'Sent' : 'Awaiting Verify';
    const code = normalizeCode('#LD', body.lead_num);

    const res = await env.DB.prepare(
      `INSERT INTO leads (lead_code, flow_type, client_name, client_phone, client_email, otp_verified, category, service_title, country, state, city, area_sqft, budget_range, brief, selected_providers_json, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      code,
      flow,
      String(body.client_name).trim(),
      String(body.client_phone || '').trim(),
      String(body.client_email || '').trim(),
      body.otp_verified ? 1 : 0,
      String(body.category || 'Architect').trim(),
      String(body.service_title).trim(),
      String(body.country).trim(),
      String(body.state || '').trim(),
      String(body.city).trim(),
      String(body.area_sqft || '').trim(),
      String(body.budget_range || '').trim(),
      String(body.brief || '').trim(),
      JSON.stringify(Array.isArray(body.selected_providers) ? body.selected_providers : []),
      initialStatus
    ).run();

    const created = await env.DB.prepare('SELECT * FROM leads WHERE id = ?').bind(res.meta.last_row_id).first();
    return jsonResponse({ item: created }, 201);
  }

  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    if (!body || !body.id || !body.status) {
      return jsonResponse({ error: 'Lead id and status are required.' }, 400);
    }
    const validStatuses = ['Awaiting Verify', 'Verified & Sent', 'Sent', 'Viewed', 'Responded', 'Rejected'];
    if (!validStatuses.includes(body.status)) {
      return jsonResponse({ error: 'Invalid lead status.' }, 400);
    }
    const isDispatch = body.status === 'Verified & Sent' || body.status === 'Sent';
    await env.DB.prepare(
      isDispatch
        ? "UPDATE leads SET status = ?, dispatched_at = datetime('now') WHERE id = ?"
        : 'UPDATE leads SET status = ? WHERE id = ?'
    ).bind(body.status, Number(body.id)).run();

    const updated = await env.DB.prepare('SELECT * FROM leads WHERE id = ?').bind(Number(body.id)).first();
    return updated ? jsonResponse({ item: updated }) : jsonResponse({ error: 'Lead not found.' }, 404);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleSupport(request, env) {
  if (request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM support_tickets ORDER BY id DESC').all();
    return jsonResponse({ items: results || [] });
  }

  if (request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body || !body.subject || !body.requester_name || !body.description) {
      return jsonResponse({ error: 'subject, requester_name, and description are required.' }, 400);
    }
    const code = normalizeCode('#TK', body.ticket_num);
    const priority = ['Urgent', 'High', 'Normal'].includes(body.priority) ? body.priority : 'Normal';

    const res = await env.DB.prepare(
      `INSERT INTO support_tickets (ticket_code, subject, requester_name, requester_email, requester_phone, requester_role, category, priority, status, country, location, page_path, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?, ?, ?)`
    ).bind(
      code,
      String(body.subject).trim(),
      String(body.requester_name).trim(),
      String(body.requester_email || '').trim(),
      String(body.requester_phone || '').trim(),
      String(body.requester_role || 'Visitor').trim(),
      String(body.category || 'General').trim(),
      priority,
      String(body.country || '').trim(),
      String(body.location || '').trim(),
      String(body.page_path || '/').trim(),
      String(body.description).trim()
    ).run();

    const created = await env.DB.prepare('SELECT * FROM support_tickets WHERE id = ?').bind(res.meta.last_row_id).first();
    return jsonResponse({ item: created }, 201);
  }

  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    if (!body || !body.id) {
      return jsonResponse({ error: 'Ticket id is required.' }, 400);
    }
    const status = ['Open', 'Pending User', 'Resolved'].includes(body.status) ? body.status : 'Open';
    const note = body.resolution_note !== undefined ? String(body.resolution_note).trim() : '';
    const closedBy = status === 'Resolved' ? String(body.closed_by || 'Superadmin').trim() : '';

    await env.DB.prepare(
      "UPDATE support_tickets SET status = ?, resolution_note = ?, closed_by = ?, updated_at = datetime('now') WHERE id = ?"
    ).bind(status, note, closedBy, Number(body.id)).run();

    const updated = await env.DB.prepare('SELECT * FROM support_tickets WHERE id = ?').bind(Number(body.id)).first();
    return updated ? jsonResponse({ item: updated }) : jsonResponse({ error: 'Ticket not found.' }, 404);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleBroadcasts(request, env) {
  if (request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM broadcasts ORDER BY id DESC').all();
    return jsonResponse({ items: results || [] });
  }

  if (request.method === 'POST') {
    const body = await readJsonBody(request);
    if (!body || !body.title || !body.message || !body.target_label) {
      return jsonResponse({ error: 'title, message, and target_label are required.' }, 400);
    }
    const validScopes = ['Global', 'Country', 'State', 'City', 'Individual'];
    const scope = validScopes.includes(body.scope) ? body.scope : 'Global';

    const res = await env.DB.prepare(
      `INSERT INTO broadcasts (title, message, scope, audience, country, state, city, target_label, recipients_label, channels, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Delivered')`
    ).bind(
      String(body.title).trim(),
      String(body.message).trim(),
      scope,
      String(body.audience || 'All Studios').trim(),
      String(body.country || 'Global').trim(),
      String(body.state || '').trim(),
      String(body.city || '').trim(),
      String(body.target_label).trim(),
      String(body.recipients_label || 'All Matching').trim(),
      String(body.channels || 'Dashboard + Email').trim()
    ).run();

    const created = await env.DB.prepare('SELECT * FROM broadcasts WHERE id = ?').bind(res.meta.last_row_id).first();
    return jsonResponse({ item: created }, 201);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleNotifications(request, env) {
  if (request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM notifications ORDER BY id DESC').all();
    return jsonResponse({ items: results || [] });
  }

  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    if (body && body.markAllRead) {
      await env.DB.prepare("UPDATE notifications SET status = 'Read'").run();
      return jsonResponse({ ok: true });
    }
    if (!body || !body.id) {
      return jsonResponse({ error: 'Notification id or markAllRead is required.' }, 400);
    }
    const status = body.status === 'Unread' ? 'Unread' : 'Read';
    await env.DB.prepare('UPDATE notifications SET status = ? WHERE id = ?').bind(status, Number(body.id)).run();
    const updated = await env.DB.prepare('SELECT * FROM notifications WHERE id = ?').bind(Number(body.id)).first();
    return updated ? jsonResponse({ item: updated }) : jsonResponse({ error: 'Notification not found.' }, 404);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleMedia(request, url, env) {
  const keyParam = url.pathname.replace(/^\/api\/media\/?/, '');

  if (request.method === 'GET') {
    if (!keyParam) {
      const list = await env.R2.list({ limit: 50 });
      return jsonResponse({
        objects: (list.objects || []).map((obj) => ({
          key: obj.key,
          size: obj.size,
          uploaded: obj.uploaded
        }))
      });
    }
    const object = await env.R2.get(decodeURIComponent(keyParam));
    if (!object) {
      return jsonResponse({ error: 'Object not found in R2.' }, 404);
    }
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    return new Response(object.body, { headers });
  }

  if (request.method === 'POST' || request.method === 'PUT') {
    const key = keyParam ? decodeURIComponent(keyParam) : url.searchParams.get('key');
    if (!key) {
      return jsonResponse({ error: 'R2 object key is required (?key=path/file.ext).' }, 400);
    }
    const contentType = request.headers.get('content-type') || 'application/octet-stream';
    const data = await request.arrayBuffer();
    const uploaded = await env.R2.put(key, data, {
      httpMetadata: { contentType }
    });
    return jsonResponse({
      key: uploaded.key,
      size: uploaded.size,
      etag: uploaded.etag
    }, 201);
  }

  if (request.method === 'DELETE') {
    if (!keyParam) {
      return jsonResponse({ error: 'R2 object key is required.' }, 400);
    }
    await env.R2.delete(decodeURIComponent(keyParam));
    return jsonResponse({ deleted: decodeURIComponent(keyParam) });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



const ALL_SETTING_KEYS = [
  'general_config',
  'seo_config',
  'analytics_config',
  'og_config',
  'email_config',
  'smtp_config',
  'payment_config',
  'turnstile_config',
  'security_policy',
  'theme_config',
  'ai_config',
  'maintenance_config',
  'backup_config',
  'social_config',
  'sla_policy',
  'notification_prefs',
  'builder_linking_rules',
  'media_pricing_rules'
];

async function handleProfile(request, url, env, auth) {
  const adminId = Number(auth.session?.adminId);
  if (!adminId) {
    return jsonResponse({ error: 'Invalid session identity.' }, 401);
  }

  const profileSettingKey = `profile_admin_${adminId}`;

  if (url.pathname === '/api/profile/export-audit' && request.method === 'GET') {
    const logs = await env.DB.prepare(
      'SELECT id, actor, action, target_type, target_id, meta_json, created_at FROM audit_logs ORDER BY id DESC LIMIT 200'
    ).all();
    return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), items: logs?.results || [] }, null, 2), {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'content-disposition': 'attachment; filename="archsaga-audit-logs.json"',
        'cache-control': 'no-store'
      }
    });
  }

  if (request.method === 'GET') {
    const [admin, ext, studiosCnt, projectsCnt, leadsCnt, auditRes] = await Promise.all([
      env.DB.prepare(
        'SELECT id, name, email, role, status, totp_enabled, totp_secret, last_login, created_at FROM admin_users WHERE id = ? LIMIT 1'
      ).bind(adminId).first(),
      getPlatformSetting(env, profileSettingKey, {}),
      env.DB.prepare('SELECT COUNT(*) AS cnt FROM providers').first(),
      env.DB.prepare('SELECT COUNT(*) AS cnt FROM builder_projects').first(),
      env.DB.prepare('SELECT COUNT(*) AS cnt FROM leads').first(),
      env.DB.prepare(
        'SELECT id, actor, action, target_type, target_id, meta_json, created_at FROM audit_logs ORDER BY id DESC LIMIT 12'
      ).all()
    ]);

    if (!admin) {
      return jsonResponse({ error: 'Admin user record not found.' }, 404);
    }

    const nameParts = String(admin.name || '').trim().split(/\s+/);
    const defaultFirst = nameParts[0] || '';
    const defaultLast = nameParts.slice(1).join(' ') || '';

    return jsonResponse({
      profile: {
        id: admin.id,
        name: admin.name || '',
        firstName: ext?.firstName !== undefined ? ext.firstName : defaultFirst,
        lastName: ext?.lastName !== undefined ? ext.lastName : defaultLast,
        email: admin.email || '',
        role: admin.role || 'Admin',
        status: admin.status || 'Active',
        phone: ext?.phone || '',
        department: ext?.department || 'Platform Operations',
        designation: ext?.designation || 'Platform Architect',
        location: ext?.location || 'Ahmedabad, India',
        bio: ext?.bio || '',
        avatarUrl: ext?.avatarR2Key ? `/api/media/${encodeURIComponent(ext.avatarR2Key)}` : '',
        totpEnabled: Number(admin.totp_enabled) === 1,
        hasTotpSecret: Boolean(admin.totp_secret),
        lastLogin: admin.last_login || '',
        securityPrefs: {
          emailOtp: ext?.securityPrefs?.emailOtp !== false,
          loginAlerts: ext?.securityPrefs?.loginAlerts !== false
        },
        notifPrefs: {
          studioAlerts: ext?.notifPrefs?.studioAlerts !== false,
          multiLeadAlerts: ext?.notifPrefs?.multiLeadAlerts !== false,
          supportAlerts: ext?.notifPrefs?.supportAlerts !== false,
          weeklyDigest: ext?.notifPrefs?.weeklyDigest !== false
        }
      },
      stats: {
        studiosCount: Number(studiosCnt?.cnt || 0),
        projectsCount: Number(projectsCnt?.cnt || 0),
        leadsCount: Number(leadsCnt?.cnt || 0)
      },
      auditLogs: auditRes?.results || []
    });
  }

  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid profile update payload.' }, 400);
    }

    const action = String(body.action || 'personal');
    const existingExt = await getPlatformSetting(env, profileSettingKey, {});
    const admin = await env.DB.prepare(
      'SELECT id, name, email, role, status, totp_enabled, totp_secret FROM admin_users WHERE id = ? LIMIT 1'
    ).bind(adminId).first();
    if (!admin) {
      return jsonResponse({ error: 'Admin user record not found.' }, 404);
    }

    if (action === 'personal') {
      const firstName = String(body.firstName || '').trim();
      const lastName = String(body.lastName || '').trim();
      const email = String(body.email || admin.email).trim().toLowerCase();
      const fullName = [firstName, lastName].filter(Boolean).join(' ').trim() || String(admin.name || 'Super Admin');

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse({ error: 'Please enter a valid Email Address.' }, 400);
      }

      if (email !== String(admin.email || '').toLowerCase()) {
        const dup = await env.DB.prepare(
          'SELECT id FROM admin_users WHERE lower(email) = ? AND id != ? LIMIT 1'
        ).bind(email, adminId).first();
        if (dup) {
          return jsonResponse({ error: 'Another admin account already uses this email.' }, 409);
        }
      }

      await env.DB.prepare('UPDATE admin_users SET name = ?, email = ? WHERE id = ?')
        .bind(fullName, email, adminId)
        .run();

      const nextExt = {
        ...existingExt,
        firstName: firstName || fullName,
        lastName,
        phone: String(body.phone || '').trim(),
        department: String(body.department || '').trim(),
        designation: String(body.designation || '').trim(),
        location: String(body.location || '').trim(),
        bio: String(body.bio || '').trim()
      };
      await savePlatformSetting(env, profileSettingKey, nextExt);

      const updatedSession = { ...auth.session, name: fullName, email };
      await env.KV.put(`auth:session:${auth.token}`, JSON.stringify(updatedSession), { expirationTtl: 12 * 60 * 60 });
      await logAudit(env, email, 'UPDATE_ADMIN_PROFILE', 'admin_user', adminId, { name: fullName });

      return jsonResponse({
        ok: true,
        user: {
          name: fullName,
          email,
          role: updatedSession.role,
          totpEnabled: Boolean(updatedSession.totpEnabled),
          avatarUrl: nextExt.avatarR2Key ? `/api/media/${encodeURIComponent(nextExt.avatarR2Key)}` : ''
        }
      });
    }

    if (action === 'avatar') {
      const avatarR2Key = String(body.avatar_r2_key || '').trim();
      if (!avatarR2Key || !avatarR2Key.startsWith(`avatars/admin-${adminId}-`)) {
        return jsonResponse({ error: 'Valid avatar R2 key is required.' }, 400);
      }
      const nextExt = { ...existingExt, avatarR2Key };
      await savePlatformSetting(env, profileSettingKey, nextExt);
      const avatarUrl = `/api/media/${encodeURIComponent(avatarR2Key)}`;
      const updatedSession = { ...auth.session, avatarUrl };
      await env.KV.put(`auth:session:${auth.token}`, JSON.stringify(updatedSession), { expirationTtl: 12 * 60 * 60 });
      await logAudit(env, auth.session.email, 'UPDATE_ADMIN_AVATAR', 'admin_user', adminId);
      return jsonResponse({ ok: true, avatarUrl });
    }

    if (action === 'security') {
      const wantTotp = Boolean(body.totpEnabled);
      if (wantTotp && !admin.totp_secret) {
        return jsonResponse({
          error: 'Please configure your Authenticator QR secret in Settings → Security before turning 2FA ON.'
        }, 400);
      }
      await env.DB.prepare('UPDATE admin_users SET totp_enabled = ? WHERE id = ?')
        .bind(wantTotp ? 1 : 0, adminId)
        .run();

      const nextExt = {
        ...existingExt,
        securityPrefs: {
          emailOtp: body.emailOtp !== false,
          loginAlerts: body.loginAlerts !== false
        }
      };
      await savePlatformSetting(env, profileSettingKey, nextExt);

      const updatedSession = { ...auth.session, totpEnabled: wantTotp };
      await env.KV.put(`auth:session:${auth.token}`, JSON.stringify(updatedSession), { expirationTtl: 12 * 60 * 60 });
      await logAudit(env, auth.session.email, 'UPDATE_ADMIN_SECURITY', 'admin_user', adminId, { totpEnabled: wantTotp });
      return jsonResponse({ ok: true, totpEnabled: wantTotp });
    }

    if (action === 'notifications') {
      const notifPrefs = {
        studioAlerts: body.studioAlerts !== false,
        multiLeadAlerts: body.multiLeadAlerts !== false,
        supportAlerts: body.supportAlerts !== false,
        weeklyDigest: body.weeklyDigest !== false
      };
      const nextExt = { ...existingExt, notifPrefs };
      await savePlatformSetting(env, profileSettingKey, nextExt);
      await savePlatformSetting(env, 'notification_prefs', {
        studioApprovalAlerts: notifPrefs.studioAlerts,
        unclaimedLeadEscalations: notifPrefs.multiLeadAlerts
      });
      await logAudit(env, auth.session.email, 'UPDATE_ADMIN_NOTIF_PREFS', 'admin_user', adminId);
      return jsonResponse({ ok: true, notifPrefs });
    }

    if (action === 'deactivate') {
      const activeCount = await env.DB.prepare("SELECT COUNT(*) AS cnt FROM admin_users WHERE status = 'Active'").first();
      if (Number(activeCount?.cnt || 0) <= 1) {
        return jsonResponse({ error: 'Cannot deactivate the only active Superadmin account.' }, 400);
      }
      await env.DB.prepare("UPDATE admin_users SET status = 'Inactive' WHERE id = ?").bind(adminId).run();
      await env.KV.delete(`auth:session:${auth.token}`);
      await logAudit(env, auth.session.email, 'DEACTIVATE_ADMIN_SELF', 'admin_user', adminId);
      return jsonResponse({ ok: true, loggedOut: true });
    }

    return jsonResponse({ error: 'Unknown profile action.' }, 400);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleTeamUsers(request, url, env, auth) {
  if (request.method === 'GET') {
    const { results } = await env.DB.prepare(
      'SELECT id, name, email, role, status, totp_enabled, last_login, created_at FROM admin_users ORDER BY id ASC'
    ).all();
    return jsonResponse({ items: results || [], currentAdminId: auth.session.adminId });
  }

  if (request.method === 'POST') {
    const body = await readJsonBody(request);
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const roleMap = { admin: 'Admin', manager: 'Manager', editor: 'Editor', viewer: 'Editor' };
    const role = roleMap[String(body?.role || 'manager').toLowerCase()] || 'Manager';

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: 'Valid name and email address are required.' }, 400);
    }

    const existing = await env.DB.prepare('SELECT id FROM admin_users WHERE lower(email) = ?').bind(email).first();
    if (existing) {
      return jsonResponse({ error: 'An admin account with this email already exists.' }, 409);
    }

    const res = await env.DB.prepare(
      "INSERT INTO admin_users (name, email, role, status, totp_enabled, totp_secret) VALUES (?, ?, ?, 'Active', 0, '')"
    ).bind(name, email, role).run();

    await logAudit(env, auth.session.email, 'CREATE_TEAM_USER', 'admin_user', res.meta.last_row_id, { email, role });
    const created = await env.DB.prepare(
      'SELECT id, name, email, role, status, totp_enabled, last_login, created_at FROM admin_users WHERE id = ?'
    ).bind(res.meta.last_row_id).first();
    return jsonResponse({ item: created }, 201);
  }

  if (request.method === 'PATCH') {
    const body = await readJsonBody(request);
    const id = Number(body?.id);
    if (!id) return jsonResponse({ error: 'Admin user id is required.' }, 400);
    const status = body?.status === 'Inactive' ? 'Inactive' : 'Active';
    await env.DB.prepare('UPDATE admin_users SET status = ? WHERE id = ?').bind(status, id).run();
    await logAudit(env, auth.session.email, 'UPDATE_TEAM_USER', 'admin_user', id, { status });
    const updated = await env.DB.prepare(
      'SELECT id, name, email, role, status, totp_enabled, last_login, created_at FROM admin_users WHERE id = ?'
    ).bind(id).first();
    return updated ? jsonResponse({ item: updated }) : jsonResponse({ error: 'User not found.' }, 404);
  }

  if (request.method === 'DELETE') {
    const id = Number(url.searchParams.get('id'));
    if (!id) return jsonResponse({ error: 'Admin user id is required.' }, 400);
    if (id === Number(auth.session.adminId)) {
      return jsonResponse({ error: 'Cannot delete your currently signed-in account.' }, 400);
    }
    await env.DB.prepare('DELETE FROM admin_users WHERE id = ?').bind(id).run();
    await logAudit(env, auth.session.email, 'DELETE_TEAM_USER', 'admin_user', id);
    return jsonResponse({ deleted: id });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleSettings(request, url, env, auth) {
  if (url.pathname === '/api/settings/test-email' && request.method === 'POST') {
    const body = await readJsonBody(request);
    const to = String(body?.to || auth.session?.email || '').trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return jsonResponse({ error: 'Valid recipient email address is required.' }, 400);
    }
    const res = await sendEmailViaResend(
      {
        to,
        subject: 'ArchSaga Resend Connection Test',
        html: '<p>Your <strong>Resend Email API</strong> integration on ArchSaga Cloudflare Workers is connected and working.</p>'
      },
      env
    );
    if (!res.sentViaResend) {
      return jsonResponse({ error: 'RESEND_API_KEY secret is not set on this environment.' }, 400);
    }
    await logAudit(env, auth.session.email, 'TEST_RESEND_EMAIL', 'settings', to);
    return jsonResponse({ ok: true, id: res.id, to });
  }

  if (url.pathname === '/api/settings/db-stats' && request.method === 'GET') {
    const tables = [
      'providers',
      'builders',
      'builder_projects',
      'leads',
      'support_tickets',
      'broadcasts',
      'notifications',
      'admin_users',
      'country_licenses',
      'platform_settings',
      'audit_logs'
    ];
    const counts = await Promise.all(
      tables.map(async (tbl) => {
        const row = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM ${tbl}`).first();
        return { table: tbl, records: Number(row?.cnt || 0) };
      })
    );
    return jsonResponse({ tables: counts, checkedAt: new Date().toISOString() });
  }

  if (url.pathname === '/api/settings/cache/clear' && request.method === 'POST') {
    await env.KV.delete(GLOBE_CACHE_KEY).catch(() => {});
    await env.KV.delete(CITIES_CACHE_KEY).catch(() => {});
    await env.KV.delete(PROVIDERS_CACHE_KEY).catch(() => {});
    await logAudit(env, auth.session.email, 'CLEAR_KV_CACHE', 'kv', GLOBE_CACHE_KEY + ',' + CITIES_CACHE_KEY + ',' + PROVIDERS_CACHE_KEY);
    return jsonResponse({ ok: true, cleared: [GLOBE_CACHE_KEY, CITIES_CACHE_KEY, PROVIDERS_CACHE_KEY] });
  }

  if (url.pathname === '/api/settings/export' && request.method === 'GET') {
    const format = (url.searchParams.get('format') || 'json').toLowerCase();
    const [settingsRows, providerRows] = await Promise.all([
      env.DB.prepare('SELECT setting_key, value_json, updated_at FROM platform_settings ORDER BY setting_key ASC').all(),
      env.DB.prepare('SELECT id, role, name, owner_name, email, website, specialty, fee_display, license_number, country, state, city, status, created_at FROM providers ORDER BY id ASC').all()
    ]);

    if (format === 'csv') {
      const cols = ['id', 'role', 'name', 'owner_name', 'email', 'website', 'specialty', 'fee_display', 'license_number', 'country', 'state', 'city', 'status', 'created_at'];
      const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
      const lines = [cols.join(',')].concat(
        (providerRows.results || []).map((r) => cols.map((c) => escCsv(r[c])).join(','))
      );
      return new Response(lines.join('\r\n'), {
        status: 200,
        headers: {
          'content-type': 'text/csv; charset=utf-8',
          'content-disposition': 'attachment; filename="archsaga-providers-export.csv"',
          'cache-control': 'no-store'
        }
      });
    }

    const exportedSettings = {};
    for (const row of settingsRows.results || []) {
      try { exportedSettings[row.setting_key] = JSON.parse(row.value_json); } catch {}
    }
    return new Response(
      JSON.stringify({
        exportedAt: new Date().toISOString(),
        settings: exportedSettings,
        providersCount: (providerRows.results || []).length
      }, null, 2),
      {
        status: 200,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'content-disposition': 'attachment; filename="archsaga-settings-backup.json"',
          'cache-control': 'no-store'
        }
      }
    );
  }

  if (request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT setting_key, value_json FROM platform_settings').all();
    const settingsMap = {};
    for (const row of results || []) {
      try {
        settingsMap[row.setting_key] = JSON.parse(row.value_json);
      } catch {}
    }

    settingsMap.email_config = {
      enabled: true,
      fromEmail: 'noreply@archsaga.com',
      fromName: 'ArchSaga',
      replyTo: 'support@archsaga.com',
      template: 'default',
      ...(settingsMap.email_config || {})
    };
    const tsRaw = settingsMap.turnstile_config || {};
    settingsMap.turnstile_config = {
      enabled: tsRaw.enabled !== false,
      theme: tsRaw.theme || 'light',
      targets: Array.isArray(tsRaw.targets) ? tsRaw.targets : ['admin_login', 'contact_form']
    };

    return jsonResponse({
      settings: settingsMap,
      secrets: {
        resendConfigured: Boolean(env.RESEND_API_KEY && env.RESEND_API_KEY !== 're_local_placeholder'),
        turnstileSecretConfigured: Boolean(env.TURNSTILE_SECRET),
        turnstileSitekeyConfigured: Boolean(env.TURNSTILE_SITEKEY),
        razorpayConfigured: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET),
        openaiConfigured: Boolean(env.OPENAI_API_KEY),
        geminiConfigured: Boolean(env.GEMINI_API_KEY),
        anthropicConfigured: Boolean(env.ANTHROPIC_API_KEY)
      }
    });
  }

  if (request.method === 'PUT' || request.method === 'PATCH') {
    const body = await readJsonBody(request);
    const key = String(body?.key || '').trim();
    if (!ALL_SETTING_KEYS.includes(key) || !body?.value || typeof body.value !== 'object') {
      return jsonResponse({ error: 'Valid setting key and object value are required.' }, 400);
    }

    const sanitizedValue = { ...body.value };
    ['secret', 'secretKey', 'sitekey', 'siteKey', 'apiKey', 'password', 'webhookSecret'].forEach((f) => {
      delete sanitizedValue[f];
    });
    if (key === 'turnstile_config') {
      sanitizedValue.enabled = Boolean(sanitizedValue.enabled);
    }
    if (key === 'email_config') {
      sanitizedValue.enabled = sanitizedValue.enabled !== false;
    }
    if (key === 'theme_config') {
      const normalized = normalizeThemeConfig(sanitizedValue);
      Object.keys(sanitizedValue).forEach((k) => delete sanitizedValue[k]);
      Object.assign(sanitizedValue, normalized);
    }

    await savePlatformSetting(env, key, sanitizedValue);

    if (key === 'theme_config') {
      try {
        await env.KV.put('public:theme_config', JSON.stringify(sanitizedValue), { expirationTtl: 3600 });
      } catch {}
    }

    await logAudit(env, auth.session.email, 'UPDATE_SETTING', 'platform_settings', key);
    return jsonResponse({ ok: true, key, value: sanitizedValue });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



async function handleKvState(request, url, env) {
  const key = url.searchParams.get('key');
  if (request.method === 'GET') {
    if (!key) {
      const list = await env.KV.list({ limit: 50 });
      return jsonResponse({ keys: list.keys || [] });
    }
    const val = await env.KV.get(key);
    return jsonResponse({ key, value: val });
  }

  if (request.method === 'POST' || request.method === 'PUT') {
    const body = await readJsonBody(request);
    if (!body || !body.key || body.value === undefined) {
      return jsonResponse({ error: 'key and value are required.' }, 400);
    }
    const ttl = Number(body.ttl) > 0 ? { expirationTtl: Number(body.ttl) } : undefined;
    await env.KV.put(String(body.key), String(body.value), ttl);
    return jsonResponse({ ok: true, key: String(body.key) }, 201);
  }

  if (request.method === 'DELETE') {
    if (!key) return jsonResponse({ error: 'key query param is required.' }, 400);
    await env.KV.delete(key);
    return jsonResponse({ deleted: key });
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}



export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Protect Superadmin pages from unauthenticated direct access at the Edge
    if (url.pathname.toLowerCase().startsWith('/superadmin') && !isPublicSuperadminPath(url.pathname)) {
      const auth = await getAuthenticatedSession(request, env);
      if (!auth) {
        const loginUrl = new URL('/superadmin/', url.origin);
        loginUrl.searchParams.set('redirect', url.pathname + url.search);
        return Response.redirect(loginUrl.toString(), 302);
      }
      return env.ASSETS.fetch(request);
    }

    // 2. API Routes
    if (url.pathname.startsWith('/api/')) {
      try {
        if (url.pathname === '/api/health') return await handleHealth(env);
        if (url.pathname === '/api/public/theme' && request.method === 'GET') {
          return await handlePublicTheme(env);
        }
        if (url.pathname === '/api/public/providers' && request.method === 'GET') {
          return await handlePublicProviders(env);
        }
        if (url.pathname === '/api/public/provider' && request.method === 'GET') {
          return await handlePublicProviderDetail(url, env);
        }
        if (url.pathname === '/api/public/project-image' && request.method === 'GET') {
          return await handlePublicProjectImage(url, env);
        }
        if (url.pathname === '/api/public/builders' && request.method === 'GET') {
          return await handlePublicBuilders(env);
        }
        if (url.pathname === '/api/public/cities' && request.method === 'GET') {
          return await handlePublicCities(request, env);
        }
        if (url.pathname === '/api/public/globe-countries' && request.method === 'GET') {
          return await handlePublicGlobeCountries(request, env);
        }
        if (url.pathname === '/api/public/country-rules' && request.method === 'GET') {
          return await handlePublicCountryRules(env);
        }
        if (url.pathname === '/api/public/upload-logo' && request.method === 'POST') {
          return await handlePublicUploadLogo(request, env);
        }
        if (url.pathname === '/api/public/logo' && request.method === 'GET') {
          return await handlePublicLogo(url, env);
        }
        if (url.pathname === '/api/public/send-studio-otp' && request.method === 'POST') {
          return await handlePublicSendStudioOtp(request, env);
        }
        if (url.pathname === '/api/public/verify-studio-otp' && request.method === 'POST') {
          return await handlePublicVerifyStudioOtp(request, env);
        }
        if (url.pathname === '/api/public/submit-brief' && request.method === 'POST') {
          return await handlePublicSubmitBrief(request, env);
        }
        if (url.pathname === '/api/public/reviews') {
          return await handlePublicReviews(request, url, env);
        }
        if (url.pathname === '/api/public/profile-view') {
          return await handlePublicProfileView(request, env);
        }
        if (url.pathname === '/api/public/follow') {
          return await handlePublicFollow(request, url, env);
        }
        if (url.pathname === '/api/public/support') {
          return await handlePublicSupport(request, env);
        }
        if (url.pathname === '/api/public/submit-studio' && request.method === 'POST') {
          return await handlePublicSubmitStudio(request, env);
        }
        if (url.pathname === '/api/studio/profile' && (request.method === 'PATCH' || request.method === 'PUT')) {
          return await handleStudioUpdateProfile(request, env);
        }
        if (url.pathname === '/api/studio/projects') {
          return await handleStudioProjects(request, url, env);
        }
        if (url.pathname === '/api/studio/inquiries' || url.pathname === '/api/studio/inquiries/reply') {
          return await handleStudioInquiries(request, url, env);
        }
        if (url.pathname === '/api/studio/reviews' || url.pathname === '/api/studio/reviews/request-delete') {
          return await handleStudioReviews(request, url, env);
        }
        if (url.pathname === '/api/studio/followers') {
          return await handleStudioFollowers(request, env);
        }
        if (url.pathname === '/api/studio/broadcasts') {
          return await handleStudioBroadcasts(request, env);
        }
        if (url.pathname === '/api/studio/account/send-otp' || url.pathname === '/api/studio/account/verify-otp') {
          return await handleStudioAccountOtp(request, url, env);
        }
        if (url.pathname === '/api/studio/upload-project-cover' && request.method === 'POST') {
          return await handleStudioUploadProjectCover(request, env);
        }
        if (url.pathname === '/api/studio/upload-logo' && request.method === 'POST') {
          return await handleStudioUploadLogo(request, env);
        }
        if (url.pathname.startsWith('/api/studio/auth/')) return await handleStudioAuth(request, url, env);
        if (url.pathname.startsWith('/api/auth/')) return await handleAuth(request, url, env);

        // Require authenticated Superadmin KV session for all admin data endpoints
        const auth = await getAuthenticatedSession(request, env);
        if (!auth) {
          return jsonResponse({ error: 'Unauthorized. Please log in as Superadmin.' }, 401);
        }

        if (url.pathname === '/api/bootstrap') return await handleBootstrap(env);
        if (url.pathname === '/api/country-licenses') return await handleCountryLicenses(request, env);
        if (url.pathname === '/api/providers') return await handleProviders(request, url, env);
        if (url.pathname === '/api/builders' || url.pathname === '/api/projects') return await handleBuilders(request, url, env);
        if (url.pathname === '/api/leads') return await handleLeads(request, env);
        if (url.pathname === '/api/reviews') return await handleReviews(request, url, env);
        if (url.pathname === '/api/support') return await handleSupport(request, env);
        if (url.pathname === '/api/broadcasts') return await handleBroadcasts(request, env);
        if (url.pathname === '/api/notifications') return await handleNotifications(request, env);
        if (url.pathname === '/api/media' || url.pathname.startsWith('/api/media/')) return await handleMedia(request, url, env);
        if (url.pathname === '/api/kv/state') return await handleKvState(request, url, env);
        if (url.pathname === '/api/profile' || url.pathname.startsWith('/api/profile/')) {
          return await handleProfile(request, url, env, auth);
        }
        if (url.pathname === '/api/team') return await handleTeamUsers(request, url, env, auth);
        if (url.pathname === '/api/settings' || url.pathname.startsWith('/api/settings/')) {
          return await handleSettings(request, url, env, auth);
        }

        return jsonResponse({ error: 'API route not found.' }, 404);
      } catch (err) {
        console.error('API Error:', url.pathname, err && err.message ? err.message : err);
        return jsonResponse({ error: 'Something went wrong. Please try again in a moment.' }, 500);
      }
    }

    // 3. Clean SEO Profile URLs: /<cc>/<category-slug>/<brand-slug>/
    if (request.method === 'GET' || request.method === 'HEAD') {
      const seoMatch = url.pathname.match(/^\/([a-z]{2})\/(architects|interior-designers|suppliers|agency)\/([a-z0-9-]+)\/?$/);
      if (seoMatch) {
        const catSlug = seoMatch[2];
        const tplName = catSlug === 'interior-designers'
          ? 'interior-designer.html'
          : (catSlug === 'suppliers' ? 'supplier.html' : 'architect.html');
        const assetUrl = new URL('/' + tplName, request.url);
        return env.ASSETS.fetch(new Request(assetUrl.toString(), { method: request.method, headers: request.headers }));
      }
    }

    // 4. Public Static Assets
    return env.ASSETS.fetch(request);
  }
};
