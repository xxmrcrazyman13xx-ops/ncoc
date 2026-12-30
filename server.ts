import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_SITE_CONTENT,
  type OccasionThemeId,
  type SiteKVContent,
} from './src/data/defaultContent.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const BASE_DIR = process.cwd();
const DATA_DIR = path.resolve(BASE_DIR, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const KV_FILE = path.resolve(DATA_DIR, 'kv-store.json');
const ADMIN_HASH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const DAILY_VERSE_FILE = path.resolve(DATA_DIR, 'daily-verse.json');

const ALLOWED_THEMES: OccasionThemeId[] = [
  'sage',
  'womens-month',
  'christmas',
  'anniversary',
  'easter',
  'thanksgiving',
];

const ALLOWED_KV_KEYS = new Set<keyof SiteKVContent>([
  'theme',
  'brand',
  'nav',
  'hero',
  'background',
  'special',
  'services',
  'regularProgram',
  'pastors',
  'pastEvents',
  'upcomingEvents',
  'subordinates',
  'photos',
  'dailyVerse',
  'adsense',
  'donation',
  'location',
  'footer',
]);

function assertSafePath(target: string): void {
  if (!target.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Path outside allowed data directory');
  }
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    assertSafePath(filePath);
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath: string, value: unknown): void {
  assertSafePath(filePath);
  ensureDataDir();
  const tempPath = path.resolve(DATA_DIR, `${path.basename(filePath)}.${process.pid}.tmp`);
  assertSafePath(tempPath);
  fs.writeFileSync(tempPath, JSON.stringify(value, null, 2), 'utf-8');
  fs.renameSync(tempPath, filePath);
}

// Stored KV namespace (global server-side store) with safe nested defaults merge
function loadKVContent(): SiteKVContent {
  const stored = readJsonFile<Partial<SiteKVContent>>(KV_FILE, {});
  const merged: SiteKVContent = {
    ...DEFAULT_SITE_CONTENT,
    ...stored,
    theme: ALLOWED_THEMES.includes(stored.theme as OccasionThemeId)
      ? (stored.theme as OccasionThemeId)
      : DEFAULT_SITE_CONTENT.theme,
    brand: { ...DEFAULT_SITE_CONTENT.brand, ...(stored.brand || {}) },
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(stored.hero || {}) },
    background: { ...DEFAULT_SITE_CONTENT.background, ...(stored.background || {}) },
    special: { ...DEFAULT_SITE_CONTENT.special, ...(stored.special || {}) },
    services: { ...DEFAULT_SITE_CONTENT.services, ...(stored.services || {}) },
    regularProgram: {
      ...DEFAULT_SITE_CONTENT.regularProgram,
      ...(stored.regularProgram || {}),
    },
    pastors: { ...DEFAULT_SITE_CONTENT.pastors, ...(stored.pastors || {}) },
    pastEvents: { ...DEFAULT_SITE_CONTENT.pastEvents, ...(stored.pastEvents || {}) },
    upcomingEvents: {
      ...DEFAULT_SITE_CONTENT.upcomingEvents,
      ...(stored.upcomingEvents || {}),
    },
    subordinates: { ...DEFAULT_SITE_CONTENT.subordinates, ...(stored.subordinates || {}) },
    photos: { ...DEFAULT_SITE_CONTENT.photos, ...(stored.photos || {}) },
    dailyVerse: {
      ...DEFAULT_SITE_CONTENT.dailyVerse,
      ...(stored.dailyVerse || {}),
      pool:
        Array.isArray(stored.dailyVerse?.pool) && stored.dailyVerse.pool.length > 0
          ? stored.dailyVerse.pool
          : DEFAULT_SITE_CONTENT.dailyVerse.pool,
    },
    adsense: { ...DEFAULT_SITE_CONTENT.adsense, ...(stored.adsense || {}) },
    donation: {
      ...DEFAULT_SITE_CONTENT.donation,
      ...(stored.donation || {}),
      qrCodes: Array.isArray(stored.donation?.qrCodes)
        ? stored.donation.qrCodes
        : DEFAULT_SITE_CONTENT.donation.qrCodes,
    },
    location: {
      ...DEFAULT_SITE_CONTENT.location,
      ...(stored.location || {}),
      lat:
        typeof stored.location?.lat === 'number' && Number.isFinite(stored.location.lat)
          ? stored.location.lat
          : DEFAULT_SITE_CONTENT.location.lat,
      lng:
        typeof stored.location?.lng === 'number' && Number.isFinite(stored.location.lng)
          ? stored.location.lng
          : DEFAULT_SITE_CONTENT.location.lng,
      zoom:
        typeof stored.location?.zoom === 'number' && Number.isFinite(stored.location.zoom)
          ? Math.min(20, Math.max(10, Math.round(stored.location.zoom)))
          : DEFAULT_SITE_CONTENT.location.zoom,
    },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...(stored.footer || {}) },
  };

  // Auto-upgrade legacy heading abbreviation if still unmodified
  if (merged.special.sectionTitle.trim() === "What's Special About Noveleta COC") {
    merged.special.sectionTitle = "What's Special About Noveleta Church Of Christ";
  }

  // Strip "(KJV)" suffix cleanly from saved scripture references
  const stripKjv = (text: string): string => text.replace(/\s*\(KJV\)\s*/gi, ' ').trim();
  merged.footer = {
    ...merged.footer,
    permanentVerseRef: stripKjv(merged.footer.permanentVerseRef || ''),
  };
  merged.donation = {
    ...merged.donation,
    scripture: stripKjv(merged.donation.scripture || ''),
    methods: [],
  };
  merged.dailyVerse = {
    ...merged.dailyVerse,
    overrideRef: stripKjv(merged.dailyVerse.overrideRef || ''),
    pool: merged.dailyVerse.pool.map((v) => ({
      ...v,
      reference: stripKjv(v.reference || ''),
    })),
  };

  // Clear legacy placeholder text in QR account number
  merged.donation.qrCodes = merged.donation.qrCodes.map((qr) => ({
    ...qr,
    accountNumber:
      qr.accountNumber === 'Attach verified number in Developer Settings'
        ? ''
        : qr.accountNumber,
  }));

  // Remove legacy "(update exact street in dashboard)" hint from saved address
  const cleanAddress = (merged.location.address || '')
    .replace(/\s*\(update exact street in dashboard\)\s*/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  merged.location = {
    ...merged.location,
    address: cleanAddress || DEFAULT_SITE_CONTENT.location.address,
  };

  // Provide default translucent background photos when older KV records lack these fields
  if (merged.brand.sidebarBgImage === undefined) {
    merged.brand.sidebarBgImage = DEFAULT_SITE_CONTENT.brand.sidebarBgImage;
  }
  if (merged.pastors.bgImage === undefined) {
    merged.pastors.bgImage = DEFAULT_SITE_CONTENT.pastors.bgImage;
  }
  if (merged.footer.bgImage === undefined) {
    merged.footer.bgImage = DEFAULT_SITE_CONTENT.footer.bgImage;
  }

  return merged;
}

let kvState: SiteKVContent = loadKVContent();

// Daily Bible Verse cron-style rotation (Asia/Manila calendar date)
function getManilaDateKey(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()); // YYYY-MM-DD
}

interface StoredDailyVerse {
  date: string;
  index: number;
  text: string;
  reference: string;
  updatedAt: string;
}

function getOrRotateDailyVerse(forceDate?: string): StoredDailyVerse {
  const today = forceDate || getManilaDateKey();
  const stripKjv = (text: string): string => text.replace(/\s*\(KJV\)\s*/gi, ' ').trim();
  const pool =
    kvState.dailyVerse?.pool?.length > 0
      ? kvState.dailyVerse.pool
      : DEFAULT_SITE_CONTENT.dailyVerse.pool;

  if (
    kvState.dailyVerse?.overrideEnabled &&
    kvState.dailyVerse.overrideText.trim().length > 0
  ) {
    return {
      date: today,
      index: -1,
      text: kvState.dailyVerse.overrideText.trim(),
      reference: stripKjv(kvState.dailyVerse.overrideRef || '') || 'Daily Reflection',
      updatedAt: new Date().toISOString(),
    };
  }

  const saved = readJsonFile<StoredDailyVerse | null>(DAILY_VERSE_FILE, null);
  if (saved && saved.date === today && typeof saved.text === 'string') {
    const cleanedRef = stripKjv(saved.reference || '');
    if (cleanedRef !== saved.reference) {
      const updated = { ...saved, reference: cleanedRef };
      writeJsonAtomic(DAILY_VERSE_FILE, updated);
      return updated;
    }
    return saved;
  }

  // Deterministic day index so it advances smoothly every calendar day
  const [y, m, d] = today.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(y || 2026, (m || 1) - 1, d || 1) / 86400000);
  const idx = ((dayNumber % pool.length) + pool.length) % pool.length;
  const entry = pool[idx];

  const next: StoredDailyVerse = {
    date: today,
    index: idx,
    text: entry.text,
    reference: stripKjv(entry.reference || ''),
    updatedAt: new Date().toISOString(),
  };
  writeJsonAtomic(DAILY_VERSE_FILE, next);
  return next;
}

// Schedule a lightweight hourly check so the daily verse flips automatically at midnight Manila time
function scheduleDailyVerseCron(): void {
  getOrRotateDailyVerse();
  setInterval(() => {
    try {
      getOrRotateDailyVerse();
    } catch {
      // Ignore transient disk errors
    }
  }, 1000 * 60 * 60);
}

interface AdminHashRecord {
  salt: string;
  hash: string;
  updatedAt: string;
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, useSalt, 64).toString('hex');
  return { salt: useSalt, hash: derived };
}

function verifySecretConstantTime(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf-8');
  const b = Buffer.from(expected, 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyPasswordHash(input: string, record: AdminHashRecord): boolean {
  const { hash } = hashPassword(input, record.salt);
  return verifySecretConstantTime(hash, record.hash);
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function getClaimedAdmin(): AdminHashRecord | null {
  const rec = readJsonFile<AdminHashRecord | null>(ADMIN_HASH_FILE, null);
  if (rec && typeof rec.salt === 'string' && typeof rec.hash === 'string') {
    return rec;
  }
  return null;
}

// In-memory session token map (never stored in browser localStorage)
const activeTokens = new Map<string, number>();
const TOKEN_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

function issueToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeTokens.set(token, Date.now() + TOKEN_TTL_MS);
  return token;
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const expiresAt = activeTokens.get(token);
  if (!expiresAt || expiresAt < Date.now()) {
    activeTokens.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  next();
}

// Basic recursive sanitizer rejecting prototype pollution keys and unsafe URLs
function sanitizeValue(input: unknown, depth = 0): unknown {
  if (depth > 8) return '';
  if (typeof input === 'string') return input;
  if (typeof input === 'number' || typeof input === 'boolean') return input;
  if (input === null) return null;
  if (Array.isArray(input)) {
    return input.slice(0, 100).map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (
        (k === 'image' ||
          k === 'src' ||
          k === 'visionImage' ||
          k === 'missionImage' ||
          k === 'sidebarBgImage' ||
          k === 'bgImage' ||
          k === 'logoUrl' ||
          k === 'qrImage' ||
          k === 'facebookUrl' ||
          k === 'googleMapsUrl') &&
        typeof v === 'string'
      ) {
        const trimmed = v.trim();
        if (
          trimmed &&
          !trimmed.startsWith('/') &&
          !trimmed.startsWith('https://') &&
          !trimmed.startsWith('http://')
        ) {
          out[k] = '';
          continue;
        }
      }
      out[k] = sanitizeValue(v, depth + 1);
    }
    return out;
  }
  return '';
}

function detectImageExtension(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: '.png', mime: 'image/png' };
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return { ext: '.gif', mime: 'image/gif' };
  }
  // WEBP (RIFF....WEBP)
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB max decoded image size

async function startServer(): Promise<void> {
  ensureDataDir();
  scheduleDailyVerseCron();

  const app = express();
  app.use('/api/admin/upload', express.json({ limit: '8mb' }));
  app.use(express.json({ limit: '1mb' }));

  // Serve uploaded church photos safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: true,
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Public KV read
  app.get('/api/content', (_req, res) => {
    res.json({ content: kvState });
  });

  // Public Daily Bible Verse (cron-rotated daily)
  app.get('/api/daily-verse', (_req, res) => {
    const verse = getOrRotateDailyVerse();
    res.json({
      enabled: kvState.dailyVerse.enabled,
      label: kvState.dailyVerse.label,
      verse,
    });
  });

  // Protected image upload endpoint (writes verified PNG/JPEG/WEBP/GIF to data/uploads/)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl.trim()
    );
    if (!match) {
      res
        .status(400)
        .json({ error: 'Please upload a valid PNG, JPG, WEBP, or GIF image.' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
      return;
    }

    const detected = detectImageExtension(buffer);
    if (!detected) {
      res
        .status(400)
        .json({ error: 'File contents do not match a supported image format.' });
      return;
    }

    const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    ensureDataDir();
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${filename}`, mime: detected.mime });
  });

  // Admin auth status
  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = getEnvAdminPassword().length > 0;
    const claimed = getClaimedAdmin() !== null;
    res.json({
      envConfigured,
      claimed,
      needsFirstRunSetup: !envConfigured && !claimed,
    });
  });

  // One-time first-run password setup (locked once claimed or when ADMIN_PASSWORD env is set)
  app.post('/api/admin/setup', (req, res) => {
    if (getEnvAdminPassword().length > 0) {
      res.status(409).json({
        error: 'Dashboard password is already configured via ADMIN_PASSWORD secret.',
      });
      return;
    }
    if (getClaimedAdmin() !== null) {
      res.status(409).json({ error: 'Dashboard password has already been set.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }

    const hashed = hashPassword(password);
    writeJsonAtomic(ADMIN_HASH_FILE, {
      salt: hashed.salt,
      hash: hashed.hash,
      updatedAt: new Date().toISOString(),
    });

    const token = issueToken();
    res.status(201).json({ token });
  });

  // Admin sign in
  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter the dashboard password.' });
      return;
    }

    const envPw = getEnvAdminPassword();
    if (envPw.length > 0) {
      if (!verifySecretConstantTime(password, envPw)) {
        res.status(401).json({ error: 'Incorrect password.' });
        return;
      }
      res.json({ token: issueToken() });
      return;
    }

    const claimed = getClaimedAdmin();
    if (!claimed) {
      res.status(409).json({
        error: 'No dashboard password is set yet. Please complete first-run setup.',
      });
      return;
    }

    if (!verifyPasswordHash(password, claimed)) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    res.json({ token: issueToken() });
  });

  // Admin logout
  app.post('/api/admin/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) activeTokens.delete(token);
    res.json({ ok: true });
  });

  // Protected KV update for a single namespace key
  app.put('/api/kv/:key', requireAdmin, (req, res) => {
    const key = req.params.key as keyof SiteKVContent;
    if (!ALLOWED_KV_KEYS.has(key)) {
      res.status(400).json({ error: `Unknown KV key: ${String(req.params.key)}` });
      return;
    }

    if (key === 'theme') {
      const themeVal = req.body?.value;
      if (!ALLOWED_THEMES.includes(themeVal)) {
        res.status(400).json({ error: 'Invalid occasion theme selected.' });
        return;
      }
      kvState = { ...kvState, theme: themeVal };
    } else {
      const cleanVal = sanitizeValue(req.body?.value);
      kvState = {
        ...kvState,
        [key]: cleanVal,
      } as SiteKVContent;
    }

    writeJsonAtomic(KV_FILE, kvState);
    res.json({ ok: true, content: kvState });
  });

  // Protected KV bulk update
  app.post('/api/kv/bulk', requireAdmin, (req, res) => {
    const updates = req.body?.content;
    if (!updates || typeof updates !== 'object') {
      res.status(400).json({ error: 'Invalid content payload.' });
      return;
    }

    const next = { ...kvState };
    for (const [k, v] of Object.entries(updates as Record<string, unknown>)) {
      const key = k as keyof SiteKVContent;
      if (!ALLOWED_KV_KEYS.has(key)) continue;
      if (key === 'theme') {
        if (ALLOWED_THEMES.includes(v as OccasionThemeId)) {
          next.theme = v as OccasionThemeId;
        }
      } else {
        (next as Record<string, unknown>)[key] = sanitizeValue(v);
      }
    }

    kvState = next;
    writeJsonAtomic(KV_FILE, kvState);
    res.json({ ok: true, content: kvState });
  });

  // Protected reset to defaults
  app.post('/api/kv/reset', requireAdmin, (_req, res) => {
    kvState = structuredClone(DEFAULT_SITE_CONTENT);
    writeJsonAtomic(KV_FILE, kvState);
    res.json({ ok: true, content: kvState });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(BASE_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Noveleta Church Of Christ server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
