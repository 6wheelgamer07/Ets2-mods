// 6 WHEEL GAMER site Worker: serves the static site, Sign in with Freebuff,
// and the owner-only admin API for uploading new mods (D1 + R2).
// Build: bun build worker.src.js --outfile worker.js --format esm --target browser
import { createFreebuffAuth, isSameOriginRequest } from '@freebuff/auth';

const CATEGORIES = {
  'Bussid Buses': 'bussid',
  'Bussid Trucks': 'bussid',
  'ETS2 Mods': 'ets2',
};

// One-time code needed (together with a Freebuff sign-in) to claim site ownership.
const OWNER_CLAIM_CODE = '6W-7B5E-MUKA';
// Code for a second admin. That account can upload, edit and delete mods only.
const SECOND_ADMIN_CODE = '6W-4X9P-2K7T';

const MAX_COVER_BYTES = 5 * 1024 * 1024;
const COVER_KEY_RE = /^covers\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
const COVER_URL_RE = /^\/api\/cover\/covers\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const VIDEO_KEY_RE = /^videos\/[0-9a-f-]{36}\.(mp4|webm|mov)$/i;
const MOD_ID_RE = /^[a-z0-9-]{3,80}$/;
const SITE_THEMES = ['neon', 'cyber', 'lava', 'green', 'adhu', 'xmas', 'newyear', 'diwali'];
const SEASONAL_THEMES = ['xmas', 'newyear', 'diwali'];
// Diwali (Lakshmi Puja) dates in India. Key format: YYYY-M-D (no padding).
const DIWALI_DATES = [
  '2025-10-20', '2026-11-8', '2027-10-29', '2028-10-17', '2029-11-5',
  '2030-10-26', '2031-11-14', '2032-11-2', '2033-10-22', '2034-11-10', '2035-10-30',
];
// Automatic seasonal themes. The saved owner theme is never overwritten.
// Date is checked in India time (UTC+5:30) so it changes at midnight IST.
function seasonalTheme(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const month = ist.getUTCMonth(); // 11 = December
  const day = ist.getUTCDate();
  if (month === 11 && day === 25) return 'xmas'; // Christmas day
  if (month === 0 && day === 1) return 'newyear'; // New Year day
  const key = ist.getUTCFullYear() + '-' + (month + 1) + '-' + day;
  if (DIWALI_DATES.includes(key)) return 'diwali'; // Diwali day
  return null;
}
// Theme used outside Christmas when the saved theme is the seasonal one.
// 'green' was the site theme before the Christmas option was added.
const DEFAULT_SEASON_BASE = 'green';
const SITE_TEMPLATES = ['neon', 'spotlight', 'compact', 'list', 'allmods', 'adhu'];
const SITE_EFFECTS = ['mass', 'spark', 'off'];
const SITE_FX = ['snow', 'crackers', 'off'];
const SITE_CARD_STYLES = ['neon', 'glass', 'flat', 'outline'];

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  });

let schemaReady;
function ensureSchema(db) {
  if (!schemaReady) {
    schemaReady = db
      .batch([
        db.prepare(
          `CREATE TABLE IF NOT EXISTS mods (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            platform TEXT NOT NULL,
            date TEXT NOT NULL,
            cover TEXT NOT NULL,
            descr TEXT NOT NULL,
            download TEXT,
            host TEXT,
            post TEXT,
            video TEXT,
            password INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
          )`
        ),
        db.prepare('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)'),
        db.prepare(
          `CREATE TABLE IF NOT EXISTS mod_extras (
            mod_id TEXT PRIMARY KEY,
            paid INTEGER NOT NULL DEFAULT 0,
            price TEXT,
            contact TEXT
          )`
        ),
        db.prepare('CREATE TABLE IF NOT EXISTS mod_unlock (mod_id TEXT PRIMARY KEY, code TEXT NOT NULL)'),
        db.prepare(`CREATE TABLE IF NOT EXISTS visitor_user (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          salt TEXT NOT NULL,
          created_at TEXT NOT NULL
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS visitor_session (
          token TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          expires_at TEXT NOT NULL
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS visitor_reset (
          token TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          expires_at TEXT NOT NULL
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS visitor_wishlist (
          user_id TEXT NOT NULL,
          mod_id TEXT NOT NULL,
          created_at TEXT NOT NULL,
          PRIMARY KEY (user_id, mod_id)
        )`),
      ])
      .then(async () => {
        // Add visitor login tracking columns on older databases.
        await db.prepare('ALTER TABLE visitor_user ADD COLUMN last_login_at TEXT').run().catch(() => {});
        await db.prepare('ALTER TABLE visitor_user ADD COLUMN login_count INTEGER NOT NULL DEFAULT 0').run().catch(() => {});
        await db.prepare('ALTER TABLE visitor_user ADD COLUMN yt_channel TEXT').run().catch(() => {});
      })
      .catch((err) => {
        schemaReady = undefined;
        throw err;
      });
  }
  return schemaReady;
}

const rowToMod = (r) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  platform: r.platform,
  date: r.date,
  cover: r.cover,
  desc: r.descr,
  download: r.download || '',
  host: r.host || '',
  post: r.post || null,
  video: r.video || null,
  password: !!r.password,
  paid: !!r.paid,
  price: r.price || '',
  contact: r.contact || '',
  unlockCode: r.unlock_code || '',
});

// Mod list with the paid info joined from mod_extras and mod_unlock (newest first).
const SELECT_MODS = `SELECT m.*, e.paid AS paid, e.price AS price, e.contact AS contact, u.code AS unlock_code
  FROM mods m LEFT JOIN mod_extras e ON e.mod_id = m.id LEFT JOIN mod_unlock u ON u.mod_id = m.id`;

// Unlock codes are shared with the buyer after payment.
const UNLOCK_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function generateUnlockCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += UNLOCK_ALPHABET[bytes[i] % UNLOCK_ALPHABET.length];
    if (i === 3) out += '-';
  }
  return out;
}
const normalizeUnlockCode = (v) => (typeof v === 'string' ? v.toUpperCase().replace(/[^A-Z0-9]/g, '') : '');
function formatUnlockCode(code) {
  const c = normalizeUnlockCode(code);
  return c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isHttpUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

function detectImage(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: 'jpg', type: 'image/jpeg' };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return { ext: 'png', type: 'image/png' };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return { ext: 'webp', type: 'image/webp' };
  }
  return null;
}

function detectVideo(bytes) {
  if (bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand.toLowerCase().startsWith('qt')) return { ext: 'mov', type: 'video/quicktime' };
    return { ext: 'mp4', type: 'video/mp4' };
  }
  if (bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return { ext: 'webm', type: 'video/webm' };
  }
  return null;
}

/* Validate a mod body for create and update. */
function readModBody(body) {
  const title = str(body.title, 90);
  const category = str(body.category, 40);
  const platform = CATEGORIES[category];
  const date = str(body.date, 24);
  const desc = str(body.desc, 600);
  const download = str(body.download, 500);
  const host = str(body.host, 40) || 'Download';
  const post = str(body.post, 500);
  const video = str(body.video, 500);
  const cover = str(body.cover, 120);
  const password = body.password ? 1 : 0;
  const paid = body.paid ? 1 : 0;
  const price = paid ? str(body.price, 30) : '';
  const contact = paid ? str(body.contact, 120) : '';
  let unlockCode = '';
  if (paid) {
    const given = normalizeUnlockCode(body.unlockCode);
    if (given && given.length < 4) return { error: 'Unlock code must be at least 4 letters or numbers.' };
    if (given.length > 16) return { error: 'Unlock code is too long. Max 16 characters.' };
    unlockCode = given ? formatUnlockCode(given) : generateUnlockCode();
  }

  if (title.length < 2) return { error: 'Enter a mod title.' };
  if (!platform) return { error: 'Choose a category.' };
  if (date.length < 2) return { error: 'Enter the release date.' };
  if (desc.length < 2) return { error: 'Enter a description.' };
  if (!isHttpUrl(download)) return { error: 'Download link must start with http:// or https://.' };
  if (post && !isHttpUrl(post)) return { error: 'Blog post link must start with http:// or https://.' };
  if (video && !isHttpUrl(video)) return { error: 'Video link must start with http:// or https://.' };
  if (!COVER_URL_RE.test(cover)) return { error: 'Upload a cover image first.' };
  if (paid && !price) return { error: 'Enter the price for the paid mod.' };
  if (paid && !contact) return { error: 'Enter the payment number or UPI ID for the paid mod.' };
  return { values: { title, category, platform, date, desc, download, host, post, video, cover, password, paid, price, contact, unlockCode } };
}

async function getSetting(db, key) {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  return row ? row.value : null;
}

/* API routes. `auth` needs getUser(request). */
export async function handleApi(request, env, auth) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const db = env.DB;

  if (!db || !env.FILES || !auth) {
    return json({ error: 'Server storage is not ready yet. Try again after the next deploy.' }, 503);
  }
  await ensureSchema(db);

  const ownerSub = () => getSetting(db, 'owner_sub');
  const admin2Sub = () => getSetting(db, 'admin2_sub');

  async function roleOf(user) {
    if (!user) return { isOwner: false, isAdmin: false };
    const owner = await ownerSub();
    const second = await admin2Sub();
    const isOwner = !!(owner && user.sub === owner);
    const isAdmin = isOwner || !!(second && user.sub === second);
    return { isOwner, isAdmin };
  }

  async function requireAdmin() {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) {
      return { error: json({ error: 'This request must come from the site.' }, 403) };
    }
    const user = await auth.getUser(request);
    if (!user) return { error: json({ error: 'Sign in required.' }, 401) };
    const role = await roleOf(user);
    if (!role.isAdmin) {
      return { error: json({ error: 'Only the site owner or the second admin can do this.' }, 403) };
    }
    return { user, role };
  }

  async function requireOwner() {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) {
      return { error: json({ error: 'This request must come from the site.' }, 403) };
    }
    const user = await auth.getUser(request);
    if (!user) return { error: json({ error: 'Sign in required.' }, 401) };
    const owner = await ownerSub();
    if (!owner || owner !== user.sub) {
      return { error: json({ error: 'Only the site owner can do this.' }, 403) };
    }
    return { user };
  }

  async function hashPassword(password, salt) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256);
    const bytes = new Uint8Array(bits);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function randomToken() {
    const a = new Uint8Array(32);
    crypto.getRandomValues(a);
    return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  function generateResetCode() {
    const alpha = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = crypto.getRandomValues(new Uint8Array(10));
    let out = '';
    for (let i = 0; i < 10; i++) out += alpha[bytes[i] % alpha.length];
    return out;
  }
  async function getVisitorUser(request) {
    const cookie = request.headers.get('Cookie') || '';
    const m = cookie.match(/(?:^|;\s*)session=([^;]+)/);
    if (!m) return null;
    const token = decodeURIComponent(m[1]);
    const row = await db.prepare('SELECT u.id, u.email FROM visitor_session s JOIN visitor_user u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?').bind(token, new Date().toISOString()).first();
    if (!row) return null;
    return { sub: 'visitor:' + row.id, email: row.email, name: row.email, isVisitor: true };
  }
  async function requireVisitor(request, checkOrigin = true) {
    if (checkOrigin && !isSameOriginRequest(request, env.APP_ORIGIN)) {
      return { error: json({ error: 'This request must come from the site.' }, 403) };
    }
    const visitor = await getVisitorUser(request);
    if (!visitor) return { error: json({ error: 'Visitor sign in required.' }, 401) };
    return { user: { id: visitor.sub.slice('visitor:'.length), email: visitor.email } };
  }
  async function wishlistOf(userId) {
    const { results } = await db.prepare('SELECT mod_id FROM visitor_wishlist WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all();
    return (results || []).map((r) => r.mod_id);
  }
  async function currentUser(request) {
    const fu = await auth.getUser(request).catch(() => null);
    if (fu) return fu;
    return await getVisitorUser(request);
  }
  function sessionCookie(token, maxAge, secure) {
    const parts = [`session=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`];
    if (secure) parts.push('Secure');
    return parts.join('; ');
  }
  const secureCookie = new URL(request.url).protocol === 'https:';

  // Visitor auth: register / login / logout with email + password.
  if (path === '/api/auth/register' && method === 'POST') {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) return json({ error: 'This request must come from the site.' }, 403);
    let body; try { body = await request.json(); } catch { body = {}; }
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Enter a valid email.' }, 400);
    if (password.length < 6) return json({ error: 'Password must be at least 6 characters.' }, 400);
    const existing = await db.prepare('SELECT id FROM visitor_user WHERE email = ?').bind(email).first();
    if (existing) return json({ error: 'An account with this email already exists. Sign in instead.' }, 409);
    const id = crypto.randomUUID();
    const salt = randomToken();
    const hash = await hashPassword(password, salt);
    const now = new Date().toISOString();
    await db.prepare('INSERT INTO visitor_user (id, email, password_hash, salt, created_at, last_login_at, login_count) VALUES (?, ?, ?, ?, ?, ?, 1)').bind(id, email, hash, salt, now, now).run();
    const token = randomToken();
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await db.prepare('INSERT INTO visitor_session (token, user_id, expires_at) VALUES (?, ?, ?)').bind(token, id, expires).run();
    return json({ user: { email, name: email, isVisitor: true } }, 200, { 'Set-Cookie': sessionCookie(token, 30 * 24 * 60 * 60, secureCookie) });
  }
  if (path === '/api/auth/login' && method === 'POST') {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) return json({ error: 'This request must come from the site.' }, 403);
    let body; try { body = await request.json(); } catch { body = {}; }
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const row = await db.prepare('SELECT id, password_hash, salt FROM visitor_user WHERE email = ?').bind(email).first();
    if (!row) return json({ error: 'No account found for this email.' }, 401);
    const hash = await hashPassword(password, row.salt);
    if (hash !== row.password_hash) return json({ error: 'Wrong password.' }, 401);
    const token = randomToken();
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await db.batch([
      db.prepare('INSERT INTO visitor_session (token, user_id, expires_at) VALUES (?, ?, ?)').bind(token, row.id, expires),
      db.prepare('UPDATE visitor_user SET last_login_at = ?, login_count = COALESCE(login_count, 0) + 1 WHERE id = ?').bind(new Date().toISOString(), row.id),
    ]);
    return json({ user: { email, name: email, isVisitor: true } }, 200, { 'Set-Cookie': sessionCookie(token, 30 * 24 * 60 * 60, secureCookie) });
  }
  if (path === '/api/auth/logout' && method === 'POST') {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) return json({ error: 'This request must come from the site.' }, 403);
    const cookie = request.headers.get('Cookie') || '';
    const m = cookie.match(/(?:^|;\s*)session=([^;]+)/);
    if (m) await db.prepare('DELETE FROM visitor_session WHERE token = ?').bind(decodeURIComponent(m[1])).run();
    return json({ ok: true }, 200, { 'Set-Cookie': 'session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' + (secureCookie ? '; Secure' : '') });
  }

  // Visitor auth: forgot password - create a short-lived reset code.
  if (path === '/api/auth/forgot' && method === 'POST') {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) return json({ error: 'This request must come from the site.' }, 403);
    let body; try { body = await request.json(); } catch { body = {}; }
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Enter a valid email.' }, 400);
    const row = await db.prepare('SELECT id FROM visitor_user WHERE email = ?').bind(email).first();
    if (!row) return json({ error: 'No account found for this email.' }, 404);
    await db.prepare('DELETE FROM visitor_reset WHERE user_id = ?').bind(row.id).run();
    const code = generateResetCode();
    const expires = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    await db.prepare('INSERT INTO visitor_reset (token, user_id, expires_at) VALUES (?, ?, ?)').bind(code, row.id, expires).run();
    return json({ ok: true, email, token: code }, 200);
  }
  // Visitor auth: reset password using the reset code.
  if (path === '/api/auth/reset' && method === 'POST') {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) return json({ error: 'This request must come from the site.' }, 403);
    let body; try { body = await request.json(); } catch { body = {}; }
    const email = String(body.email || '').trim().toLowerCase();
    const token = String(body.token || '').trim().toUpperCase();
    const password = String(body.password || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Enter a valid email.' }, 400);
    if (!token) return json({ error: 'Enter the reset code.' }, 400);
    if (password.length < 6) return json({ error: 'Password must be at least 6 characters.' }, 400);
    const user = await db.prepare('SELECT id FROM visitor_user WHERE email = ?').bind(email).first();
    if (!user) return json({ error: 'No account found for this email.' }, 404);
    const reset = await db.prepare('SELECT token, expires_at FROM visitor_reset WHERE token = ? AND user_id = ?').bind(token, user.id).first();
    if (!reset) return json({ error: 'Invalid or expired reset code.' }, 400);
    if (new Date(reset.expires_at).getTime() <= Date.now()) {
      await db.prepare('DELETE FROM visitor_reset WHERE token = ?').bind(token).run();
      return json({ error: 'Reset code has expired. Request a new one.' }, 400);
    }
    const salt = randomToken();
    const hash = await hashPassword(password, salt);
    await db.batch([
      db.prepare('UPDATE visitor_user SET password_hash = ?, salt = ? WHERE id = ?').bind(hash, salt, user.id),
      db.prepare('DELETE FROM visitor_reset WHERE user_id = ?').bind(user.id),
    ]);
    const sessionToken = randomToken();
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await db.prepare('INSERT INTO visitor_session (token, user_id, expires_at) VALUES (?, ?, ?)').bind(sessionToken, user.id, expires).run();
    return json({ user: { email, name: email, isVisitor: true } }, 200, { 'Set-Cookie': sessionCookie(sessionToken, 30 * 24 * 60 * 60, secureCookie) });
  }

  // Visitor profile: email, join date, YouTube channel and wishlist.
  if (path === '/api/profile' && method === 'GET') {
    const gate = await requireVisitor(request, false);
    if (gate.error) return gate.error;
    const row = await db.prepare('SELECT email, created_at, yt_channel FROM visitor_user WHERE id = ?').bind(gate.user.id).first();
    if (!row) return json({ error: 'Account not found.' }, 404);
    return json({ profile: { email: row.email, createdAt: row.created_at, ytChannel: row.yt_channel || '' }, wishlist: await wishlistOf(gate.user.id) }, 200, { 'Cache-Control': 'no-store' });
  }

  // Visitor profile: save or clear the YouTube channel link.
  if (path === '/api/profile' && method === 'POST') {
    const gate = await requireVisitor(request);
    if (gate.error) return gate.error;
    let body; try { body = await request.json(); } catch { body = {}; }
    let value = String(body.ytChannel || '').trim();
    let link = '';
    if (value) {
      if (value.length > 300) return json({ error: 'Channel link is too long.' }, 400);
      if (value.startsWith('@')) value = 'https://www.youtube.com/' + value;
      else if (!/^https?:\/\//i.test(value)) value = 'https://' + value;
      let u;
      try { u = new URL(value); } catch { u = null; }
      if (!u) return json({ error: 'Enter a valid YouTube channel link.' }, 400);
      const host = u.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
      if (host !== 'youtube.com' && host !== 'youtu.be') return json({ error: 'Enter a valid YouTube channel link.' }, 400);
      if (!u.pathname || u.pathname === '/') return json({ error: 'Enter a valid YouTube channel link.' }, 400);
      link = 'https://' + u.hostname + u.pathname.replace(/\/+$/, '') + u.search;
    }
    await db.prepare('UPDATE visitor_user SET yt_channel = ? WHERE id = ?').bind(link || null, gate.user.id).run();
    return json({ ok: true, ytChannel: link });
  }

  // Visitor profile: change password (needs the current password).
  if (path === '/api/profile/password' && method === 'POST') {
    const gate = await requireVisitor(request);
    if (gate.error) return gate.error;
    let body; try { body = await request.json(); } catch { body = {}; }
    const current = String(body.current || '');
    const next = String(body.next || '');
    if (!current) return json({ error: 'Enter your current password.' }, 400);
    if (next.length < 6) return json({ error: 'New password must be at least 6 characters.' }, 400);
    if (next === current) return json({ error: 'New password must be different from the current password.' }, 400);
    const row = await db.prepare('SELECT password_hash, salt FROM visitor_user WHERE id = ?').bind(gate.user.id).first();
    if (!row) return json({ error: 'Account not found.' }, 404);
    const currentHash = await hashPassword(current, row.salt);
    if (currentHash !== row.password_hash) return json({ error: 'Current password is wrong.' }, 403);
    const salt = randomToken();
    const hash = await hashPassword(next, salt);
    const cookie = request.headers.get('Cookie') || '';
    const m = cookie.match(/(?:^|;\s*)session=([^;]+)/);
    const keepToken = m ? decodeURIComponent(m[1]) : '';
    await db.batch([
      db.prepare('UPDATE visitor_user SET password_hash = ?, salt = ? WHERE id = ?').bind(hash, salt, gate.user.id),
      db.prepare('DELETE FROM visitor_session WHERE user_id = ? AND token != ?').bind(gate.user.id, keepToken),
    ]);
    return json({ ok: true });
  }

  // Visitor wishlist: list, add and remove mods.
  if (path === '/api/wishlist' && method === 'GET') {
    const gate = await requireVisitor(request, false);
    if (gate.error) return gate.error;
    return json({ wishlist: await wishlistOf(gate.user.id) }, 200, { 'Cache-Control': 'no-store' });
  }
  if (path === '/api/wishlist' && method === 'POST') {
    const gate = await requireVisitor(request);
    if (gate.error) return gate.error;
    let body; try { body = await request.json(); } catch { body = {}; }
    const modId = String(body.modId || '');
    if (!MOD_ID_RE.test(modId)) return json({ error: 'Bad mod id.' }, 400);
    await db.prepare('INSERT OR IGNORE INTO visitor_wishlist (user_id, mod_id, created_at) VALUES (?, ?, ?)').bind(gate.user.id, modId, new Date().toISOString()).run();
    return json({ ok: true, wishlist: await wishlistOf(gate.user.id) });
  }
  if (path.startsWith('/api/wishlist/') && method === 'DELETE') {
    const gate = await requireVisitor(request);
    if (gate.error) return gate.error;
    const modId = decodeURIComponent(path.slice('/api/wishlist/'.length));
    if (!MOD_ID_RE.test(modId)) return json({ error: 'Bad mod id.' }, 400);
    await db.prepare('DELETE FROM visitor_wishlist WHERE user_id = ? AND mod_id = ?').bind(gate.user.id, modId).run();
    return json({ ok: true, wishlist: await wishlistOf(gate.user.id) });
  }

  // Owner-only: list registered visitor accounts (email + date, no password).
  if (path === '/api/visitors' && method === 'GET') {
    const gate = await requireAdmin();
    if (gate.error) return gate.error;
    const now = new Date().toISOString();
    const { results } = await db.prepare(
      `SELECT u.id, u.email, u.created_at, u.last_login_at, u.login_count, u.yt_channel,
        (SELECT COUNT(*) FROM visitor_session s WHERE s.user_id = u.id AND s.expires_at > ?) AS active_sessions
       FROM visitor_user u ORDER BY COALESCE(u.last_login_at, u.created_at) DESC`
    ).bind(now).all();
    return json({ visitors: results || [] }, 200, { 'Cache-Control': 'no-store' });
  }
  if (path.startsWith('/api/visitors/') && method === 'DELETE') {
    const gate = await requireOwner();
    if (gate.error) return gate.error;
    const id = decodeURIComponent(path.slice('/api/visitors/'.length));
    await db.prepare('DELETE FROM visitor_session WHERE user_id = ?').bind(id).run();
    await db.prepare('DELETE FROM visitor_wishlist WHERE user_id = ?').bind(id).run();
    await db.prepare('DELETE FROM visitor_user WHERE id = ?').bind(id).run();
    return json({ ok: true }, 200);
  }

  // Public: list uploaded mods, newest first.
  // Paid mods hide the download link and unlock code from visitors.
  // The signed-in owner gets both, so the edit form and mod list work.
  if (path === '/api/mods' && method === 'GET') {
    const user = await currentUser(request);
    if (!user) return json({ error: 'Sign in required.' }, 401);
    const role = await roleOf(user);
    const isOwner = role.isAdmin;
    const { results } = await db.prepare(`${SELECT_MODS} ORDER BY m.created_at DESC`).all();
    const rows = results || [];
    if (isOwner) {
      const missing = rows.filter((r) => r.paid && !r.unlock_code);
      if (missing.length) {
        const stmts = [];
        for (const r of missing) {
          const code = generateUnlockCode();
          r.unlock_code = code;
          stmts.push(db.prepare('INSERT OR REPLACE INTO mod_unlock (mod_id, code) VALUES (?, ?)').bind(r.id, code));
        }
        await db.batch(stmts);
      }
      return json({ mods: rows.map(rowToMod) }, 200, { 'Cache-Control': 'no-store' });
    }
    const mods = rows.map((r) => {
      const m = rowToMod(r);
      delete m.unlockCode;
      if (m.paid) m.download = '';
      return m;
    });
    return json({ mods }, 200, { 'Cache-Control': 'no-store' });
  }

  // Public: serve an uploaded cover image from R2.
  if (path.startsWith('/api/cover/')) {
    if (method !== 'GET' && method !== 'HEAD') return json({ error: 'Method not allowed.' }, 405);
    const key = decodeURIComponent(path.slice('/api/cover/'.length));
    if (!COVER_KEY_RE.test(key)) return new Response('Not found', { status: 404 });
    const obj = await env.FILES.get(key);
    if (!obj) return new Response('Not found', { status: 404 });
    const headers = new Headers();
    headers.set('Content-Type', obj.httpMetadata?.contentType || 'application/octet-stream');
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('X-Content-Type-Options', 'nosniff');
    if (obj.httpEtag) headers.set('ETag', obj.httpEtag);
    return new Response(method === 'HEAD' ? null : obj.body, { status: 200, headers });
  }

  // Public: serve an uploaded video from R2.
  if (path.startsWith('/api/video/')) {
    if (method !== 'GET' && method !== 'HEAD') return json({ error: 'Method not allowed.' }, 405);
    const key = decodeURIComponent(path.slice('/api/video/'.length));
    if (!VIDEO_KEY_RE.test(key)) return new Response('Not found', { status: 404 });
    const obj = await env.FILES.get(key);
    if (!obj) return new Response('Not found', { status: 404 });
    const headers = new Headers();
    headers.set('Content-Type', obj.httpMetadata?.contentType || 'application/octet-stream');
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('X-Content-Type-Options', 'nosniff');
    if (obj.httpEtag) headers.set('ETag', obj.httpEtag);
    headers.set('Accept-Ranges', 'bytes');
    return new Response(method === 'HEAD' ? null : obj.body, { status: 200, headers });
  }

  // Public: the site look (theme + template) chosen by the owner.
  if (path === '/api/site' && method === 'GET') {
    const theme = await getSetting(db, 'theme');
    const template = await getSetting(db, 'template');
    const effect = await getSetting(db, 'effect');
    const fxRaw = await getSetting(db, 'fx');
    const oldSnow = await getSetting(db, 'snow');
    const cardStyleRaw = await getSetting(db, 'cardStyle');
    let fx = 'snow';
    if (SITE_FX.includes(fxRaw)) fx = fxRaw;
    else if (oldSnow === 'off') fx = 'off';
    const savedRaw = SITE_THEMES.includes(theme) ? theme : 'neon';
    const baseRaw = await getSetting(db, 'themeBase');
    const baseTheme = SITE_THEMES.includes(baseRaw) && !SEASONAL_THEMES.includes(baseRaw)
      ? baseRaw
      : (SEASONAL_THEMES.includes(savedRaw) ? DEFAULT_SEASON_BASE : savedRaw);
    const savedTheme = SEASONAL_THEMES.includes(savedRaw) ? baseTheme : savedRaw;
    const seasonal = seasonalTheme();
    return json({
      theme: seasonal || savedTheme,
      savedTheme,
      seasonal,
      template: SITE_TEMPLATES.includes(template) ? template : 'neon',
      effect: SITE_EFFECTS.includes(effect) ? effect : 'mass',
      fx,
      cardStyle: SITE_CARD_STYLES.includes(cardStyleRaw) ? cardStyleRaw : 'neon',
    });
  }

  // Admin: save the site look so every visitor sees the same theme and template.
  if (path === '/api/site' && method === 'PUT') {
    const gate = await requireOwner();
    if (gate.error) return gate.error;
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Bad request body.' }, 400);
    }
    const currentTheme = await getSetting(db, 'theme');
    const currentThemeBase = await getSetting(db, 'themeBase');
    const storedTheme = SITE_THEMES.includes(currentTheme) ? currentTheme : 'neon';
    const storedBase = SITE_THEMES.includes(currentThemeBase) && !SEASONAL_THEMES.includes(currentThemeBase)
      ? currentThemeBase
      : (SEASONAL_THEMES.includes(storedTheme) ? DEFAULT_SEASON_BASE : storedTheme);
    let theme = storedTheme;
    let themeBase = storedBase;
    if (body && body.theme !== undefined) {
      const chosen = SITE_THEMES.includes(body.theme) ? body.theme : 'neon';
      if (SEASONAL_THEMES.includes(chosen)) {
        theme = chosen;
        themeBase = !SEASONAL_THEMES.includes(storedTheme) ? storedTheme : storedBase;
      } else {
        theme = chosen;
        themeBase = chosen;
      }
    }
    const currentTemplate = await getSetting(db, 'template');
    const currentEffect = await getSetting(db, 'effect');
    const currentFxRaw = await getSetting(db, 'fx');
    const oldSnowRow = await getSetting(db, 'snow');
    const currentCardStyle = await getSetting(db, 'cardStyle');
    const currentFx = SITE_FX.includes(currentFxRaw) ? currentFxRaw : (oldSnowRow === 'off' ? 'off' : 'snow');
    const template = body && body.template !== undefined
      ? (SITE_TEMPLATES.includes(body.template) ? body.template : 'neon')
      : (SITE_TEMPLATES.includes(currentTemplate) ? currentTemplate : 'neon');
    const effect = body && body.effect !== undefined
      ? (SITE_EFFECTS.includes(body.effect) ? body.effect : 'mass')
      : (SITE_EFFECTS.includes(currentEffect) ? currentEffect : 'mass');
    const fx = body && body.fx !== undefined
      ? (SITE_FX.includes(body.fx) ? body.fx : 'snow')
      : currentFx;
    const cardStyle = body && body.cardStyle !== undefined
      ? (SITE_CARD_STYLES.includes(body.cardStyle) ? body.cardStyle : 'neon')
      : (SITE_CARD_STYLES.includes(currentCardStyle) ? currentCardStyle : 'neon');
    await db.batch([
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind('theme', theme),
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind('themeBase', themeBase),
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind('template', template),
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind('effect', effect),
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind('fx', fx),
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind('cardStyle', cardStyle),
    ]);
    const base = SEASONAL_THEMES.includes(theme) ? themeBase : theme;
    return json({ ok: true, theme: seasonalTheme() || base, savedTheme: base, template, effect, fx, cardStyle });
  }

  // Admin: who am I?
  if (path === '/api/admin/me' && method === 'GET') {
    const user = await currentUser(request);
    const owner = await ownerSub();
    const second = await admin2Sub();
    const role = await roleOf(user && !user.isVisitor ? user : null);
    return json({
      user: user ? { name: user.name || user.email || '', email: user.email || '', isVisitor: !!user.isVisitor } : null,
      isOwner: role.isOwner,
      isAdmin: role.isAdmin,
      hasOwner: !!owner,
      hasAdmin2: !!second,
    });
  }

  // Second admin: claim mod upload rights with the second admin code.
  if (path === '/api/admin2/claim' && method === 'POST') {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) return json({ error: 'This request must come from the site.' }, 403);
    const user = await auth.getUser(request);
    if (!user) return json({ error: 'Sign in first.' }, 401);
    let body = {};
    try {
      body = await request.json();
    } catch {}
    const code = str(body && body.code, 80);
    if (!code || code !== SECOND_ADMIN_CODE) return json({ error: 'Wrong second admin code.' }, 403);
    const owner = await ownerSub();
    const existing = await admin2Sub();
    const isOwner = !!(owner && user.sub === owner);
    if (existing && existing !== user.sub && !isOwner) {
      return json({ error: 'A second admin is already set on this site.' }, 409);
    }
    await db.batch([
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind('admin2_sub', user.sub),
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').bind('admin2_name', user.name || ''),
    ]);
    return json({ ok: true, isAdmin: true });
  }

  // Admin: claim ownership once, with the claim code.
  if (path === '/api/owner/claim' && method === 'POST') {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) return json({ error: 'This request must come from the site.' }, 403);
    const user = await auth.getUser(request);
    if (!user) return json({ error: 'Sign in first.' }, 401);
    if (await ownerSub()) return json({ error: 'The owner is already set on this site.' }, 409);
    let body = {};
    try {
      body = await request.json();
    } catch {}
    const code = str(body && body.code, 80);
    if (!code || code !== OWNER_CLAIM_CODE) return json({ error: 'Wrong claim code.' }, 403);
    try {
      await db.prepare("INSERT INTO settings (key, value) VALUES ('owner_sub', ?)").bind(user.sub).run();
    } catch {
      return json({ error: 'The owner is already set on this site.' }, 409);
    }
    await db
      .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('owner_name', ?)")
      .bind(user.name || '')
      .run();
    return json({ ok: true, isOwner: true });
  }

  // Admin: upload a cover image (raw image body).
  if (path === '/api/upload' && method === 'POST') {
    const gate = await requireAdmin();
    if (gate.error) return gate.error;
    const declared = Number(request.headers.get('content-length') || 0);
    if (declared > MAX_COVER_BYTES) return json({ error: 'Image is too large. Max 5 MB.' }, 413);
    const buf = await request.arrayBuffer();
    if (!buf.byteLength) return json({ error: 'No image received.' }, 400);
    if (buf.byteLength > MAX_COVER_BYTES) return json({ error: 'Image is too large. Max 5 MB.' }, 413);
    const detected = detectImage(new Uint8Array(buf));
    if (!detected) return json({ error: 'Upload a JPG, PNG or WebP image.' }, 415);
    const key = `covers/${crypto.randomUUID()}.${detected.ext}`;
    await env.FILES.put(key, buf, {
      httpMetadata: { contentType: detected.type, cacheControl: 'public, max-age=31536000, immutable' },
    });
    return json({ ok: true, url: `/api/cover/${key}`, key }, 201);
  }

  // Admin: upload a video file (raw video body).
  if (path === '/api/upload-video' && method === 'POST') {
    const gate = await requireAdmin();
    if (gate.error) return gate.error;
    const declared = Number(request.headers.get('content-length') || 0);
    if (declared > MAX_VIDEO_BYTES) return json({ error: 'Video is too large. Max 50 MB.' }, 413);
    const buf = await request.arrayBuffer();
    if (!buf.byteLength) return json({ error: 'No video received.' }, 400);
    if (buf.byteLength > MAX_VIDEO_BYTES) return json({ error: 'Video is too large. Max 50 MB.' }, 413);
    const detected = detectVideo(new Uint8Array(buf));
    if (!detected) return json({ error: 'Upload an MP4, WebM or MOV video.' }, 415);
    const key = `videos/${crypto.randomUUID()}.${detected.ext}`;
    await env.FILES.put(key, buf, {
      httpMetadata: { contentType: detected.type, cacheControl: 'public, max-age=31536000, immutable' },
    });
    return json({ ok: true, url: `/api/video/${key}`, key }, 201);
  }

  // Admin: create a mod.
  if (path === '/api/mods' && method === 'POST') {
    const gate = await requireAdmin();
    if (gate.error) return gate.error;
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Bad request body.' }, 400);
    }
    const parsed = readModBody(body);
    if (parsed.error) return json({ error: parsed.error }, 400);
    const v = parsed.values;

    const slugBase =
      v.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'mod';
    let id = '';
    for (let i = 0; i < 5; i++) {
      const candidate = `${slugBase}-${crypto.randomUUID().replace(/-/g, '').slice(0, 6)}`;
      const exists = await db.prepare('SELECT id FROM mods WHERE id = ?').bind(candidate).first();
      if (!exists) {
        id = candidate;
        break;
      }
    }
    if (!id) return json({ error: 'Could not create a mod id. Try again.' }, 500);

    const createdAt = new Date().toISOString();
    const stmts = [
      db
        .prepare(
          `INSERT INTO mods (id, title, category, platform, date, cover, descr, download, host, post, video, password, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(id, v.title, v.category, v.platform, v.date, v.cover, v.desc, v.download, v.host, v.post || null, v.video || null, v.password, createdAt),
      db
        .prepare('INSERT OR REPLACE INTO mod_extras (mod_id, paid, price, contact) VALUES (?, ?, ?, ?)')
        .bind(id, v.paid, v.price || null, v.contact || null),
    ];
    if (v.paid && v.unlockCode) {
      stmts.push(db.prepare('INSERT OR REPLACE INTO mod_unlock (mod_id, code) VALUES (?, ?)').bind(id, v.unlockCode));
    }
    await db.batch(stmts);
    const row = await db.prepare(`${SELECT_MODS} WHERE m.id = ?`).bind(id).first();
    return json({ ok: true, mod: rowToMod(row) }, 201);
  }

  // Public: unlock the download link of a paid mod with the code sent after payment.
  if (path.startsWith('/api/mods/') && path.endsWith('/unlock') && method === 'POST') {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) return json({ error: 'This request must come from the site.' }, 403);
    const id = decodeURIComponent(path.slice('/api/mods/'.length, -'/unlock'.length));
    if (!MOD_ID_RE.test(id)) return json({ error: 'Bad mod id.' }, 400);
    let body = {};
    try {
      body = await request.json();
    } catch {}
    const given = normalizeUnlockCode(body && body.code);
    if (!given) return json({ error: 'Enter the unlock code first.' }, 400);
    const row = await db.prepare(`${SELECT_MODS} WHERE m.id = ?`).bind(id).first();
    if (!row) return json({ error: 'Mod not found.' }, 404);
    if (!row.paid) return json({ error: 'This mod is free.' }, 400);
    const expected = normalizeUnlockCode(row.unlock_code);
    if (!expected || given !== expected) {
      return json({ error: 'Wrong unlock code. Check the code we sent you after payment.' }, 403);
    }
    return json({ ok: true, download: row.download, host: row.host || 'Download' });
  }

  // Admin: update a mod (for example change it to a paid mod).
  if (path.startsWith('/api/mods/') && method === 'PUT') {
    const gate = await requireAdmin();
    if (gate.error) return gate.error;
    const id = decodeURIComponent(path.slice('/api/mods/'.length));
    if (!MOD_ID_RE.test(id)) return json({ error: 'Bad mod id.' }, 400);
    const existing = await db.prepare('SELECT * FROM mods WHERE id = ?').bind(id).first();
    if (!existing) return json({ error: 'Mod not found.' }, 404);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Bad request body.' }, 400);
    }
    const parsed = readModBody(body);
    if (parsed.error) return json({ error: parsed.error }, 400);
    const v = parsed.values;
    await db.batch([
      db
        .prepare(
          `UPDATE mods SET title = ?, category = ?, platform = ?, date = ?, cover = ?, descr = ?, download = ?, host = ?, post = ?, video = ?, password = ? WHERE id = ?`
        )
        .bind(v.title, v.category, v.platform, v.date, v.cover, v.desc, v.download, v.host, v.post || null, v.video || null, v.password, id),
      db
        .prepare('INSERT OR REPLACE INTO mod_extras (mod_id, paid, price, contact) VALUES (?, ?, ?, ?)')
        .bind(id, v.paid, v.price || null, v.contact || null),
      v.paid && v.unlockCode
        ? db.prepare('INSERT OR REPLACE INTO mod_unlock (mod_id, code) VALUES (?, ?)').bind(id, v.unlockCode)
        : db.prepare('DELETE FROM mod_unlock WHERE mod_id = ?').bind(id),
    ]);
    if (existing.cover !== v.cover && existing.cover && existing.cover.startsWith('/api/cover/')) {
      const oldKey = existing.cover.slice('/api/cover/'.length);
      if (COVER_KEY_RE.test(oldKey)) {
        try {
          await env.FILES.delete(oldKey);
        } catch {}
      }
    }
    const row = await db.prepare(`${SELECT_MODS} WHERE m.id = ?`).bind(id).first();
    return json({ ok: true, mod: rowToMod(row) });
  }

  // Admin (owner or second admin): delete a mod and its cover.
  if (path.startsWith('/api/mods/') && method === 'DELETE') {
    const gate = await requireAdmin();
    if (gate.error) return gate.error;
    const id = decodeURIComponent(path.slice('/api/mods/'.length));
    if (!MOD_ID_RE.test(id)) return json({ error: 'Bad mod id.' }, 400);
    const row = await db.prepare('SELECT * FROM mods WHERE id = ?').bind(id).first();
    if (!row) return json({ error: 'Mod not found.' }, 404);
    await db.batch([
      db.prepare('DELETE FROM mods WHERE id = ?').bind(id),
      db.prepare('DELETE FROM mod_extras WHERE mod_id = ?').bind(id),
      db.prepare('DELETE FROM mod_unlock WHERE mod_id = ?').bind(id),
    ]);
    if (row.cover && row.cover.startsWith('/api/cover/')) {
      const key = row.cover.slice('/api/cover/'.length);
      if (COVER_KEY_RE.test(key)) {
        try {
          await env.FILES.delete(key);
        } catch {}
      }
    }
    return json({ ok: true });
  }

  return json({ error: 'Not found.' }, 404);
}

async function serve(request, env) {
  // The asset handler maps clean URLs such as /admin to /admin.html.
  return env.ASSETS.fetch(request);
}

let authInstance;
let wrappedHandler;
let wrappedEnv;

export default {
  async fetch(request, env) {
    const configured = !!(env.APP_ORIGIN && env.FREEBUFF_CLIENT_ID);
    if (!configured) {
      const url = new URL(request.url);
      if (url.pathname.startsWith('/api/')) {
        return json({ error: 'Login is not configured yet. Deploy the site again.' }, 503);
      }
      return serve(request, env);
    }
    if (!authInstance || wrappedEnv !== env) {
      const baseUrl = env.APP_ORIGIN;
      authInstance = createFreebuffAuth({
        clientId: env.FREEBUFF_CLIENT_ID,
        issuer: env.FREEBUFF_ISSUER,
        baseUrl,
        allowInsecureLocalhost: /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(baseUrl),
      });
      const auth = authInstance;
      wrappedEnv = env;
      wrappedHandler = auth.wrap(async (req) => {
        const url = new URL(req.url);
        if (url.pathname.startsWith('/api/')) return handleApi(req, env, auth);
        return serve(req, env);
      });
    }
    return wrappedHandler(request, env);
  },
};
