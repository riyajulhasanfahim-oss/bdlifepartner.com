import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Non-secret admin identity email (configurable via ADMIN_EMAIL env var)
const DEFAULT_ADMIN_EMAIL = 'ceodnsenterprise@gmail.com';
function getAdminEmail(): string {
  const configured = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  return configured || DEFAULT_ADMIN_EMAIL;
}

// Ephemeral HMAC signing secret (process.env override or cryptographically random 32-byte fallback)
const SESSION_SIGNING_SECRET =
  (process.env.ADMIN_SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

interface SaltedHash {
  salt: string;
  hash: string;
}

// One-time in-memory claimed fallback hashes (used ONLY when env vars are unset in preview)
let claimedPasswordHash: SaltedHash | null = null;
let claimedSecurityCodeHash: SaltedHash | null = null;

// Revoked session jti set (in-memory)
const revokedTokens = new Set<string>();

interface PaymentMethodRecord {
  id: string;
  name: string;
  labelBn: string;
  accountNumber: string;
  accountType: string;
  instructionsBn?: string;
  instructionsEn?: string;
  isActive: boolean;
}

const DATA_DIR = path.resolve(__dirname, 'data');
const PAYMENT_METHODS_FILE = path.resolve(DATA_DIR, 'payment-methods.json');

const DEFAULT_PAYMENT_METHODS: PaymentMethodRecord[] = [
  {
    id: 'bkash',
    name: 'bKash',
    labelBn: 'বিকাশ',
    accountNumber: '01700-000000',
    accountType: 'Personal (Send Money)',
    instructionsBn: 'উপরের বিকাশ নম্বরে Send Money করে নিচে TrxID ও আপনার নম্বর দিন।',
    instructionsEn: 'Send Money to the bKash number above and enter your TrxID below.',
    isActive: true,
  },
  {
    id: 'nagad',
    name: 'Nagad',
    labelBn: 'নগদ',
    accountNumber: '01800-000000',
    accountType: 'Personal (Send Money)',
    instructionsBn: 'উপরের নগদ নম্বরে Send Money করে নিচে TrxID ও আপনার নম্বর দিন।',
    instructionsEn: 'Send Money to the Nagad number above and enter your TrxID below.',
    isActive: true,
  },
  {
    id: 'rocket',
    name: 'Rocket',
    labelBn: 'রকেট',
    accountNumber: '01900-000000',
    accountType: 'Personal (Send Money)',
    instructionsBn: 'উপরের রকেট নম্বরে Send Money করে নিচে TrxID ও আপনার নম্বর দিন।',
    instructionsEn: 'Send Money to the Rocket number above and enter your TrxID below.',
    isActive: true,
  },
];

function sanitizePaymentMethods(input: unknown): PaymentMethodRecord[] | null {
  if (!Array.isArray(input) || input.length > 20) return null;
  const cleaned: PaymentMethodRecord[] = [];
  const seenIds = new Set<string>();

  for (const raw of input) {
    if (!raw || typeof raw !== 'object') return null;
    const item = raw as Record<string, unknown>;
    const idRaw = typeof item.id === 'string' ? item.id.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim().slice(0, 40) : '';
    const labelBn = typeof item.labelBn === 'string' ? item.labelBn.trim().slice(0, 40) : name;
    const accountNumber =
      typeof item.accountNumber === 'string' ? item.accountNumber.trim().slice(0, 40) : '';
    const accountType =
      typeof item.accountType === 'string'
        ? item.accountType.trim().slice(0, 60)
        : 'Personal (Send Money)';
    const instructionsBn =
      typeof item.instructionsBn === 'string' ? item.instructionsBn.trim().slice(0, 200) : '';
    const instructionsEn =
      typeof item.instructionsEn === 'string' ? item.instructionsEn.trim().slice(0, 200) : '';
    const isActive = Boolean(item.isActive);

    if (name.length < 2 || accountNumber.length < 4) return null;
    const safeId =
      (idRaw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) ||
        name.toLowerCase().replace(/[^a-z0-9]/g, '') ||
        `pm_${cleaned.length + 1}`);
    if (seenIds.has(safeId)) continue;
    seenIds.add(safeId);

    cleaned.push({
      id: safeId,
      name,
      labelBn: labelBn || name,
      accountNumber,
      accountType: accountType || 'Personal (Send Money)',
      instructionsBn,
      instructionsEn,
      isActive,
    });
  }
  return cleaned;
}

function readPaymentMethods(): PaymentMethodRecord[] {
  try {
    if (fs.existsSync(PAYMENT_METHODS_FILE)) {
      const raw = fs.readFileSync(PAYMENT_METHODS_FILE, 'utf8');
      const parsed = sanitizePaymentMethods(JSON.parse(raw));
      if (parsed && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('Could not read payment methods file, using defaults:', err);
  }
  return DEFAULT_PAYMENT_METHODS;
}

function writePaymentMethods(methods: PaymentMethodRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(PAYMENT_METHODS_FILE, JSON.stringify(methods, null, 2), 'utf8');
}

// Simple per-IP rate limiter for admin authentication endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 25;

function checkRateLimit(req: Request, res: Response): boolean {
  const ip =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
      : '') ||
    req.socket.remoteAddress ||
    'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  bucket.count += 1;
  if (bucket.count > RATE_MAX_ATTEMPTS) {
    res.status(429).json({
      ok: false,
      error: 'Too many authentication attempts. Please try again later.',
    });
    return false;
  }
  return true;
}

function hashSecret(plain: string): SaltedHash {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifySaltedHash(plain: string, stored: SaltedHash): boolean {
  const derived = crypto.scryptSync(plain, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Still execute constant-time compare against self to keep timing uniform
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function hasEnvAdminCredentials(): boolean {
  return Boolean(
    (process.env.ADMIN_PASSWORD || '').trim() &&
      (process.env.ADMIN_SECURITY_CODE || '').trim(),
  );
}

function isAdminConfigured(): boolean {
  return hasEnvAdminCredentials() || Boolean(claimedPasswordHash && claimedSecurityCodeHash);
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  if (envPass) {
    return timingSafeStringEqual(candidate, envPass);
  }
  if (claimedPasswordHash) {
    return verifySaltedHash(candidate, claimedPasswordHash);
  }
  return false;
}

function verifyAdminSecurityCode(candidate: string): boolean {
  const envCode = (process.env.ADMIN_SECURITY_CODE || '').trim();
  if (envCode) {
    return timingSafeStringEqual(candidate.trim(), envCode);
  }
  if (claimedSecurityCodeHash) {
    return verifySaltedHash(candidate.trim(), claimedSecurityCodeHash);
  }
  return false;
}

interface SignedPayload {
  email: string;
  purpose: 'admin_step2' | 'admin_session';
  jti: string;
  exp: number;
}

function signToken(payload: SignedPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string, expectedPurpose: SignedPayload['purpose']): SignedPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');

  if (!timingSafeStringEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedPayload;
    if (
      !parsed ||
      parsed.purpose !== expectedPurpose ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp ||
      !parsed.jti ||
      revokedTokens.has(parsed.jti)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Check whether server-side admin credentials are configured or awaiting one-time claim
  app.get('/api/admin/status', (_req, res) => {
    res.json({
      configured: isAdminConfigured(),
      envConfigured: hasEnvAdminCredentials(),
    });
  });

  // Step 1: Verify Admin Email & Password; returns step-2 challenge token or signals non-admin user login
  app.post('/api/admin/login-step1', (req, res) => {
    if (!checkRateLimit(req, res)) return;

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ ok: false, isAdminCandidate: false, error: 'Missing credentials.' });
      return;
    }

    // Any email other than the designated Admin email proceeds to normal User Panel login
    if (email !== getAdminEmail()) {
      res.json({ ok: false, isAdminCandidate: false });
      return;
    }

    // If secrets are not yet configured and not yet claimed, prompt inline one-time secure setup
    if (!isAdminConfigured()) {
      res.json({
        ok: true,
        isAdminCandidate: true,
        needsSetup: true,
      });
      return;
    }

    if (!verifyAdminPassword(password)) {
      res.status(401).json({
        ok: false,
        isAdminCandidate: true,
        error: 'Invalid admin password.',
      });
      return;
    }

    const challengeToken = signToken({
      email,
      purpose: 'admin_step2',
      jti: crypto.randomBytes(16).toString('hex'),
      exp: Date.now() + 5 * 60 * 1000, // 5 minutes
    });

    res.json({
      ok: true,
      isAdminCandidate: true,
      requiresSecurityCode: true,
      challengeToken,
    });
  });

  // One-time first-run claim when env secrets are unset (locks permanently after claim or when env vars exist)
  app.post('/api/admin/claim', (req, res) => {
    if (!checkRateLimit(req, res)) return;

    if (isAdminConfigured()) {
      res.status(409).json({
        ok: false,
        error: 'Admin credentials are already configured.',
      });
      return;
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const securityCode =
      typeof req.body?.securityCode === 'string' ? req.body.securityCode.trim() : '';

    if (email !== getAdminEmail()) {
      res.status(403).json({ ok: false, error: 'Unauthorized admin email.' });
      return;
    }
    if (password.length < 8 || securityCode.length < 6) {
      res.status(400).json({
        ok: false,
        error: 'Password (min 8 chars) and Security Code (min 6 chars) are required.',
      });
      return;
    }

    claimedPasswordHash = hashSecret(password);
    claimedSecurityCodeHash = hashSecret(securityCode);

    const adminToken = signToken({
      email,
      purpose: 'admin_session',
      jti: crypto.randomBytes(16).toString('hex'),
      exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
    });

    res.json({
      ok: true,
      adminToken,
      email,
    });
  });

  // Step 2: Verify Security Code against challenge token -> issue Admin Session Bearer token
  app.post('/api/admin/verify-code', (req, res) => {
    if (!checkRateLimit(req, res)) return;

    const challengeToken =
      typeof req.body?.challengeToken === 'string' ? req.body.challengeToken.trim() : '';
    const securityCode =
      typeof req.body?.securityCode === 'string' ? req.body.securityCode.trim() : '';

    const challenge = verifyToken(challengeToken, 'admin_step2');
    if (!challenge || challenge.email !== getAdminEmail()) {
      res.status(401).json({
        ok: false,
        error: 'Verification session expired. Please sign in again.',
      });
      return;
    }

    if (!securityCode || !verifyAdminSecurityCode(securityCode)) {
      res.status(401).json({
        ok: false,
        error: 'Invalid security code.',
      });
      return;
    }

    // Consume step-2 challenge token so it cannot be replayed
    revokedTokens.add(challenge.jti);

    const adminToken = signToken({
      email: challenge.email,
      purpose: 'admin_session',
      jti: crypto.randomBytes(16).toString('hex'),
      exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
    });

    res.json({
      ok: true,
      adminToken,
      email: challenge.email,
    });
  });

  // Verify active Admin Bearer session
  app.get('/api/admin/session', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = verifyToken(token, 'admin_session');
    if (!session) {
      res.status(401).json({ ok: false });
      return;
    }
    res.json({ ok: true, email: session.email });
  });

  // Revoke Admin Bearer session on logout
  app.post('/api/admin/logout', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = verifyToken(token, 'admin_session');
    if (session) {
      revokedTokens.add(session.jti);
    }
    res.json({ ok: true });
  });

  // Public read: configured payment methods & numbers for package checkout
  app.get('/api/payment-methods', (_req, res) => {
    res.json({ ok: true, methods: readPaymentMethods() });
  });

  // Admin-only write: add/edit/toggle/delete payment methods & numbers
  app.put('/api/admin/payment-methods', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = verifyToken(token, 'admin_session');
    if (!session) {
      res.status(401).json({ ok: false, error: 'Unauthorized admin session.' });
      return;
    }

    const cleaned = sanitizePaymentMethods(req.body?.methods);
    if (!cleaned) {
      res.status(400).json({ ok: false, error: 'Invalid payment methods payload.' });
      return;
    }

    try {
      writePaymentMethods(cleaned);
      res.json({ ok: true, methods: cleaned });
    } catch (err) {
      console.error('Failed to persist payment methods:', err);
      res.status(500).json({ ok: false, error: 'Failed to save payment methods.' });
    }
  });

  // Mount Vite middleware in dev or serve built SPA assets in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('App build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`bdlifepartner server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
