import { randomHex } from './crypto';
import { INSTAGRAM_API_BASE } from './instagram';
import { appendActivityLog, getIgAccount, getStore } from './store';
import type {
  AutomationRule,
  Env,
  ResourceEntry,
  WebhookPayload,
} from './types';

const CACHE_TTL_MS = 5 * 60 * 1000;
const DEDUP_TTL_SEC = 24 * 60 * 60;
const UNLOCK_PREFIX = 'UNLOCK:';

export const PUBLIC_REPLIES = [
  'just sent it over to your DM',
  'sent it to your DMs',
  'just DMd it to you',
  'check your DMs, just sent it over',
  'just dropped it in your DMs',
  'sent it over, check your message requests if you dont see it',
  'just sent the link to your DM',
  'should be in your DMs now',
];

const resourcesCache = new Map<string, { fetchedAt: number; items: ResourceEntry[] }>();

export function resetResourcesCache(): void {
  resourcesCache.clear();
}

export async function loadResources(
  resourcesUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ResourceEntry[]> {
  const cached = resourcesCache.get(resourcesUrl);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.items;
  }

  const res = await fetchImpl(resourcesUrl, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch resources (${res.status}) from ${resourcesUrl}`);
  }
  const data = (await res.json()) as { resources?: ResourceEntry[] };
  const items = Array.isArray(data.resources) ? data.resources : [];
  resourcesCache.set(resourcesUrl, { fetchedAt: Date.now(), items });
  return items;
}

export function matchResourceKeyword(
  commentText: string,
  resources: ResourceEntry[],
): ResourceEntry | null {
  const normalized = commentText.trim();
  if (!normalized) return null;

  for (const item of resources) {
    const escaped = item.keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(normalized)) {
      return item;
    }
  }
  return null;
}

function matchRuleKeyword(
  text: string,
  rules: AutomationRule[],
): AutomationRule | null {
  const normalized = text.trim();
  if (!normalized) return null;

  for (const rule of rules) {
    if (!rule.enabled) continue;
    const escaped = rule.keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(normalized)) {
      return rule;
    }
  }
  return null;
}

interface DispatchConfig {
  igUserId?: string;
  handle: string;
  apiBase: string;
  accountId: string;
  accessToken: string;
  dedupPrefix: string;
  logEnabled: boolean;
}

async function igRequest(
  cfg: DispatchConfig,
  path: string,
  init: RequestInit = {},
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  const base = cfg.apiBase.replace(/\/$/, '');
  const url = `${base}/${path.replace(/^\//, '')}`;
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${cfg.accessToken}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetchImpl(url, { ...init, headers });
}

async function logMetaError(op: string, res: Response): Promise<string> {
  let detail = '';
  try {
    detail = await res.text();
  } catch {
    // ignore body read errors
  }
  console.error(`[thryveops-reply] ${op} failed (${res.status}): ${detail}`);
  return `HTTP ${res.status}`;
}

async function sendPrivateReply(
  cfg: DispatchConfig,
  commentId: string,
  rule: AutomationRule,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  const accountId = cfg.accountId || 'me';

  if (!rule.followGate) {
    const templateRes = await igRequest(
      cfg,
      `${accountId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({
          recipient: { comment_id: commentId },
          message: {
            attachment: {
              type: 'template',
              payload: {
                template_type: 'button',
                text: `Here's the ${rule.title} prompt:`,
                buttons: [{ type: 'web_url', title: 'Open Prompt', url: rule.url }],
              },
            },
          },
        }),
      },
      fetchImpl,
    );
    if (templateRes.ok) return true;
    await logMetaError('sendPrivateReply(direct:button)', templateRes);

    const textRes = await igRequest(
      cfg,
      `${accountId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({
          recipient: { comment_id: commentId },
          message: {
            text: `Here's the ${rule.title} prompt: ${rule.url}`,
          },
        }),
      },
      fetchImpl,
    );
    if (!textRes.ok) {
      await logMetaError('sendPrivateReply(direct:text)', textRes);
      return false;
    }
    return true;
  }

  const promptText = `Hey! Make sure you're following @${cfg.handle}, then tap below to unlock "${rule.title}"`;
  const payload = `${UNLOCK_PREFIX}${rule.slug}`;

  const templateRes = await igRequest(
    cfg,
    `${accountId}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({
        recipient: { comment_id: commentId },
        message: {
          attachment: {
            type: 'template',
            payload: {
              template_type: 'button',
              text: promptText,
              buttons: [{ type: 'postback', title: "I'm following", payload }],
            },
          },
        },
      }),
    },
    fetchImpl,
  );
  if (templateRes.ok) return true;
  await logMetaError('sendPrivateReply(gate:button)', templateRes);

  const qrRes = await igRequest(
    cfg,
    `${accountId}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({
        recipient: { comment_id: commentId },
        message: {
          text: promptText,
          quick_replies: [
            { content_type: 'text', title: "I'm following", payload },
          ],
        },
      }),
    },
    fetchImpl,
  );
  if (qrRes.ok) return true;
  await logMetaError('sendPrivateReply(gate:quick_replies)', qrRes);

  const textRes = await igRequest(
    cfg,
    `${accountId}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({
        recipient: { comment_id: commentId },
        message: {
          text: `Hey! Make sure you're following @${cfg.handle}, then reply "${rule.keyword}" here to unlock "${rule.title}"`,
        },
      }),
    },
    fetchImpl,
  );
  if (!textRes.ok) {
    await logMetaError('sendPrivateReply(gate:text)', textRes);
    return false;
  }
  return true;
}

async function sendPublicCommentReply(
  cfg: DispatchConfig,
  commentId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  const message = PUBLIC_REPLIES[Math.floor(Math.random() * PUBLIC_REPLIES.length)];
  const res = await igRequest(
    cfg,
    `${commentId}/replies`,
    {
      method: 'POST',
      body: JSON.stringify({ message }),
    },
    fetchImpl,
  );
  if (!res.ok) {
    await logMetaError('sendPublicCommentReply', res);
    return false;
  }
  return true;
}

async function checkIsFollower(
  cfg: DispatchConfig,
  igsid: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  const res = await igRequest(
    cfg,
    `${igsid}?fields=is_user_follow_business`,
    { method: 'GET' },
    fetchImpl,
  );
  if (!res.ok) {
    await logMetaError('checkIsFollower', res);
    return false;
  }
  const data = (await res.json()) as { is_user_follow_business?: boolean };
  return data.is_user_follow_business === true;
}

async function sendUnlockResponse(
  cfg: DispatchConfig,
  senderId: string,
  rule: AutomationRule,
  isFollower: boolean,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  const accountId = cfg.accountId || 'me';

  if (isFollower) {
    const res = await igRequest(
      cfg,
      `${accountId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({
          recipient: { id: senderId },
          message: {
            attachment: {
              type: 'template',
              payload: {
                template_type: 'button',
                text: `Unlocked! Grab "${rule.title}" here:`,
                buttons: [{ type: 'web_url', title: 'Open Prompt', url: rule.url }],
              },
            },
          },
        }),
      },
      fetchImpl,
    );
    if (res.ok) return true;
    await logMetaError('sendUnlockResponse(unlocked:button)', res);

    const textRes = await igRequest(
      cfg,
      `${accountId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({
          recipient: { id: senderId },
          message: {
            text: `Unlocked! Grab "${rule.title}" here: ${rule.url}`,
          },
        }),
      },
      fetchImpl,
    );
    if (!textRes.ok) {
      await logMetaError('sendUnlockResponse(unlocked:text)', textRes);
      return false;
    }
    return true;
  }

  const nudgeText = `Looks like you aren't following @${cfg.handle} yet — hit Follow and tap below to unlock it!`;
  const payload = `${UNLOCK_PREFIX}${rule.slug}`;

  const res = await igRequest(
    cfg,
    `${accountId}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({
        recipient: { id: senderId },
        message: {
          attachment: {
            type: 'template',
            payload: {
              template_type: 'button',
              text: nudgeText,
              buttons: [
                {
                  type: 'postback',
                  title: "I'm following",
                  payload,
                },
              ],
            },
          },
        },
      }),
    },
    fetchImpl,
  );
  if (res.ok) return true;
  await logMetaError('sendUnlockResponse(nudge:button)', res);

  const qrRes = await igRequest(
    cfg,
    `${accountId}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({
        recipient: { id: senderId },
        message: {
          text: nudgeText,
          quick_replies: [{ content_type: 'text', title: "I'm following", payload }],
        },
      }),
    },
    fetchImpl,
  );
  if (qrRes.ok) return true;
  await logMetaError('sendUnlockResponse(nudge:quick_replies)', qrRes);

  const textRes = await igRequest(
    cfg,
    `${accountId}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({
        recipient: { id: senderId },
        message: {
          text: `Looks like you aren't following @${cfg.handle} yet — hit Follow and reply "${rule.keyword}" here to unlock it!`,
        },
      }),
    },
    fetchImpl,
  );
  if (!textRes.ok) {
    await logMetaError('sendUnlockResponse(nudge:text)', textRes);
    return false;
  }
  return true;
}

function resourceToRule(
  item: ResourceEntry,
  followGate: boolean,
  publicReply: boolean,
): AutomationRule {
  return {
    id: item.slug,
    slug: item.slug,
    keyword: item.keyword,
    title: item.title,
    url: item.url,
    followGate,
    publicReply,
    enabled: true,
    createdAt: '',
  };
}

async function resolveEntryConfig(
  entryId: string | undefined,
  env: Env,
  fetchImpl: typeof fetch,
): Promise<{ cfg: DispatchConfig; rules: AutomationRule[] } | null> {
  const store = getStore(env);

  if (entryId && store) {
    const tokenSecret =
      env.TOKEN_ENCRYPTION_KEY ||
      env.SESSION_SECRET ||
      env.INSTAGRAM_APP_SECRET ||
      env.META_APP_SECRET ||
      env.WEBHOOK_VERIFY_TOKEN;
    const account = await getIgAccount(store, entryId, tokenSecret);
    if (account) {
      const manualRules = Array.isArray(account.rules) ? account.rules : [];
      const seenKeywords = new Set(manualRules.map((r) => r.keyword.trim().toLowerCase()));
      const combined: AutomationRule[] = [...manualRules];

      if (account.resourcesFeedUrl) {
        try {
          const feedItems = await loadResources(account.resourcesFeedUrl, fetchImpl);
          for (const item of feedItems) {
            const key = item.keyword.trim().toLowerCase();
            if (!seenKeywords.has(key)) {
              seenKeywords.add(key);
              combined.push(resourceToRule(item, true, true));
            }
          }
        } catch (err) {
          console.error(`[thryveops-reply] feed fetch failed for ${account.igUserId}:`, err);
        }
      }

      const apiBase = account.apiBase || INSTAGRAM_API_BASE;
      const isGraphFb = apiBase.includes('graph.facebook.com');
      return {
        cfg: {
          igUserId: account.igUserId,
          handle: account.username,
          apiBase,
          accountId: isGraphFb ? account.igUserId : 'me',
          accessToken: account.accessToken,
          dedupPrefix: `comment:${account.igUserId}:`,
          logEnabled: true,
        },
        rules: combined,
      };
    }
  }

  // Legacy single-tenant fallback
  if (env.IG_ACCESS_TOKEN && env.RESOURCES_URL) {
    const items = await loadResources(env.RESOURCES_URL, fetchImpl);
    const followGate = env.FOLLOW_GATE_ENABLED !== 'false';
    const publicReply = env.PUBLIC_REPLY_ENABLED === 'true';
    return {
      cfg: {
        handle: env.IG_HANDLE,
        apiBase: env.IG_API_BASE || 'https://graph.facebook.com/v22.0',
        accountId: env.IG_ACCOUNT_ID || 'me',
        accessToken: env.IG_ACCESS_TOKEN,
        dedupPrefix: 'comment:',
        logEnabled: false,
      },
      rules: items.map((item) => resourceToRule(item, followGate, publicReply)),
    };
  }

  return null;
}

export async function processWebhookPayload(
  payload: WebhookPayload,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<{ handledComments: number; handledUnlocks: number }> {
  if (payload.object !== 'instagram' || !Array.isArray(payload.entry)) {
    return { handledComments: 0, handledUnlocks: 0 };
  }

  const store = getStore(env);
  let handledComments = 0;
  let handledUnlocks = 0;
  const diagEntries: Array<Record<string, unknown>> = [];

  for (const entry of payload.entry) {
    const resolved = await resolveEntryConfig(entry.id, env, fetchImpl);
    diagEntries.push({
      id: entry.id ?? null,
      resolved: Boolean(resolved),
      changesFields: (entry.changes ?? []).map((c) => c.field ?? null),
      messaging: (entry.messaging ?? []).map((m) => ({
        hasPostback: Boolean(m.postback),
        postbackPayload: m.postback?.payload ?? null,
        hasMessage: Boolean(m.message),
        hasQuickReply: Boolean(m.message?.quick_reply),
        isEcho: Boolean(m.message?.is_echo),
        isDeleted: Boolean(m.message?.is_deleted),
        senderMatchesEntry: Boolean(entry.id && m.sender?.id === entry.id),
      })),
    });
    if (!resolved) continue;
    const { cfg, rules } = resolved;

    // 1. Comment triggers -> Private Reply (with optional Follow-to-Unlock + public reply)
    for (const change of entry.changes ?? []) {
      if (change.field !== 'comments' || !change.value) continue;
      const { id: commentId, text, from, media } = change.value;
      if (!commentId || !text) continue;

      if (
        (from?.username && from.username.toLowerCase() === cfg.handle.toLowerCase()) ||
        (from?.id && entry.id && from.id === entry.id)
      ) {
        continue;
      }

      const matched = matchRuleKeyword(text, rules);
      if (!matched) continue;

      const dedupKey = `${cfg.dedupPrefix}${media?.id ?? 'm'}:${from?.id ?? commentId}:${matched.slug}`;
      if (store) {
        const alreadySent = await store.get(dedupKey);
        if (alreadySent) continue;
      }

      const sent = await sendPrivateReply(cfg, commentId, matched, fetchImpl);
      if (!sent) {
        if (cfg.logEnabled && cfg.igUserId) {
          await appendActivityLog(store, {
            id: randomHex(6),
            igUserId: cfg.igUserId,
            type: 'error',
            keyword: matched.keyword,
            actor: from?.username ? `@${from.username}` : from?.id,
            status: 'failed',
            detail: 'Private Reply rejected by Meta API',
            timestamp: new Date().toISOString(),
          });
        }
        continue;
      }

      if (store) {
        await store.put(dedupKey, '1', { expirationTtl: DEDUP_TTL_SEC });
      }
      let publicReplied = false;
      if (matched.publicReply) {
        publicReplied = await sendPublicCommentReply(cfg, commentId, fetchImpl);
      }
      if (cfg.logEnabled && cfg.igUserId) {
        await appendActivityLog(store, {
          id: randomHex(6),
          igUserId: cfg.igUserId,
          type: 'comment',
          keyword: matched.keyword,
          actor: from?.username ? `@${from.username}` : from?.id,
          status: publicReplied ? 'dm_and_reply_sent' : 'dm_sent',
          detail: matched.followGate ? 'Sent Follow-to-Unlock Private Reply' : 'Sent direct link Private Reply',
          timestamp: new Date().toISOString(),
        });
      }
      handledComments++;
    }

    // 2. Follow-to-Unlock postback, quick_reply, or direct keyword DM
    for (const event of entry.messaging ?? []) {
      if (event.message?.is_echo || event.message?.is_deleted) continue;
      const senderId = event.sender?.id;
      if (!senderId || (entry.id && senderId === entry.id)) continue;

      const rawPayload =
        event.postback?.payload ?? event.message?.quick_reply?.payload ?? null;

      let rule: AutomationRule | null = null;
      if (rawPayload && rawPayload.startsWith(UNLOCK_PREFIX)) {
        const slug = rawPayload.slice(UNLOCK_PREFIX.length);
        rule = rules.find((r) => r.enabled && r.slug === slug) ?? null;
      } else if (event.message?.text) {
        rule = matchRuleKeyword(event.message.text, rules);
      }

      if (!rule) continue;

      const isFollower = !rule.followGate
        ? true
        : await checkIsFollower(cfg, senderId, fetchImpl);

      const ok = await sendUnlockResponse(cfg, senderId, rule, isFollower, fetchImpl);
      if (cfg.logEnabled && cfg.igUserId) {
        await appendActivityLog(store, {
          id: randomHex(6),
          igUserId: cfg.igUserId,
          type: !ok ? 'error' : isFollower ? 'unlock' : 'nudge',
          keyword: rule.keyword,
          actor: senderId,
          status: !ok ? 'failed' : isFollower ? 'unlocked' : 'follow_nudge',
          detail: !ok
            ? 'Unlock reply rejected by Meta API'
            : isFollower
              ? 'Verified follower and sent resource URL'
              : 'Prompted user to follow before unlocking',
          timestamp: new Date().toISOString(),
        });
      }
      handledUnlocks++;
    }
  }

  if (diagEntries.length > 0) {
    const diag = {
      ts: new Date().toISOString(),
      object: payload.object ?? null,
      handledComments,
      handledUnlocks,
      entries: diagEntries,
    };
    console.log('[thryveops-reply] webhook_diag', JSON.stringify(diag));
  }

  return { handledComments, handledUnlocks };
}
