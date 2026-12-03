// Pure authentication, validation, password strength, salted hashing,
// and account-scoped storage key helpers for KG JAMB STUDY.

export function normalizeUsername(raw = '') {
  return String(raw || '').trim().toLowerCase();
}

export function normalizeEmail(raw = '') {
  return String(raw || '').trim().toLowerCase();
}

export function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
}

export function isValidUsername(username = '') {
  return /^[a-z0-9_]{3,20}$/.test(normalizeUsername(username));
}

export function evaluatePasswordStrength(password = '') {
  const pw = String(password || '');
  const checks = {
    length: pw.length >= 8,
    minLength: pw.length >= 6,
    upperLower: /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    numberOrSymbol: /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw)
  };
  let score = 0;
  if (checks.minLength) score += 1;
  if (checks.length) score += 1;
  if (checks.upperLower) score += 1;
  if (checks.numberOrSymbol) score += 1;

  let label = 'Too short';
  if (pw.length >= 6) {
    if (score >= 4) label = 'Strong';
    else if (score === 3) label = 'Good';
    else if (score === 2) label = 'Fair';
    else label = 'Weak';
  }
  return { score, label, checks };
}

export function validateSignupInput(input = {}) {
  const fullName = String(input.fullName || '').trim();
  const username = normalizeUsername(input.username);
  const email = normalizeEmail(input.email);
  const password = String(input.password || '');
  const confirmPassword = String(input.confirmPassword ?? '');
  const targetUtmeRaw = Number(input.targetUtme ?? 280);
  const targetUtme = Number.isFinite(targetUtmeRaw)
    ? Math.min(400, Math.max(120, Math.round(targetUtmeRaw)))
    : 280;
  const avatarKey = String(input.avatarKey || 'avatar_bear').trim() || 'avatar_bear';

  if (fullName.length < 2) {
    return { ok: false, error: 'Enter your full name (at least 2 characters).' };
  }
  if (!isValidUsername(username)) {
    return { ok: false, error: 'Username must be 3–20 lowercase letters, numbers, or underscores.' };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters long.' };
  }
  if (confirmPassword !== password) {
    return { ok: false, error: 'Passwords do not match. Re-enter both fields identically.' };
  }
  return {
    ok: true,
    normalized: { fullName, username, email, password, targetUtme, avatarKey }
  };
}

export function validateLoginInput(input = {}) {
  const identifier = String(input.identifier || '').trim().toLowerCase();
  const password = String(input.password || '');
  if (!identifier) {
    return { ok: false, error: 'Enter your email address or username.' };
  }
  if (!password) {
    return { ok: false, error: 'Enter your password.' };
  }
  return { ok: true, identifier, password };
}

export function generateSaltHex(bytes = 12) {
  const arr = new Uint8Array(bytes);
  if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fallbackHash(str) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

export async function hashPassword(password, salt) {
  const secret = `${salt}:${String(password || '')}`;
  if (globalThis.crypto?.subtle && typeof TextEncoder !== 'undefined') {
    try {
      const enc = new TextEncoder();
      const keyMaterial = await globalThis.crypto.subtle.importKey(
        'raw',
        enc.encode(String(password || '')),
        { name: 'PBKDF2' },
        false,
        ['deriveBits']
      );
      const bits = await globalThis.crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: enc.encode(String(salt || '')),
          iterations: 50000,
          hash: 'SHA-256'
        },
        keyMaterial,
        256
      );
      return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
    } catch {
      // Fall back to SHA-256 / deterministic hash if subtle PBKDF2 fails in restricted context.
    }
  }
  return fallbackHash(secret);
}

export function sanitizePublicAccount(account) {
  if (!account || typeof account !== 'object') return null;
  const { passwordHash: _ph, salt: _s, ...pub } = account;
  return pub;
}

export function checkUsernameAvailabilityPure(accountsList = [], rawUsername = '') {
  const username = normalizeUsername(rawUsername);
  if (!isValidUsername(username)) {
    return { available: false, reason: 'Use 3–20 lowercase letters, numbers, or underscores.' };
  }
  const taken = (Array.isArray(accountsList) ? accountsList : []).some(
    (a) => normalizeUsername(a?.username) === username
  );
  return taken
    ? { available: false, reason: `@${username} is already taken on this device.` }
    : { available: true, reason: `@${username} is available.` };
}

export async function registerAccountPure(accountsList = [], input = {}) {
  const accounts = Array.isArray(accountsList) ? [...accountsList] : [];
  const check = validateSignupInput(input);
  if (!check.ok) return { ok: false, error: check.error };

  const { fullName, username, email, password, targetUtme, avatarKey } = check.normalized;
  if (accounts.some((a) => normalizeUsername(a?.username) === username)) {
    return { ok: false, error: `Username @${username} is already registered.` };
  }
  if (accounts.some((a) => normalizeEmail(a?.email) === email)) {
    return { ok: false, error: 'An account with this email already exists. Try signing in.' };
  }

  const salt = generateSaltHex();
  const passwordHash = await hashPassword(password, salt);
  const id = 'acct_' + generateSaltHex(8);
  const now = new Date().toISOString();

  const record = {
    id,
    full_name: fullName,
    username,
    email,
    role: 'student',
    membership_type: 'Student',
    avatar_key: avatarKey,
    target_utme: targetUtme,
    salt,
    passwordHash,
    created_at: now,
    last_login_at: now
  };

  return {
    ok: true,
    account: sanitizePublicAccount(record),
    accounts: [record, ...accounts]
  };
}

export async function authenticateAccountPure(accountsList = [], input = {}) {
  const accounts = Array.isArray(accountsList) ? [...accountsList] : [];
  const check = validateLoginInput(input);
  if (!check.ok) return { ok: false, error: check.error };

  const idNorm = check.identifier.replace(/^@/, '');
  const idx = accounts.findIndex(
    (a) => normalizeEmail(a?.email) === idNorm || normalizeUsername(a?.username) === idNorm
  );
  if (idx < 0) {
    return { ok: false, error: 'No account matches that email or username on this device.' };
  }

  const found = accounts[idx];
  const candidateHash = await hashPassword(check.password, found.salt);
  if (candidateHash !== found.passwordHash) {
    return { ok: false, error: 'Incorrect password. Please try again or reset your password.' };
  }

  const updated = { ...found, last_login_at: new Date().toISOString() };
  accounts[idx] = updated;

  return {
    ok: true,
    account: sanitizePublicAccount(updated),
    accounts
  };
}

export async function resetPasswordPure(accountsList = [], input = {}) {
  const accounts = Array.isArray(accountsList) ? [...accountsList] : [];
  const username = normalizeUsername(input.username).replace(/^@/, '');
  const email = normalizeEmail(input.email);
  const newPassword = String(input.newPassword || '');
  const confirmPassword = String(input.confirmPassword ?? '');

  if (!isValidUsername(username) || !isValidEmail(email)) {
    return { ok: false, error: 'Enter both your registered username and email address.' };
  }
  if (newPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters long.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'New passwords do not match.' };
  }

  const idx = accounts.findIndex(
    (a) => normalizeUsername(a?.username) === username && normalizeEmail(a?.email) === email
  );
  if (idx < 0) {
    return { ok: false, error: 'Username and email combination was not found.' };
  }

  const newSalt = generateSaltHex();
  const newHash = await hashPassword(newPassword, newSalt);
  const updated = {
    ...accounts[idx],
    salt: newSalt,
    passwordHash: newHash,
    updated_at: new Date().toISOString()
  };
  accounts[idx] = updated;

  return {
    ok: true,
    account: sanitizePublicAccount(updated),
    accounts
  };
}

export function storageKeyForUser(baseKey, accountId = 'local-student') {
  const id = String(accountId || 'local-student').trim();
  if (!id || id === 'local-student' || id === 'guest') return baseKey;
  return `${baseKey}__${id}`;
}
