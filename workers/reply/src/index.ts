import {
  hashPassword,
  parseSignedRequest,
  randomHex,
  signToken,
  timingSafeEqual,
  verifyMetaSignature,
  verifyPassword,
  verifyToken,
} from './crypto';
import {
  buildInstagramAuthorizeUrl,
  DEFAULT_SUBSCRIBED_FIELDS,
  exchangeInstagramCode,
  getAppOrigin,
  isOAuthConfigured,
  isUnifiedLoginConfigured,
  refreshInstagramToken,
  subscribeAccountWebhooks,
  unsubscribeAccountWebhooks,
} from './instagram';
import {
  consumeRateLimit,
  deleteIgAccountByAnyId,
  getActivityLog,
  getDeletionReceipt,
  getIgAccount,
  getStore,
  getUserByEmail,
  getUserById,
  isSessionJtiRevoked,
  listUserIgAccounts,
  revokeSessionJti,
  saveDeletionReceipt,
  saveIgAccount,
  saveUser,
} from './store';
import type {
  ActivityLogEntry,
  AutomationRule,
  ConnectedIgAccount,
  DeletionReceipt,
  Env,
  UserRecord,
  WebhookPayload,
} from './types';
import {
  type DashboardView,
  renderAuthPage,
  renderDashboardPage,
  renderDataDeletionPage,
  renderDeletionStatusPage,
  renderLandingPage,
  renderPrivacyPage,
  renderTermsPage,
} from './ui';
import {
  loadResources,
  matchResourceKeyword,
  processWebhookPayload,
  PUBLIC_REPLIES,
  resetResourcesCache,
} from './webhook';

export type { Env };
export {
  PUBLIC_REPLIES,
  matchResourceKeyword,
  processWebhookPayload,
  resetResourcesCache,
  verifyMetaSignature,
};

const SESSION_COOKIE = 'tr_session';
const OAUTH_STATE_COOKIE = 'tr_ig_state';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

function htmlResponse(
  html: string,
  status = 200,
  extraHeaders?: HeadersInit,
  noStore = false,
): Response {
  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' https: data:; form-action 'self'; frame-ancestors 'none'; base-uri 'self'",
  );
  if (noStore) {
    headers.set('Cache-Control', 'no-store');
  }
  return new Response(html, { status, headers });
}

function redirect(location: string, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(extraHeaders);
  headers.set('Location', location);
  return new Response(null, { status: 302, headers });
}

function parseCookies(cookieHeader: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function isSecureRequest(request: Request): boolean {
  return new URL(request.url).protocol === 'https:';
}

function buildCookie(
  name: string,
  value: string,
  maxAgeSec: number,
  secure: boolean,
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function getSessionSecret(env: Env): string {
  return env.SESSION_SECRET || env.INSTAGRAM_APP_SECRET || env.META_APP_SECRET || env.WEBHOOK_VERIFY_TOKEN;
}

function getTokenEncryptionSecret(env: Env): string {
  return env.TOKEN_ENCRYPTION_KEY || getSessionSecret(env);
}

function getClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP')?.trim();
  if (cfIp) return cfIp;
  const fwd = request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim();
  return fwd || 'unknown';
}

function isSameOriginPost(request: Request, env: Env): boolean {
  const fetchSite = request.headers.get('Sec-Fetch-Site')?.toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return false;
  }
  const origin = request.headers.get('Origin');
  if (origin) {
    const reqOrigin = new URL(request.url).origin;
    const appOrigin = getAppOrigin(env);
    if (origin !== reqOrigin && origin !== appOrigin) {
      return false;
    }
  }
  return true;
}

function getMetaSecrets(env: Env): string[] {
  return [env.INSTAGRAM_APP_SECRET, env.META_APP_SECRET].filter(
    (s): s is string => typeof s === 'string' && s.length > 0,
  );
}

function sanitizeHttpUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function slugifyKeyword(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || `rule-${randomHex(3)}`
  );
}

async function getSessionUser(request: Request, env: Env): Promise<UserRecord | null> {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const payload = await verifyToken<{ uid: string; jti?: string; exp: number }>(
    token,
    getSessionSecret(env),
  );
  if (!payload || typeof payload.uid !== 'string') return null;
  const store = getStore(env);
  if (payload.jti && (await isSessionJtiRevoked(store, payload.jti))) {
    return null;
  }
  return getUserById(store, payload.uid);
}

async function ensureReviewerAccount(env: Env): Promise<UserRecord | null> {
  const store = getStore(env);
  if (!store || !env.REVIEWER_EMAIL || !env.REVIEWER_PASSWORD) return null;
  const email = env.REVIEWER_EMAIL.trim().toLowerCase();
  const existing = await getUserByEmail(store, email);
  if (existing) return existing;
  const user: UserRecord = {
    id: `reviewer-${randomHex(6)}`,
    email,
    name: 'Meta App Reviewer',
    passwordHash: await hashPassword(env.REVIEWER_PASSWORD),
    connectedIgUserIds: [],
    createdAt: new Date().toISOString(),
  };
  await saveUser(store, user);
  return user;
}

async function readSignedRequestParam(request: Request): Promise<string | null> {
  const ct = (request.headers.get('Content-Type') || '').toLowerCase();
  if (ct.includes('multipart/form-data') || ct.includes('application/x-www-form-urlencoded')) {
    const form = await request.formData();
    const val = form.get('signed_request');
    return typeof val === 'string' ? val : null;
  }
  const text = await request.text();
  const params = new URLSearchParams(text);
  return params.get('signed_request');
}

function flashFromQuery(url: URL): { kind: 'ok' | 'err'; text: string } | undefined {
  const msg = url.searchParams.get('msg');
  const err = url.searchParams.get('err');
  if (msg) {
    const map: Record<string, string> = {
      connected: 'Instagram account connected and webhooks configured.',
      connected_no_sub:
        'Instagram account connected, but automatic webhook subscription returned an error. Click "Resubscribe webhooks" after verifying Meta App webhook settings.',
      disconnected: 'Instagram account disconnected and stored tokens removed.',
      resubscribed: 'Webhook subscriptions updated (comments, messages, messaging_postbacks).',
      refreshed: 'Long-lived Instagram access token refreshed.',
      rule_added: 'Keyword automation rule added.',
      rule_updated: 'Keyword automation rule updated.',
      rule_deleted: 'Keyword automation rule deleted.',
      feed_saved: 'Resource JSON feed URL saved.',
    };
    return { kind: 'ok', text: map[msg] ?? msg };
  }
  if (err) {
    return { kind: 'err', text: err };
  }
  return undefined;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;
    const store = getStore(env);
    const secure = isSecureRequest(request);

    // --- Public marketing & legal pages ---
    if (method === 'GET' && pathname === '/') {
      const user = await getSessionUser(request, env);
      return htmlResponse(renderLandingPage(env, user));
    }
    if (method === 'GET' && (pathname === '/privacy' || pathname === '/privacy/')) {
      const user = await getSessionUser(request, env);
      return htmlResponse(renderPrivacyPage(env, user));
    }
    if (method === 'GET' && (pathname === '/terms' || pathname === '/terms/')) {
      const user = await getSessionUser(request, env);
      return htmlResponse(renderTermsPage(env, user));
    }
    if (method === 'GET' && (pathname === '/data-deletion' || pathname === '/data-deletion/')) {
      const user = await getSessionUser(request, env);
      return htmlResponse(renderDataDeletionPage(env, user));
    }
    if (method === 'GET' && pathname === '/data-deletion-status') {
      const code = url.searchParams.get('code') || url.searchParams.get('id') || '';
      const receipt = code ? await getDeletionReceipt(store, code) : null;
      return htmlResponse(renderDeletionStatusPage(env, code, receipt));
    }

    // --- Authentication ---
    if (method === 'GET' && pathname === '/signup') {
      const user = await getSessionUser(request, env);
      if (user) return redirect('/app');
      return htmlResponse(renderAuthPage(env, 'signup'), 200, undefined, true);
    }
    if (method === 'POST' && pathname === '/signup') {
      if (!isSameOriginPost(request, env)) {
        return new Response('Forbidden: cross-origin POST rejected', { status: 403 });
      }
      if (!store) return htmlResponse(renderAuthPage(env, 'signup', 'Storage is not configured.'), 500, undefined, true);
      const form = await request.formData();
      if (String(form.get('company_website') ?? '').trim().length > 0) {
        return htmlResponse(renderAuthPage(env, 'signup', 'Unable to process signup.'), 400, undefined, true);
      }
      const ip = getClientIp(request);
      const ipLimit = await consumeRateLimit(store, `signup_ip:${ip}`, 5, 3600);
      if (!ipLimit.allowed) {
        return htmlResponse(
          renderAuthPage(env, 'signup', 'Too many signup attempts. Please try again later.'),
          429,
          { 'Retry-After': String(ipLimit.retryAfterSec) },
          true,
        );
      }
      const day = new Date().toISOString().slice(0, 10);
      const dayLimit = await consumeRateLimit(store, `signup_day:${day}`, 50, 86400);
      if (!dayLimit.allowed) {
        return htmlResponse(
          renderAuthPage(env, 'signup', 'Daily signup limit reached. Please try again tomorrow.'),
          429,
          { 'Retry-After': String(dayLimit.retryAfterSec) },
          true,
        );
      }
      const name = String(form.get('name') ?? '').trim();
      const email = String(form.get('email') ?? '').trim().toLowerCase();
      const password = String(form.get('password') ?? '');
      if (
        !name ||
        name.length > 80 ||
        !email.includes('@') ||
        email.length > 160 ||
        password.length < 8 ||
        password.length > 128
      ) {
        return htmlResponse(
          renderAuthPage(env, 'signup', 'Enter your name, a valid email, and a password between 8 and 128 characters.'),
          400,
          undefined,
          true,
        );
      }
      const existing = await getUserByEmail(store, email);
      if (existing) {
        return htmlResponse(
          renderAuthPage(env, 'signup', 'An account with that email already exists. Please log in.'),
          409,
          undefined,
          true,
        );
      }
      const user: UserRecord = {
        id: `usr_${randomHex(8)}`,
        email,
        name,
        passwordHash: await hashPassword(password),
        connectedIgUserIds: [],
        createdAt: new Date().toISOString(),
      };
      await saveUser(store, user);
      const token = await signToken(
        { uid: user.id, jti: randomHex(12), exp: Date.now() + SESSION_TTL_MS },
        getSessionSecret(env),
      );
      return redirect('/app', {
        'Set-Cookie': buildCookie(SESSION_COOKIE, token, SESSION_TTL_MS / 1000, secure),
      });
    }

    if (method === 'GET' && pathname === '/login') {
      const user = await getSessionUser(request, env);
      if (user) return redirect('/app');
      return htmlResponse(renderAuthPage(env, 'login'), 200, undefined, true);
    }
    if (method === 'POST' && pathname === '/login') {
      if (!isSameOriginPost(request, env)) {
        return new Response('Forbidden: cross-origin POST rejected', { status: 403 });
      }
      if (!store) return htmlResponse(renderAuthPage(env, 'login', 'Storage is not configured.'), 500, undefined, true);
      const form = await request.formData();
      const email = String(form.get('email') ?? '').trim().toLowerCase();
      const password = String(form.get('password') ?? '');
      if (email.length > 160 || password.length > 128) {
        return htmlResponse(renderAuthPage(env, 'login', 'Invalid email or password.'), 401, undefined, true);
      }
      const ip = getClientIp(request);
      const ipLimit = await consumeRateLimit(store, `login_ip:${ip}`, 15, 900);
      if (!ipLimit.allowed) {
        return htmlResponse(
          renderAuthPage(env, 'login', 'Too many login attempts. Please wait and try again.'),
          429,
          { 'Retry-After': String(ipLimit.retryAfterSec) },
          true,
        );
      }
      const pairLimit = await consumeRateLimit(store, `login_pair:${ip}:${email}`, 8, 900);
      if (!pairLimit.allowed) {
        return htmlResponse(
          renderAuthPage(env, 'login', 'Too many login attempts for this account. Please wait and try again.'),
          429,
          { 'Retry-After': String(pairLimit.retryAfterSec) },
          true,
        );
      }

      let user = await getUserByEmail(store, email);
      let valid = false;

      if (
        env.REVIEWER_EMAIL &&
        env.REVIEWER_PASSWORD &&
        timingSafeEqual(email, env.REVIEWER_EMAIL.trim().toLowerCase()) &&
        timingSafeEqual(password, env.REVIEWER_PASSWORD)
      ) {
        user = (await ensureReviewerAccount(env)) ?? user;
        valid = Boolean(user);
      } else if (user) {
        valid = await verifyPassword(password, user.passwordHash);
      }

      if (!user || !valid) {
        return htmlResponse(renderAuthPage(env, 'login', 'Invalid email or password.'), 401, undefined, true);
      }
      const token = await signToken(
        { uid: user.id, jti: randomHex(12), exp: Date.now() + SESSION_TTL_MS },
        getSessionSecret(env),
      );
      return redirect('/app', {
        'Set-Cookie': buildCookie(SESSION_COOKIE, token, SESSION_TTL_MS / 1000, secure),
      });
    }

    if (method === 'POST' && pathname === '/logout') {
      if (!isSameOriginPost(request, env)) {
        return new Response('Forbidden: cross-origin POST rejected', { status: 403 });
      }
      const cookies = parseCookies(request.headers.get('Cookie'));
      const token = cookies[SESSION_COOKIE];
      if (token && store) {
        const payload = await verifyToken<{ uid: string; jti?: string; exp: number }>(
          token,
          getSessionSecret(env),
        );
        if (payload?.jti && typeof payload.exp === 'number') {
          const ttlSec = Math.max(60, Math.ceil((payload.exp - Date.now()) / 1000));
          await revokeSessionJti(store, payload.jti, ttlSec);
        }
      }
      return redirect('/', {
        'Set-Cookie': buildCookie(SESSION_COOKIE, '', 0, secure),
      });
    }

    // --- Dashboard ---
    if (method === 'GET' && pathname === '/app') {
      const user = await getSessionUser(request, env);
      if (!user) return redirect('/login');
      const accounts = await listUserIgAccounts(store, user, getTokenEncryptionSecret(env));
      const logsByAccount: Record<string, ActivityLogEntry[]> = {};
      await Promise.all(
        accounts.map(async (acc) => {
          logsByAccount[acc.igUserId] = await getActivityLog(store, acc.igUserId);
        }),
      );
      const rawView = url.searchParams.get('view');
      const activeView: DashboardView =
        rawView === 'logs' || rawView === 'settings' ? rawView : 'rules';
      const selectedAccountId = url.searchParams.get('account') || undefined;
      return htmlResponse(
        renderDashboardPage(env, user, accounts, logsByAccount, flashFromQuery(url), {
          activeView,
          selectedAccountId,
        }),
        200,
        undefined,
        true,
      );
    }

    // --- Instagram Login OAuth ---
    if (method === 'GET' && pathname === '/auth/instagram/start') {
      const user = await getSessionUser(request, env);
      if (!user) return redirect('/login');
      if (!isOAuthConfigured(env)) {
        return redirect(
          `/app?err=${encodeURIComponent('Instagram OAuth is not configured on this server yet.')}`,
        );
      }
      const nonce = randomHex(16);
      const stateToken = await signToken(
        { uid: user.id, nonce, exp: Date.now() + OAUTH_STATE_TTL_MS },
        getSessionSecret(env),
      );
      const authUrl = buildInstagramAuthorizeUrl(env, stateToken);
      return redirect(authUrl, {
        'Set-Cookie': buildCookie(OAUTH_STATE_COOKIE, stateToken, OAUTH_STATE_TTL_MS / 1000, secure),
      });
    }

    if (method === 'GET' && pathname === '/auth/instagram/callback') {
      const user = await getSessionUser(request, env);
      if (!user) return redirect('/login');
      const clearState = buildCookie(OAUTH_STATE_COOKIE, '', 0, secure);

      const oauthErr = url.searchParams.get('error_description') || url.searchParams.get('error');
      if (oauthErr) {
        return redirect(`/app?err=${encodeURIComponent(`Instagram authorization cancelled: ${oauthErr}`)}`, {
          'Set-Cookie': clearState,
        });
      }

      const state = url.searchParams.get('state') || '';
      const cookies = parseCookies(request.headers.get('Cookie'));
      const cookieState = cookies[OAUTH_STATE_COOKIE] || '';
      const verified = await verifyToken<{ uid: string; nonce: string; exp: number }>(
        state,
        getSessionSecret(env),
      );
      if (!verified || !cookieState || !timingSafeEqual(state, cookieState) || verified.uid !== user.id) {
        return redirect(`/app?err=${encodeURIComponent('Invalid OAuth state. Please try connecting again.')}`, {
          'Set-Cookie': clearState,
        });
      }

      const code = url.searchParams.get('code') || '';
      if (!code || !store) {
        return redirect(`/app?err=${encodeURIComponent('Missing authorization code from Instagram.')}`, {
          'Set-Cookie': clearState,
        });
      }

      try {
        const tokenSecret = getTokenEncryptionSecret(env);
        const exchanged = await exchangeInstagramCode(env, code);
        const existing = await getIgAccount(store, exchanged.igUserId, tokenSecret);
        const now = new Date().toISOString();
        const account: ConnectedIgAccount = {
          igUserId: exchanged.igUserId,
          appScopedId: exchanged.appScopedId,
          ownerUserId: user.id,
          username: exchanged.username,
          accountType: exchanged.accountType,
          profilePictureUrl: exchanged.profilePictureUrl,
          accessToken: exchanged.accessToken,
          apiBase: exchanged.apiBase,
          tokenExpiresAt: exchanged.tokenExpiresAt,
          webhooksSubscribed: exchanged.webhooksSubscribed,
          webhookSubscribedFields: exchanged.webhookSubscribedFields,
          resourcesFeedUrl: existing?.ownerUserId === user.id ? existing.resourcesFeedUrl : undefined,
          rules: existing?.ownerUserId === user.id ? existing.rules : [],
          connectedAt: existing?.ownerUserId === user.id ? existing.connectedAt : now,
          updatedAt: now,
        };
        await saveIgAccount(store, account, tokenSecret);

        // Detach from any previous owner if reconnected under a new user
        if (existing && existing.ownerUserId !== user.id) {
          const prevOwner = await getUserById(store, existing.ownerUserId);
          if (prevOwner) {
            prevOwner.connectedIgUserIds = prevOwner.connectedIgUserIds.filter(
              (id) => id !== exchanged.igUserId,
            );
            await saveUser(store, prevOwner);
          }
        }
        if (!user.connectedIgUserIds.includes(exchanged.igUserId)) {
          user.connectedIgUserIds.push(exchanged.igUserId);
          await saveUser(store, user);
        }

        const msg = exchanged.webhooksSubscribed ? 'connected' : 'connected_no_sub';
        return redirect(`/app?msg=${msg}`, { 'Set-Cookie': clearState });
      } catch (err) {
        console.error('[thryveops-reply] OAuth callback failed:', err);
        return redirect(`/app?err=${encodeURIComponent(err instanceof Error ? err.message : String(err))}`, {
          'Set-Cookie': clearState,
        });
      }
    }

    // --- Account & Rule Mutations (owner-checked) ---
    const accountActionMatch = pathname.match(/^\/app\/accounts\/([^/]+)\/(disconnect|resubscribe|refresh-token|feed|rules)$/);
    if (method === 'POST' && accountActionMatch) {
      if (!isSameOriginPost(request, env)) {
        return new Response('Forbidden: cross-origin POST rejected', { status: 403 });
      }
      const user = await getSessionUser(request, env);
      if (!user) return redirect('/login');
      const igUserId = decodeURIComponent(accountActionMatch[1]);
      const action = accountActionMatch[2];
      const tokenSecret = getTokenEncryptionSecret(env);
      const account = await getIgAccount(store, igUserId, tokenSecret);
      if (!account || !store) {
        return new Response('Not Found', { status: 404 });
      }
      if (account.ownerUserId !== user.id) {
        return new Response('Forbidden', { status: 403 });
      }

      if (action === 'disconnect') {
        await unsubscribeAccountWebhooks(
          account.igUserId,
          account.accessToken,
          fetch,
          account.apiBase,
        );
        await deleteIgAccountByAnyId(store, account.igUserId);
        return redirect('/app?msg=disconnected');
      }

      if (action === 'resubscribe') {
        const res = await subscribeAccountWebhooks(
          account.igUserId,
          account.accessToken,
          fetch,
          DEFAULT_SUBSCRIBED_FIELDS,
          account.apiBase,
        );
        account.webhooksSubscribed = res.ok;
        account.webhookSubscribedFields = res.ok
          ? res.subscribedFields?.length
            ? res.subscribedFields
            : [...DEFAULT_SUBSCRIBED_FIELDS]
          : [];
        account.updatedAt = new Date().toISOString();
        await saveIgAccount(store, account, tokenSecret);
        const encId = encodeURIComponent(account.igUserId);
        return redirect(
          res.ok
            ? `/app?view=settings&account=${encId}&msg=resubscribed`
            : `/app?view=settings&account=${encId}&err=${encodeURIComponent(`Webhook subscription failed (${res.detail || 'error'}).`)}`,
        );
      }

      if (action === 'refresh-token') {
        const encId = encodeURIComponent(account.igUserId);
        if (account.tokenExpiresAt === 'never' || account.apiBase.includes('graph.facebook.com')) {
          return redirect(`/app?view=settings&account=${encId}&msg=refreshed`);
        }
        try {
          const refreshed = await refreshInstagramToken(account.accessToken);
          account.accessToken = refreshed.accessToken;
          account.tokenExpiresAt = refreshed.tokenExpiresAt;
          account.updatedAt = new Date().toISOString();
          await saveIgAccount(store, account, tokenSecret);
          return redirect(`/app?view=settings&account=${encId}&msg=refreshed`);
        } catch (err) {
          return redirect(`/app?view=settings&account=${encId}&err=${encodeURIComponent(err instanceof Error ? err.message : String(err))}`);
        }
      }

      if (action === 'feed') {
        const encId = encodeURIComponent(account.igUserId);
        const form = await request.formData();
        const rawFeed = String(form.get('resourcesFeedUrl') ?? '').trim();
        if (rawFeed) {
          const validUrl = sanitizeHttpUrl(rawFeed);
          if (!validUrl) {
            return redirect(`/app?view=settings&account=${encId}&err=${encodeURIComponent('Feed URL must start with https:// or http://.')}`);
          }
          account.resourcesFeedUrl = validUrl;
        } else {
          account.resourcesFeedUrl = undefined;
        }
        account.updatedAt = new Date().toISOString();
        await saveIgAccount(store, account, tokenSecret);
        return redirect(`/app?view=settings&account=${encId}&msg=feed_saved`);
      }

      if (action === 'rules') {
        if (account.rules.length >= 50) {
          return redirect(
            `/app?err=${encodeURIComponent('Maximum of 50 rules per connected account reached.')}`,
          );
        }
        const form = await request.formData();
        const keyword = String(form.get('keyword') ?? '').trim();
        const title = String(form.get('title') ?? '').trim();
        const validUrl = sanitizeHttpUrl(String(form.get('url') ?? ''));
        if (
          !keyword ||
          keyword.length > 40 ||
          !title ||
          title.length > 120 ||
          !validUrl ||
          validUrl.length > 500
        ) {
          return redirect(
            `/app?err=${encodeURIComponent('Provide a keyword (<=40 chars), title (<=120 chars), and valid https:// destination URL (<=500 chars).')}`,
          );
        }
        const followGate = form.get('followGate') !== null;
        const publicReply = form.get('publicReply') !== null;
        const rule: AutomationRule = {
          id: `rule_${randomHex(5)}`,
          slug: slugifyKeyword(keyword),
          keyword: keyword.toUpperCase(),
          title,
          url: validUrl,
          followGate,
          publicReply,
          enabled: true,
          createdAt: new Date().toISOString(),
        };
        account.rules = [rule, ...account.rules];
        account.updatedAt = new Date().toISOString();
        await saveIgAccount(store, account, tokenSecret);
        return redirect('/app?msg=rule_added');
      }
    }

    const ruleActionMatch = pathname.match(/^\/app\/accounts\/([^/]+)\/rules\/([^/]+)\/(toggle|delete)$/);
    if (method === 'POST' && ruleActionMatch) {
      if (!isSameOriginPost(request, env)) {
        return new Response('Forbidden: cross-origin POST rejected', { status: 403 });
      }
      const user = await getSessionUser(request, env);
      if (!user) return redirect('/login');
      const igUserId = decodeURIComponent(ruleActionMatch[1]);
      const ruleId = decodeURIComponent(ruleActionMatch[2]);
      const action = ruleActionMatch[3];
      const tokenSecret = getTokenEncryptionSecret(env);
      const account = await getIgAccount(store, igUserId, tokenSecret);
      if (!account || !store) {
        return new Response('Not Found', { status: 404 });
      }
      if (account.ownerUserId !== user.id) {
        return new Response('Forbidden', { status: 403 });
      }

      if (action === 'toggle') {
        account.rules = account.rules.map((r) =>
          r.id === ruleId ? { ...r, enabled: !r.enabled } : r,
        );
        account.updatedAt = new Date().toISOString();
        await saveIgAccount(store, account, tokenSecret);
        return redirect('/app?msg=rule_updated');
      }

      if (action === 'delete') {
        account.rules = account.rules.filter((r) => r.id !== ruleId);
        account.updatedAt = new Date().toISOString();
        await saveIgAccount(store, account, tokenSecret);
        return redirect('/app?msg=rule_deleted');
      }
    }

    // --- Health ---
    if (method === 'GET' && pathname === '/health') {
      try {
        const items = env.RESOURCES_URL ? await loadResources(env.RESOURCES_URL) : [];
        return Response.json({
          ok: true,
          service: 'thryveops-reply',
          origin: getAppOrigin(env),
          oauthConfigured: isOAuthConfigured(env),
          oauthMode: isUnifiedLoginConfigured(env) ? 'unified_login' : 'instagram_login',
          ...(env.IG_HANDLE ? { handle: env.IG_HANDLE } : {}),
          followGate: env.FOLLOW_GATE_ENABLED !== 'false',
          keywords: items.map((r) => ({ keyword: r.keyword, slug: r.slug, url: r.url })),
        });
      } catch (err) {
        return Response.json({ ok: false, error: String(err) }, { status: 500 });
      }
    }

    // --- Meta Data Deletion Request Callback & Deauthorize ---
    if (method === 'POST' && pathname === '/api/meta/data-deletion') {
      const signedRequest = await readSignedRequestParam(request);
      if (!signedRequest) {
        return Response.json({ error: 'Missing signed_request' }, { status: 400 });
      }
      const data = await parseSignedRequest(signedRequest, getMetaSecrets(env));
      if (!data || typeof data.user_id !== 'string' || !data.user_id) {
        return Response.json({ error: 'Invalid signed_request' }, { status: 400 });
      }
      const accountsRemoved = await deleteIgAccountByAnyId(store, data.user_id);
      const confirmationCode = `del_${randomHex(8)}`;
      const now = new Date().toISOString();
      const receipt: DeletionReceipt = {
        code: confirmationCode,
        requestedAt: now,
        completedAt: now,
        status: 'completed',
        userIdRef: data.user_id.slice(-6),
        accountsRemoved,
      };
      await saveDeletionReceipt(store, receipt);
      return Response.json({
        url: `${getAppOrigin(env)}/data-deletion-status?code=${encodeURIComponent(confirmationCode)}`,
        confirmation_code: confirmationCode,
      });
    }

    if (method === 'POST' && pathname === '/api/meta/deauthorize') {
      const signedRequest = await readSignedRequestParam(request);
      if (!signedRequest) {
        return Response.json({ error: 'Missing signed_request' }, { status: 400 });
      }
      const data = await parseSignedRequest(signedRequest, getMetaSecrets(env));
      if (!data || typeof data.user_id !== 'string' || !data.user_id) {
        return Response.json({ error: 'Invalid signed_request' }, { status: 400 });
      }
      await deleteIgAccountByAnyId(store, data.user_id);
      return Response.json({ ok: true });
    }

    // --- Meta Webhooks ---
    if (method === 'GET' && pathname === '/webhook') {
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge');

      if (mode === 'subscribe' && token && token === env.WEBHOOK_VERIFY_TOKEN && challenge) {
        return new Response(challenge, { status: 200 });
      }
      return new Response('Forbidden', { status: 403 });
    }

    if (method === 'POST' && pathname === '/webhook') {
      const rawBody = await request.text();
      const secrets = getMetaSecrets(env);
      if (secrets.length === 0) {
        return new Response('Webhook secret not configured', { status: 503 });
      }
      const sig = request.headers.get('x-hub-signature-256');
      const valid = await verifyMetaSignature(rawBody, sig, secrets);
      if (!valid) {
        return new Response('Invalid signature', { status: 401 });
      }

      let payload: WebhookPayload;
      try {
        payload = JSON.parse(rawBody) as WebhookPayload;
      } catch {
        return new Response('Bad JSON', { status: 400 });
      }

      ctx.waitUntil(
        processWebhookPayload(payload, env).catch((err) => {
          console.error('Webhook processing error:', err);
        }),
      );
      return new Response('EVENT_RECEIVED', { status: 200 });
    }

    return new Response('Not Found', { status: 404 });
  },
};
