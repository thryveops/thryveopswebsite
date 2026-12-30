import type { Env } from './types';

export const INSTAGRAM_API_BASE = 'https://graph.instagram.com/v22.0';
export const INSTAGRAM_SCOPES = [
  'instagram_business_basic',
  'instagram_business_manage_comments',
  'instagram_business_manage_messages',
] as const;

export const DEFAULT_SUBSCRIBED_FIELDS = [
  'comments',
  'messages',
  'messaging_postbacks',
] as const;

export function getAppOrigin(env: Env): string {
  return (env.APP_ORIGIN || 'https://reply.thryveops.com').trim().replace(/\/+$/, '');
}

export function getInstagramRedirectUri(env: Env): string {
  return `${getAppOrigin(env)}/auth/instagram/callback`;
}

export function buildInstagramAuthorizeUrl(env: Env, state: string): string {
  if (!env.INSTAGRAM_APP_ID) {
    throw new Error('INSTAGRAM_APP_ID is not configured');
  }
  const params = new URLSearchParams({
    enable_fb_login: '0',
    force_authentication: '1',
    client_id: env.INSTAGRAM_APP_ID,
    redirect_uri: getInstagramRedirectUri(env),
    response_type: 'code',
    scope: INSTAGRAM_SCOPES.join(','),
    state,
  });
  return `https://www.instagram.com/oauth/authorize?${params.toString()}`;
}

export interface ExchangedInstagramAccount {
  igUserId: string;
  appScopedId: string;
  username: string;
  accountType?: string;
  profilePictureUrl?: string;
  accessToken: string;
  tokenExpiresAt: string;
  webhooksSubscribed: boolean;
  webhookSubscribedFields: string[];
}

export async function subscribeAccountWebhooks(
  igUserId: string,
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
  fields: readonly string[] = DEFAULT_SUBSCRIBED_FIELDS,
): Promise<{ ok: boolean; detail?: string }> {
  const params = new URLSearchParams({
    subscribed_fields: fields.join(','),
  });
  const res = await fetchImpl(
    `${INSTAGRAM_API_BASE}/${encodeURIComponent(igUserId)}/subscribed_apps?${params.toString()}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  if (res.ok) return { ok: true };
  let detail = '';
  try {
    detail = await res.text();
  } catch {
    // ignore read error
  }
  console.error(`[thryveops-reply] subscribeAccountWebhooks failed (${res.status}): ${detail}`);
  return { ok: false, detail: `HTTP ${res.status}` };
}

export async function unsubscribeAccountWebhooks(
  igUserId: string,
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  try {
    const res = await fetchImpl(
      `${INSTAGRAM_API_BASE}/${encodeURIComponent(igUserId)}/subscribed_apps`,
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    return res.ok;
  } catch (err) {
    console.error('[thryveops-reply] unsubscribeAccountWebhooks error:', err);
    return false;
  }
}

export async function refreshInstagramToken(
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ accessToken: string; tokenExpiresAt: string }> {
  const params = new URLSearchParams({
    grant_type: 'ig_refresh_token',
    access_token: accessToken,
  });
  const res = await fetchImpl(
    `https://graph.instagram.com/refresh_access_token?${params.toString()}`,
    { method: 'GET' },
  );
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Token refresh failed (${res.status}): ${body.slice(0, 200)}`);
  }
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) {
    throw new Error('Token refresh response missing access_token');
  }
  const expiresInSec = typeof data.expires_in === 'number' ? data.expires_in : 60 * 24 * 60 * 60;
  return {
    accessToken: data.access_token,
    tokenExpiresAt: new Date(Date.now() + expiresInSec * 1000).toISOString(),
  };
}

export async function exchangeInstagramCode(
  env: Env,
  rawCode: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ExchangedInstagramAccount> {
  if (!env.INSTAGRAM_APP_ID || !env.INSTAGRAM_APP_SECRET) {
    throw new Error('Instagram OAuth credentials are not configured');
  }

  const code = rawCode.replace(/#_$/, '').trim();
  if (!code) {
    throw new Error('Missing authorization code');
  }

  // 1. Exchange code for short-lived Instagram User Access Token (1 hour)
  const form = new URLSearchParams({
    client_id: env.INSTAGRAM_APP_ID,
    client_secret: env.INSTAGRAM_APP_SECRET,
    grant_type: 'authorization_code',
    redirect_uri: getInstagramRedirectUri(env),
    code,
  });
  const shortRes = await fetchImpl('https://api.instagram.com/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });
  if (!shortRes.ok) {
    const errText = await shortRes.text().catch(() => '');
    throw new Error(`Code exchange failed (${shortRes.status}): ${errText.slice(0, 240)}`);
  }
  const shortData = (await shortRes.json()) as {
    access_token?: string;
    user_id?: string | number;
  };
  if (!shortData.access_token) {
    throw new Error('Short-lived token response missing access_token');
  }

  // 2. Exchange for long-lived Instagram User Access Token (60 days)
  const longParams = new URLSearchParams({
    grant_type: 'ig_exchange_token',
    client_secret: env.INSTAGRAM_APP_SECRET,
    access_token: shortData.access_token,
  });
  const longRes = await fetchImpl(
    `https://graph.instagram.com/access_token?${longParams.toString()}`,
    { method: 'GET' },
  );
  if (!longRes.ok) {
    const errText = await longRes.text().catch(() => '');
    throw new Error(`Long-lived token exchange failed (${longRes.status}): ${errText.slice(0, 240)}`);
  }
  const longData = (await longRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!longData.access_token) {
    throw new Error('Long-lived token response missing access_token');
  }

  const expiresInSec =
    typeof longData.expires_in === 'number' ? longData.expires_in : 60 * 24 * 60 * 60;
  const tokenExpiresAt = new Date(Date.now() + expiresInSec * 1000).toISOString();

  // 3. Fetch canonical user_id (matches webhook entry.id) AND app-scoped id (matches signed_request.user_id)
  const profileRes = await fetchImpl(
    `${INSTAGRAM_API_BASE}/me?fields=id,user_id,username,account_type,profile_picture_url`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${longData.access_token}` },
    },
  );
  if (!profileRes.ok) {
    const errText = await profileRes.text().catch(() => '');
    throw new Error(`Profile lookup failed (${profileRes.status}): ${errText.slice(0, 240)}`);
  }
  const profile = (await profileRes.json()) as {
    id?: string;
    user_id?: string;
    username?: string;
    account_type?: string;
    profile_picture_url?: string;
  };

  const canonicalId = String(profile.user_id || shortData.user_id || profile.id || '').trim();
  const appScopedId = String(profile.id || canonicalId).trim();
  if (!canonicalId) {
    throw new Error('Profile response missing user_id');
  }

  // 4. Subscribe this professional account to comments, messages, and messaging_postbacks webhooks
  const sub = await subscribeAccountWebhooks(
    canonicalId,
    longData.access_token,
    fetchImpl,
    DEFAULT_SUBSCRIBED_FIELDS,
  );

  return {
    igUserId: canonicalId,
    appScopedId,
    username: profile.username || canonicalId,
    accountType: profile.account_type,
    profilePictureUrl: profile.profile_picture_url,
    accessToken: longData.access_token,
    tokenExpiresAt,
    webhooksSubscribed: sub.ok,
    webhookSubscribedFields: sub.ok ? [...DEFAULT_SUBSCRIBED_FIELDS] : [],
  };
}
