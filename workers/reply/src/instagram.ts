import type { Env } from './types';

export const INSTAGRAM_API_BASE = 'https://graph.instagram.com/v22.0';
export const META_GRAPH_API_BASE = 'https://graph.facebook.com/v27.0';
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

export function isUnifiedLoginConfigured(env: Env): boolean {
  return Boolean(env.META_APP_ID && env.META_APP_SECRET && env.META_LOGIN_CONFIG_ID);
}

export function isOAuthConfigured(env: Env): boolean {
  return isUnifiedLoginConfigured(env) || Boolean(env.INSTAGRAM_APP_ID && env.INSTAGRAM_APP_SECRET);
}

export function buildInstagramAuthorizeUrl(env: Env, state: string): string {
  if (isUnifiedLoginConfigured(env)) {
    const params = new URLSearchParams({
      client_id: env.META_APP_ID!,
      config_id: env.META_LOGIN_CONFIG_ID!,
      display: 'popup',
      override_default_response_type: 'true',
      redirect_uri: getInstagramRedirectUri(env),
      response_type: 'code',
      state,
      prompt: 'login',
    });
    return `https://www.facebook.com/dialog/oauth?${params.toString()}`;
  }
  if (!env.INSTAGRAM_APP_ID) {
    throw new Error('OAuth credentials are not configured');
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
  apiBase: string;
  tokenExpiresAt: string;
  webhooksSubscribed: boolean;
  webhookSubscribedFields: string[];
}

export async function subscribeAccountWebhooks(
  igUserId: string,
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
  fields: readonly string[] = DEFAULT_SUBSCRIBED_FIELDS,
  apiBase: string = INSTAGRAM_API_BASE,
): Promise<{ ok: boolean; detail?: string; subscribedFields?: string[] }> {
  const base = apiBase.replace(/\/$/, '');
  const params = new URLSearchParams({
    subscribed_fields: fields.join(','),
  });
  const res = await fetchImpl(
    `${base}/${encodeURIComponent(igUserId)}/subscribed_apps?${params.toString()}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );
  if (res.ok) {
    let subscribedFields: string[] | undefined;
    try {
      const getRes = await fetchImpl(
        `${base}/${encodeURIComponent(igUserId)}/subscribed_apps`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      if (getRes.ok) {
        const data = (await getRes.json()) as {
          data?: Array<{ id?: string; name?: string; subscribed_fields?: string[] }>;
        };
        if (Array.isArray(data.data)) {
          const sanitized = data.data.map((a) => ({
            id: a.id,
            name: a.name,
            subscribed_fields: a.subscribed_fields,
          }));
          console.log('[thryveops-reply] subscribed_apps', JSON.stringify(sanitized));
          const match =
            data.data.find((a) => a.name?.toLowerCase().includes('thryveops')) ??
            (data.data.length === 1 ? data.data[0] : undefined);
          if (Array.isArray(match?.subscribed_fields)) {
            subscribedFields = match.subscribed_fields;
          }
        } else {
          console.log('[thryveops-reply] subscribed_apps_raw', JSON.stringify(data));
        }
      } else {
        const errBody = await getRes.text().catch(() => '');
        console.log(`[thryveops-reply] subscribed_apps GET failed (${getRes.status}): ${errBody.slice(0, 300)}`);
      }
    } catch (err) {
      console.log('[thryveops-reply] subscribed_apps GET error:', err instanceof Error ? err.message : String(err));
    }
    return { ok: true, subscribedFields };
  }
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
  apiBase: string = INSTAGRAM_API_BASE,
): Promise<boolean> {
  try {
    const base = apiBase.replace(/\/$/, '');
    const res = await fetchImpl(
      `${base}/${encodeURIComponent(igUserId)}/subscribed_apps`,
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

interface UnifiedIgProfile {
  id: string;
  username: string;
  accountType?: string;
  profilePictureUrl?: string;
}

async function resolveUnifiedInstagramAccount(
  accessToken: string,
  fetchImpl: typeof fetch,
): Promise<UnifiedIgProfile> {
  const headers = { Authorization: `Bearer ${accessToken}` };

  // 1. Unified Login System User tokens expose shared Instagram accounts directly
  const assignedRes = await fetchImpl(
    `${META_GRAPH_API_BASE}/me/assigned_instagram_accounts?fields=id,username,profile_picture_url`,
    { method: 'GET', headers },
  );
  if (assignedRes.ok) {
    const data = (await assignedRes.json()) as {
      data?: Array<{ id?: string; username?: string; profile_picture_url?: string }>;
    };
    const first = data.data?.find((item) => item?.id);
    if (first?.id) {
      return {
        id: String(first.id).trim(),
        username: String(first.username || first.id).trim(),
        accountType: 'BUSINESS',
        profilePictureUrl: first.profile_picture_url,
      };
    }
  }

  // 2. Fallback: Facebook Page-linked Instagram Business Account
  const accountsRes = await fetchImpl(
    `${META_GRAPH_API_BASE}/me/accounts?fields=instagram_business_account{id,username,profile_picture_url}`,
    { method: 'GET', headers },
  );
  if (accountsRes.ok) {
    const data = (await accountsRes.json()) as {
      data?: Array<{
        instagram_business_account?: {
          id?: string;
          username?: string;
          profile_picture_url?: string;
        };
      }>;
    };
    const ig = data.data?.find((p) => p.instagram_business_account?.id)?.instagram_business_account;
    if (ig?.id) {
      return {
        id: String(ig.id).trim(),
        username: String(ig.username || ig.id).trim(),
        accountType: 'BUSINESS',
        profilePictureUrl: ig.profile_picture_url,
      };
    }
  }

  // 3. Final fallback: read /me directly
  const meRes = await fetchImpl(
    `${META_GRAPH_API_BASE}/me?fields=id,username,name`,
    { method: 'GET', headers },
  );
  if (!meRes.ok) {
    const errText = await meRes.text().catch(() => '');
    throw new Error(`Instagram account lookup failed (${meRes.status}): ${errText.slice(0, 240)}`);
  }
  const me = (await meRes.json()) as { id?: string; username?: string; name?: string };
  if (!me.id) {
    throw new Error('Could not determine connected Instagram account ID');
  }
  return {
    id: String(me.id).trim(),
    username: String(me.username || me.name || me.id).trim(),
    accountType: 'BUSINESS',
  };
}

async function exchangeUnifiedLoginCode(
  env: Env,
  code: string,
  fetchImpl: typeof fetch,
): Promise<ExchangedInstagramAccount> {
  const params = new URLSearchParams({
    client_id: env.META_APP_ID!,
    client_secret: env.META_APP_SECRET!,
    redirect_uri: getInstagramRedirectUri(env),
    code,
  });
  const tokenRes = await fetchImpl(
    `${META_GRAPH_API_BASE}/oauth/access_token?${params.toString()}`,
    { method: 'GET' },
  );
  if (!tokenRes.ok) {
    const errText = await tokenRes.text().catch(() => '');
    throw new Error(`Unified Login token exchange failed (${tokenRes.status}): ${errText.slice(0, 240)}`);
  }
  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!tokenData.access_token) {
    throw new Error('Unified Login token response missing access_token');
  }

  const profile = await resolveUnifiedInstagramAccount(tokenData.access_token, fetchImpl);
  const sub = await subscribeAccountWebhooks(
    profile.id,
    tokenData.access_token,
    fetchImpl,
    DEFAULT_SUBSCRIBED_FIELDS,
    META_GRAPH_API_BASE,
  );

  const tokenExpiresAt =
    typeof tokenData.expires_in === 'number' && tokenData.expires_in > 0
      ? new Date(Date.now() + tokenData.expires_in * 1000).toISOString()
      : 'never';

  return {
    igUserId: profile.id,
    appScopedId: profile.id,
    username: profile.username,
    accountType: profile.accountType,
    profilePictureUrl: profile.profilePictureUrl,
    accessToken: tokenData.access_token,
    apiBase: META_GRAPH_API_BASE,
    tokenExpiresAt,
    webhooksSubscribed: sub.ok,
    webhookSubscribedFields: sub.ok ? [...DEFAULT_SUBSCRIBED_FIELDS] : [],
  };
}

export async function exchangeInstagramCode(
  env: Env,
  rawCode: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ExchangedInstagramAccount> {
  const code = rawCode.replace(/#_$/, '').trim();
  if (!code) {
    throw new Error('Missing authorization code');
  }

  if (isUnifiedLoginConfigured(env)) {
    return exchangeUnifiedLoginCode(env, code, fetchImpl);
  }

  if (!env.INSTAGRAM_APP_ID || !env.INSTAGRAM_APP_SECRET) {
    throw new Error('Instagram OAuth credentials are not configured');
  }

  // Legacy Instagram Login flow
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

  const sub = await subscribeAccountWebhooks(
    canonicalId,
    longData.access_token,
    fetchImpl,
    DEFAULT_SUBSCRIBED_FIELDS,
    INSTAGRAM_API_BASE,
  );

  return {
    igUserId: canonicalId,
    appScopedId,
    username: profile.username || canonicalId,
    accountType: profile.account_type,
    profilePictureUrl: profile.profile_picture_url,
    accessToken: longData.access_token,
    apiBase: INSTAGRAM_API_BASE,
    tokenExpiresAt,
    webhooksSubscribed: sub.ok,
    webhookSubscribedFields: sub.ok ? [...DEFAULT_SUBSCRIBED_FIELDS] : [],
  };
}
