import { decryptSecret, encryptSecret } from './crypto';
import type {
  ActivityLogEntry,
  ConnectedIgAccount,
  DeletionReceipt,
  Env,
  UserRecord,
} from './types';

const MAX_LOG_ENTRIES = 50;
const DELETION_RECEIPT_TTL_SEC = 90 * 24 * 60 * 60;

export function getStore(env: Env): KVNamespace | undefined {
  return env.APP_KV ?? env.DEDUP_KV;
}

function userEmailKey(email: string): string {
  return `user:email:${email.trim().toLowerCase()}`;
}

function userIdKey(id: string): string {
  return `user:id:${id}`;
}

function igAccountKey(igUserId: string): string {
  return `ig_account:${igUserId}`;
}

function igAsidKey(appScopedId: string): string {
  return `ig_asid:${appScopedId}`;
}

function igLogKey(igUserId: string): string {
  return `ig_log:${igUserId}`;
}

function deletionKey(code: string): string {
  return `deletion:${code}`;
}

export async function getUserById(
  store: KVNamespace | undefined,
  id: string,
): Promise<UserRecord | null> {
  if (!store || !id) return null;
  const raw = await store.get(userIdKey(id));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserRecord;
  } catch {
    return null;
  }
}

export async function getUserByEmail(
  store: KVNamespace | undefined,
  email: string,
): Promise<UserRecord | null> {
  if (!store || !email) return null;
  const userId = await store.get(userEmailKey(email));
  if (!userId) return null;
  return getUserById(store, userId);
}

export async function saveUser(store: KVNamespace, user: UserRecord): Promise<void> {
  const normalized: UserRecord = {
    ...user,
    email: user.email.trim().toLowerCase(),
    connectedIgUserIds: Array.from(new Set(user.connectedIgUserIds)),
  };
  await Promise.all([
    store.put(userIdKey(normalized.id), JSON.stringify(normalized)),
    store.put(userEmailKey(normalized.email), normalized.id),
  ]);
}

export async function getIgAccount(
  store: KVNamespace | undefined,
  igUserId: string,
  encryptionSecret?: string,
): Promise<ConnectedIgAccount | null> {
  if (!store || !igUserId) return null;
  const raw = await store.get(igAccountKey(igUserId));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ConnectedIgAccount;
    if (encryptionSecret && parsed.accessToken?.startsWith('enc:v1:')) {
      parsed.accessToken = await decryptSecret(parsed.accessToken, encryptionSecret);
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function saveIgAccount(
  store: KVNamespace,
  account: ConnectedIgAccount,
  encryptionSecret?: string,
): Promise<void> {
  const toStore: ConnectedIgAccount =
    encryptionSecret && account.accessToken
      ? {
          ...account,
          accessToken: await encryptSecret(account.accessToken, encryptionSecret),
        }
      : account;
  const ops: Array<Promise<void>> = [
    store.put(igAccountKey(toStore.igUserId), JSON.stringify(toStore)),
  ];
  if (toStore.appScopedId && toStore.appScopedId !== toStore.igUserId) {
    ops.push(store.put(igAsidKey(toStore.appScopedId), toStore.igUserId));
  }
  await Promise.all(ops);
}

export async function listUserIgAccounts(
  store: KVNamespace | undefined,
  user: UserRecord,
  encryptionSecret?: string,
): Promise<ConnectedIgAccount[]> {
  if (!store || user.connectedIgUserIds.length === 0) return [];
  const results = await Promise.all(
    user.connectedIgUserIds.map((id) => getIgAccount(store, id, encryptionSecret)),
  );
  return results.filter((a): a is ConnectedIgAccount => a !== null);
}

export async function deleteIgAccountByAnyId(
  store: KVNamespace | undefined,
  anyId: string,
): Promise<number> {
  if (!store || !anyId) return 0;

  let canonicalId = anyId;
  let account = await getIgAccount(store, canonicalId);
  if (!account) {
    const mapped = await store.get(igAsidKey(anyId));
    if (mapped) {
      canonicalId = mapped;
      account = await getIgAccount(store, canonicalId);
    }
  }

  if (!account) {
    // Clean up any dangling app-scoped index entry if present
    await store.delete(igAsidKey(anyId));
    return 0;
  }

  const deletions: Array<Promise<void>> = [
    store.delete(igAccountKey(account.igUserId)),
    store.delete(igLogKey(account.igUserId)),
  ];
  if (account.appScopedId) {
    deletions.push(store.delete(igAsidKey(account.appScopedId)));
  }
  if (anyId !== account.igUserId && anyId !== account.appScopedId) {
    deletions.push(store.delete(igAsidKey(anyId)));
  }
  await Promise.all(deletions);

  const owner = await getUserById(store, account.ownerUserId);
  if (owner) {
    owner.connectedIgUserIds = owner.connectedIgUserIds.filter(
      (id) => id !== account!.igUserId,
    );
    await saveUser(store, owner);
  }

  return 1;
}

export async function getActivityLog(
  store: KVNamespace | undefined,
  igUserId: string,
): Promise<ActivityLogEntry[]> {
  if (!store || !igUserId) return [];
  const raw = await store.get(igLogKey(igUserId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ActivityLogEntry[]) : [];
  } catch {
    return [];
  }
}

export async function appendActivityLog(
  store: KVNamespace | undefined,
  entry: ActivityLogEntry,
): Promise<void> {
  if (!store || !entry.igUserId) return;
  const existing = await getActivityLog(store, entry.igUserId);
  const next = [entry, ...existing].slice(0, MAX_LOG_ENTRIES);
  await store.put(igLogKey(entry.igUserId), JSON.stringify(next));
}

export async function saveDeletionReceipt(
  store: KVNamespace | undefined,
  receipt: DeletionReceipt,
): Promise<void> {
  if (!store) return;
  await store.put(deletionKey(receipt.code), JSON.stringify(receipt), {
    expirationTtl: DELETION_RECEIPT_TTL_SEC,
  });
}

export async function getDeletionReceipt(
  store: KVNamespace | undefined,
  code: string,
): Promise<DeletionReceipt | null> {
  if (!store || !code) return null;
  const raw = await store.get(deletionKey(code));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DeletionReceipt;
  } catch {
    return null;
  }
}

export async function revokeSessionJti(
  store: KVNamespace | undefined,
  jti: string,
  ttlSec: number,
): Promise<void> {
  if (!store || !jti) return;
  await store.put(`revoked_jti:${jti}`, '1', {
    expirationTtl: Math.max(60, Math.ceil(ttlSec)),
  });
}

export async function isSessionJtiRevoked(
  store: KVNamespace | undefined,
  jti: string,
): Promise<boolean> {
  if (!store || !jti) return false;
  return Boolean(await store.get(`revoked_jti:${jti}`));
}

export async function consumeRateLimit(
  store: KVNamespace | undefined,
  bucketKey: string,
  limit: number,
  windowSec: number,
): Promise<{ allowed: boolean; count: number; retryAfterSec: number }> {
  if (!store) return { allowed: true, count: 0, retryAfterSec: 0 };
  const nowSec = Math.floor(Date.now() / 1000);
  const windowId = Math.floor(nowSec / windowSec);
  const key = `rl:${bucketKey}:${windowId}`;
  const currentRaw = await store.get(key);
  const current = currentRaw ? Number.parseInt(currentRaw, 10) : 0;
  const safeCurrent = Number.isFinite(current) && current > 0 ? current : 0;
  const next = safeCurrent + 1;
  const retryAfterSec = Math.max(1, (windowId + 1) * windowSec - nowSec);
  if (next > limit) {
    return { allowed: false, count: safeCurrent, retryAfterSec };
  }
  await store.put(key, String(next), { expirationTtl: windowSec + 60 });
  return { allowed: true, count: next, retryAfterSec };
}
