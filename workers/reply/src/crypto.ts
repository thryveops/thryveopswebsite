const enc = new TextEncoder();
const dec = new TextDecoder();

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function randomHex(bytes = 16): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToHex(buf: ArrayBuffer | Uint8Array): string {
  const arr = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function base64UrlEncodeBytes(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecodeToBytes(input: string): Uint8Array | null {
  if (!input) return null;
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

export function base64UrlEncodeString(input: string): string {
  return base64UrlEncodeBytes(enc.encode(input));
}

export function base64UrlDecodeString(input: string): string | null {
  const bytes = base64UrlDecodeToBytes(input);
  if (!bytes) return null;
  try {
    return dec.decode(bytes);
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return bytesToHex(sig);
}

export async function hmacSha256Base64Url(secret: string, message: string): Promise<string> {
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return base64UrlEncodeBytes(new Uint8Array(sig));
}

export async function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null,
  secrets: string | string[],
): Promise<boolean> {
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const providedHex = signatureHeader.slice('sha256='.length).toLowerCase();
  const candidates = (Array.isArray(secrets) ? secrets : [secrets]).filter(
    (s): s is string => typeof s === 'string' && s.length > 0,
  );
  if (candidates.length === 0) return false;

  for (const secret of candidates) {
    const expectedHex = await hmacSha256Hex(secret, rawBody);
    if (timingSafeEqual(providedHex, expectedHex)) {
      return true;
    }
  }
  return false;
}

export async function parseSignedRequest(
  signedRequest: string,
  secrets: string[],
): Promise<Record<string, unknown> | null> {
  if (!signedRequest || !signedRequest.includes('.')) return null;
  const parts = signedRequest.split('.');
  if (parts.length !== 2) return null;
  const [encodedSig, encodedPayload] = parts;
  if (!encodedSig || !encodedPayload) return null;

  const candidates = secrets.filter((s) => s.length > 0);
  if (candidates.length === 0) return null;

  let matched = false;
  for (const secret of candidates) {
    const expected = await hmacSha256Base64Url(secret, encodedPayload);
    if (timingSafeEqual(encodedSig, expected)) {
      matched = true;
      break;
    }
  }
  if (!matched) return null;

  const jsonText = base64UrlDecodeString(encodedPayload);
  if (!jsonText) return null;
  try {
    const parsed = JSON.parse(jsonText) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const rec = parsed as Record<string, unknown>;
    if (typeof rec.algorithm === 'string' && rec.algorithm.toUpperCase() !== 'HMAC-SHA256') {
      return null;
    }
    return rec;
  } catch {
    return null;
  }
}

const PBKDF2_ITERATIONS = 100_000;

export async function hashPassword(password: string): Promise<string> {
  const saltHex = randomHex(16);
  const saltBytes = hexToBytes(saltHex);
  if (!saltBytes) throw new Error('Failed to generate salt');
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${saltHex}$${bytesToHex(derived)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  if (!Number.isFinite(iterations) || iterations <= 0 || !expectedHex) return false;
  const saltBytes = hexToBytes(saltHex);
  if (!saltBytes) return false;

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  return timingSafeEqual(bytesToHex(derived), expectedHex.toLowerCase());
}

export async function signToken(
  payload: Record<string, unknown>,
  secret: string,
): Promise<string> {
  const encodedPayload = base64UrlEncodeString(JSON.stringify(payload));
  const sig = await hmacSha256Base64Url(secret, encodedPayload);
  return `${encodedPayload}.${sig}`;
}

export async function verifyToken<T extends Record<string, unknown>>(
  token: string | null | undefined,
  secret: string,
): Promise<T | null> {
  if (!token || !secret || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expected = await hmacSha256Base64Url(secret, encodedPayload);
  if (!timingSafeEqual(sig, expected)) return null;

  const decoded = base64UrlDecodeString(encodedPayload);
  if (!decoded) return null;
  try {
    const parsed = JSON.parse(decoded) as T;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function deriveAesGcmKey(masterSecret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    enc.encode(`thryveops-reply:aes-gcm:v1:${masterSecret}`),
  );
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
}

export async function encryptSecret(plaintext: string, masterSecret: string): Promise<string> {
  if (!plaintext || !masterSecret || plaintext.startsWith('enc:v1:')) {
    return plaintext;
  }
  const key = await deriveAesGcmKey(masterSecret);
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plaintext),
  );
  return `enc:v1:${base64UrlEncodeBytes(iv)}.${base64UrlEncodeBytes(new Uint8Array(cipherBuf))}`;
}

export async function decryptSecret(stored: string, masterSecret: string): Promise<string> {
  if (!stored || !stored.startsWith('enc:v1:')) {
    return stored;
  }
  if (!masterSecret) {
    return '';
  }
  const body = stored.slice('enc:v1:'.length);
  const dot = body.indexOf('.');
  if (dot <= 0) return '';
  const iv = base64UrlDecodeToBytes(body.slice(0, dot));
  const cipher = base64UrlDecodeToBytes(body.slice(dot + 1));
  if (!iv || iv.length !== 12 || !cipher || cipher.length === 0) return '';
  try {
    const key = await deriveAesGcmKey(masterSecret);
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipher,
    );
    return dec.decode(plainBuf);
  } catch {
    return '';
  }
}
