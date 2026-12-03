import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const indexPath = path.join(__dirname, 'index.html');
const srcDir = path.join(__dirname, 'src');
const AUTH_FILE_PATH = path.resolve(__dirname, '.kg-workspace-auth.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const ALLOWED_ROLES = new Set(['admin', 'collector']);

// Server-side in-memory Bearer token session store.
const workspaceSessions = new Map();

app.use(express.json({ limit: '64kb' }));

app.use(
  '/src',
  express.static(srcDir, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.js')) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      }
    }
  })
);

function normalizeRole(raw) {
  const role = String(raw || '').trim().toLowerCase();
  return ALLOWED_ROLES.has(role) ? role : null;
}

function getEnvAccessCode(role) {
  const key = role === 'admin' ? 'ADMIN_ACCESS_CODE' : 'COLLECTOR_ACCESS_CODE';
  return String(process.env[key] || '').trim();
}

function readAuthStore() {
  try {
    if (!fs.existsSync(AUTH_FILE_PATH)) return {};
    const raw = fs.readFileSync(AUTH_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAuthStore(data) {
  const tmpPath = `${AUTH_FILE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmpPath, AUTH_FILE_PATH);
}

function hashPasscode(passcode, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(passcode), salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyScryptHash(passcode, record) {
  if (!record || !record.salt || !record.hash) return false;
  const derived = crypto.scryptSync(String(passcode), String(record.salt), 64);
  const stored = Buffer.from(String(record.hash), 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function verifyPlainTimingSafe(entered, expected) {
  const a = crypto.createHash('sha256').update(String(entered)).digest();
  const b = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(a, b);
}

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [token, session] of workspaceSessions.entries()) {
    if (!session || session.expiresAt <= now) {
      workspaceSessions.delete(token);
    }
  }
}

function issueWorkspaceSession(role, label) {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  const cleanLabel = String(label || (role === 'admin' ? 'Administrator' : 'Question Collector')).trim().slice(0, 40);
  workspaceSessions.set(token, {
    role,
    label: cleanLabel,
    expiresAt: Date.now() + SESSION_TTL_MS
  });
  return { token, role, label: cleanLabel };
}

function extractBearerToken(req) {
  const header = String(req.headers.authorization || '');
  const match = /^Bearer\s+([a-f0-9]+)$/i.exec(header.trim());
  return match ? match[1] : '';
}

app.get('/api/config', (_req, res) => {
  res.json({
    supabaseUrl: process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ''
  });
});

app.get('/api/workspace-auth/status', (req, res) => {
  const role = normalizeRole(req.query.role);
  if (!role) return res.status(400).json({ ok: false, error: 'Invalid workspace role.' });

  const envCode = getEnvAccessCode(role);
  if (envCode) {
    return res.json({
      ok: true,
      role,
      configured: true,
      canClaim: false,
      mode: 'env',
      label: role === 'admin' ? 'Administrator' : 'Question Collector'
    });
  }

  const store = readAuthStore();
  const existing = store[role];
  if (existing && existing.hash && existing.salt) {
    return res.json({
      ok: true,
      role,
      configured: true,
      canClaim: false,
      mode: 'claimed',
      label: existing.label || (role === 'admin' ? 'Administrator' : 'Question Collector')
    });
  }

  return res.json({
    ok: true,
    role,
    configured: false,
    canClaim: true,
    mode: 'first_run',
    label: ''
  });
});

app.post('/api/workspace-auth/claim', (req, res) => {
  const role = normalizeRole(req.body?.role);
  const passcode = String(req.body?.passcode || '').trim();
  const label = String(req.body?.label || '').trim();
  if (!role) return res.status(400).json({ ok: false, error: 'Invalid workspace role.' });
  if (passcode.length < 6) {
    return res.status(400).json({ ok: false, error: 'Passcode must be at least 6 characters long.' });
  }
  if (getEnvAccessCode(role)) {
    return res.status(403).json({ ok: false, error: 'Workspace passcode is already managed by server configuration.' });
  }

  const store = readAuthStore();
  if (store[role]?.hash) {
    return res.status(409).json({ ok: false, error: 'Workspace passcode is already claimed. Sign in instead.' });
  }

  const { salt, hash } = hashPasscode(passcode);
  const finalLabel = label || (role === 'admin' ? 'Lead Administrator' : 'Lead Collector');
  store[role] = {
    salt,
    hash,
    label: finalLabel,
    claimedAt: new Date().toISOString()
  };
  writeAuthStore(store);

  const session = issueWorkspaceSession(role, finalLabel);
  return res.status(201).json({ ok: true, ...session });
});

app.post('/api/workspace-auth/login', (req, res) => {
  const role = normalizeRole(req.body?.role);
  const passcode = String(req.body?.passcode || '').trim();
  if (!role) return res.status(400).json({ ok: false, error: 'Invalid workspace role.' });
  if (!passcode) return res.status(400).json({ ok: false, error: 'Enter your workspace passcode.' });

  const envCode = getEnvAccessCode(role);
  if (envCode) {
    if (!verifyPlainTimingSafe(passcode, envCode)) {
      return res.status(401).json({ ok: false, error: 'Incorrect workspace passcode.' });
    }
    const session = issueWorkspaceSession(role, role === 'admin' ? 'Administrator' : 'Question Collector');
    return res.json({ ok: true, ...session });
  }

  const store = readAuthStore();
  const record = store[role];
  if (!record?.hash) {
    return res.status(404).json({ ok: false, error: 'Workspace passcode has not been set up yet.' });
  }
  if (!verifyScryptHash(passcode, record)) {
    return res.status(401).json({ ok: false, error: 'Incorrect workspace passcode.' });
  }

  const session = issueWorkspaceSession(role, record.label);
  return res.json({ ok: true, ...session });
});

app.get('/api/workspace-auth/verify', (req, res) => {
  pruneExpiredSessions();
  const role = normalizeRole(req.query.role);
  const token = extractBearerToken(req);
  if (!role || !token) {
    return res.status(401).json({ ok: false, authenticated: false });
  }
  const session = workspaceSessions.get(token);
  if (!session || session.role !== role || session.expiresAt <= Date.now()) {
    return res.status(401).json({ ok: false, authenticated: false });
  }
  return res.json({ ok: true, authenticated: true, role: session.role, label: session.label });
});

app.post('/api/workspace-auth/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) workspaceSessions.delete(token);
  return res.json({ ok: true });
});

app.get(['/', '/index.html', '/admin', '/admin/*', '/collector', '/collector/*'], (_req, res) => {
  res.sendFile(indexPath);
});

app.use((_req, res) => {
  res.sendFile(indexPath);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`KG JAMB STUDY server listening on http://0.0.0.0:${PORT}`);
});
