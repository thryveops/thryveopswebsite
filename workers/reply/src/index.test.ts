import { beforeEach, describe, expect, test } from 'bun:test';
import worker, {
  PUBLIC_REPLIES,
  type Env,
  matchResourceKeyword,
  processWebhookPayload,
  resetResourcesCache,
  verifyMetaSignature,
} from './index';
import { base64UrlEncodeString, hmacSha256Base64Url, hmacSha256Hex } from './crypto';
import { exchangeInstagramCode } from './instagram';
import { getIgAccount, saveIgAccount } from './store';

const MOCK_RESOURCES = {
  updatedAt: '2026-12-28T00:00:00.000Z',
  resources: [
    {
      slug: 'unslop',
      keyword: 'UNSLOP',
      title: '/unslop: One-Shot UI Craft Setup',
      url: 'https://example.com/resources/playbook/',
    },
    {
      slug: 'markdown-to-lints',
      keyword: 'CLAUDE',
      title: 'Markdown to Lints: Codebase Audit Prompt',
      url: 'https://example.com/resources/audit/',
    },
  ],
};

function makeEnv(overrides: Partial<Env> = {}): Env {
  return {
    RESOURCES_URL: 'https://example.com/resources.json',
    IG_HANDLE: 'democreator',
    IG_API_BASE: 'https://graph.facebook.com/v22.0',
    IG_ACCOUNT_ID: 'me',
    FOLLOW_GATE_ENABLED: 'true',
    PUBLIC_REPLY_ENABLED: 'false',
    WEBHOOK_VERIFY_TOKEN: 'test-verify-token',
    IG_ACCESS_TOKEN: 'test-page-token',
    META_APP_SECRET: 'test-app-secret',
    ...overrides,
  };
}

function makeMemoryKV(): KVNamespace {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
    delete: async (key: string) => {
      store.delete(key);
    },
  } as unknown as KVNamespace;
}

describe('thryveops-reply legacy fallback', () => {
  beforeEach(() => {
    resetResourcesCache();
  });

  test('matches keywords case-insensitively on word boundaries', () => {
    expect(matchResourceKeyword('unslop please!', MOCK_RESOURCES.resources)?.slug).toBe('unslop');
    expect(matchResourceKeyword('CLAUDE', MOCK_RESOURCES.resources)?.slug).toBe('markdown-to-lints');
    expect(matchResourceKeyword('cool video!', MOCK_RESOURCES.resources)).toBeNull();
  });

  test('verifies valid and rejects invalid Meta HMAC-SHA256 signatures', async () => {
    const body = JSON.stringify({ object: 'instagram', entry: [] });
    const secret = 'my-secret';
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
    const sigHex = Array.from(new Uint8Array(sigBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    expect(await verifyMetaSignature(body, `sha256=${sigHex}`, secret)).toBe(true);
    expect(await verifyMetaSignature(body, 'sha256=deadbeef', secret)).toBe(false);
    expect(await verifyMetaSignature(body, null, secret)).toBe(false);
  });

  test('handles Meta GET webhook verification challenge', async () => {
    const env = makeEnv();
    const ctx = { waitUntil: () => {} } as unknown as ExecutionContext;
    const req = new Request(
      'https://worker.example/webhook?hub.mode=subscribe&hub.verify_token=test-verify-token&hub.challenge=12345',
    );
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('12345');

    const badReq = new Request(
      'https://worker.example/webhook?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=12345',
    );
    const badRes = await worker.fetch(badReq, env, ctx);
    expect(badRes.status).toBe(403);
  });

  test('sends Follow-to-Unlock Private Reply via graph.facebook.com/v22.0 and deduplicates repeats', async () => {
    const calls: Array<{ url: string; body?: unknown }> = [];
    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://example.com/resources.json') {
        return Response.json(MOCK_RESOURCES);
      }
      calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      return Response.json({ recipient_id: 'igsid-1', message_id: 'mid-1' });
    }) as typeof fetch;

    const env = makeEnv({ DEDUP_KV: makeMemoryKV() });
    const commentEvent = {
      object: 'instagram',
      entry: [
        {
          id: 'my-ig-id',
          changes: [
            {
              field: 'comments',
              value: {
                id: 'comment-123',
                text: 'UNSLOP please',
                from: { id: 'viewer-1', username: 'randomdev' },
                media: { id: 'reel-1' },
              },
            },
          ],
        },
      ],
    };

    const first = await processWebhookPayload(commentEvent, env, mockFetch);
    const second = await processWebhookPayload(commentEvent, env, mockFetch);

    expect(first.handledComments).toBe(1);
    expect(second.handledComments).toBe(0);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://graph.facebook.com/v22.0/me/messages');
    const body = calls[0].body as {
      recipient: { comment_id: string };
      message: { attachment: { payload: { buttons: Array<{ payload: string }> } } };
    };
    expect(body.recipient.comment_id).toBe('comment-123');
    expect(body.message.attachment.payload.buttons[0].payload).toBe('UNLOCK:unslop');
  });

  test('falls back from button template -> quick_replies -> plain text on comment_id Private Reply rejections', async () => {
    const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
    let attempt = 0;

    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://example.com/resources.json') {
        return Response.json(MOCK_RESOURCES);
      }
      attempt++;
      calls.push({ url, body: JSON.parse(String(init?.body)) as Record<string, unknown> });
      // Reject button template (1) and quick_replies (2), accept plain text (3)
      if (attempt < 3) {
        return Response.json({ error: { message: 'Only text is supported', code: 100 } }, { status: 400 });
      }
      return Response.json({ recipient_id: 'igsid-2', message_id: 'mid-text' });
    }) as typeof fetch;

    const env = makeEnv({ DEDUP_KV: makeMemoryKV() });
    const result = await processWebhookPayload(
      {
        object: 'instagram',
        entry: [
          {
            id: 'my-ig-id',
            changes: [
              {
                field: 'comments',
                value: {
                  id: 'comment-456',
                  text: 'UNSLOP',
                  from: { id: 'viewer-2', username: 'viewer2' },
                  media: { id: 'reel-2' },
                },
              },
            ],
          },
        ],
      },
      env,
      mockFetch,
    );

    expect(result.handledComments).toBe(1);
    expect(calls).toHaveLength(3);
    expect((calls[0].body.message as { attachment?: unknown }).attachment).toBeDefined();
    expect((calls[1].body.message as { quick_replies?: unknown }).quick_replies).toBeDefined();
    expect((calls[2].body.message as { text?: string }).text).toContain('reply "UNSLOP"');
  });

  test('does not record DEDUP_KV when all Private Reply attempts fail', async () => {
    const kv = makeMemoryKV();
    const mockFetch = (async (input: string | URL | Request) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://example.com/resources.json') {
        return Response.json(MOCK_RESOURCES);
      }
      return Response.json({ error: { message: 'Temporary error', code: 2 } }, { status: 500 });
    }) as typeof fetch;

    const env = makeEnv({ DEDUP_KV: kv });
    const result = await processWebhookPayload(
      {
        object: 'instagram',
        entry: [
          {
            id: 'my-ig-id',
            changes: [
              {
                field: 'comments',
                value: {
                  id: 'comment-fail',
                  text: 'UNSLOP',
                  from: { id: 'viewer-3', username: 'viewer3' },
                  media: { id: 'reel-3' },
                },
              },
            ],
          },
        ],
      },
      env,
      mockFetch,
    );

    expect(result.handledComments).toBe(0);
    expect(await kv.get('comment:reel-3:viewer-3:unslop')).toBeNull();
  });

  test('falls back to plain text with URL when FOLLOW_GATE_ENABLED=false and button template fails', async () => {
    const calls: Array<{ body: Record<string, unknown> }> = [];
    let attempt = 0;

    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://example.com/resources.json') {
        return Response.json(MOCK_RESOURCES);
      }
      attempt++;
      calls.push({ body: JSON.parse(String(init?.body)) as Record<string, unknown> });
      if (attempt === 1) {
        return Response.json({ error: { message: 'Template not supported' } }, { status: 400 });
      }
      return Response.json({ message_id: 'mid-direct-text' });
    }) as typeof fetch;

    const env = makeEnv({ FOLLOW_GATE_ENABLED: 'false' });
    const result = await processWebhookPayload(
      {
        object: 'instagram',
        entry: [
          {
            id: 'my-ig-id',
            changes: [
              {
                field: 'comments',
                value: {
                  id: 'comment-direct',
                  text: 'UNSLOP',
                  from: { id: 'viewer-4', username: 'viewer4' },
                  media: { id: 'reel-4' },
                },
              },
            ],
          },
        ],
      },
      env,
      mockFetch,
    );

    expect(result.handledComments).toBe(1);
    expect(calls).toHaveLength(2);
    expect((calls[1].body.message as { text?: string }).text).toContain(
      'https://example.com/resources/playbook/',
    );
  });

  test('unlocks resource link when follower taps button, nudges when not following, and handles plain-text DM keyword', async () => {
    let isFollowing = false;
    const sentMessages: Array<{ url: string; body: unknown }> = [];

    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://example.com/resources.json') {
        return Response.json(MOCK_RESOURCES);
      }
      if (url.includes('fields=is_user_follow_business')) {
        return Response.json({ is_user_follow_business: isFollowing, id: 'viewer-igsid-99' });
      }
      sentMessages.push({ url, body: JSON.parse(String(init?.body)) });
      return Response.json({ message_id: 'mid-2' });
    }) as typeof fetch;

    const env = makeEnv();
    const postbackEvent = {
      object: 'instagram',
      entry: [
        {
          id: 'my-ig-id',
          messaging: [
            {
              sender: { id: 'viewer-igsid-99' },
              recipient: { id: 'my-ig-id' },
              postback: { mid: 'mid-pb', payload: 'UNLOCK:markdown-to-lints', title: "I'm following ✅" },
            },
          ],
        },
      ],
    };

    // 1. Not following yet -> nudge with retry button
    await processWebhookPayload(postbackEvent, env, mockFetch);
    expect(sentMessages).toHaveLength(1);
    const nudgeBody = sentMessages[0].body as {
      message: { attachment: { payload: { buttons: Array<{ type: string; payload?: string }> } } };
    };
    expect(nudgeBody.message.attachment.payload.buttons[0].type).toBe('postback');
    expect(nudgeBody.message.attachment.payload.buttons[0].payload).toBe('UNLOCK:markdown-to-lints');

    // 2. Now following -> sends web_url unlock card
    isFollowing = true;
    await processWebhookPayload(postbackEvent, env, mockFetch);
    expect(sentMessages).toHaveLength(2);
    const unlockBody = sentMessages[1].body as {
      message: { attachment: { payload: { buttons: Array<{ type: string; url?: string }> } } };
    };
    expect(unlockBody.message.attachment.payload.buttons[0].type).toBe('web_url');
    expect(unlockBody.message.attachment.payload.buttons[0].url).toBe(
      'https://example.com/resources/audit/',
    );

    // 3. Plain-text DM reply with keyword ("UNSLOP") -> checks follow status and unlocks
    const textDmEvent = {
      object: 'instagram',
      entry: [
        {
          id: 'my-ig-id',
          messaging: [
            {
              sender: { id: 'viewer-igsid-99' },
              recipient: { id: 'my-ig-id' },
              message: { mid: 'mid-dm-1', text: 'unslop' },
            },
          ],
        },
      ],
    };
    const dmRes = await processWebhookPayload(textDmEvent, env, mockFetch);
    expect(dmRes.handledUnlocks).toBe(1);
    expect(sentMessages).toHaveLength(3);
    const dmUnlockBody = sentMessages[2].body as {
      message: { attachment: { payload: { buttons: Array<{ url?: string }> } } };
    };
    expect(dmUnlockBody.message.attachment.payload.buttons[0].url).toBe(
      'https://example.com/resources/playbook/',
    );
  });

  test('ignores self-comments, echo messages, and deleted messages', async () => {
    let apiCalls = 0;
    const mockFetch = (async (input: string | URL | Request) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://example.com/resources.json') {
        return Response.json(MOCK_RESOURCES);
      }
      apiCalls++;
      return Response.json({});
    }) as typeof fetch;

    const env = makeEnv();
    const res = await processWebhookPayload(
      {
        object: 'instagram',
        entry: [
          {
            id: 'my-ig-id',
            changes: [
              {
                field: 'comments',
                value: {
                  id: 'self-comment',
                  text: 'UNSLOP',
                  from: { id: 'other', username: 'democreator' },
                },
              },
            ],
            messaging: [
              {
                sender: { id: 'viewer-1' },
                message: { mid: 'm1', text: 'UNSLOP', is_echo: true },
              },
              {
                sender: { id: 'viewer-1' },
                message: { mid: 'm2', text: 'UNSLOP', is_deleted: true },
              },
              {
                sender: { id: 'my-ig-id' },
                message: { mid: 'm3', text: 'UNSLOP' },
              },
            ],
          },
        ],
      },
      env,
      mockFetch,
    );

    expect(res.handledComments).toBe(0);
    expect(res.handledUnlocks).toBe(0);
    expect(apiCalls).toBe(0);
  });

  test('posts exact public comment reply when PUBLIC_REPLY_ENABLED=true', async () => {
    const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url === 'https://example.com/resources.json') {
        return Response.json(MOCK_RESOURCES);
      }
      calls.push({ url, body: JSON.parse(String(init?.body)) as Record<string, unknown> });
      return Response.json({ id: 'ok' });
    }) as typeof fetch;

    const env = makeEnv({ PUBLIC_REPLY_ENABLED: 'true' });
    const res = await processWebhookPayload(
      {
        object: 'instagram',
        entry: [
          {
            id: 'my-ig-id',
            changes: [
              {
                field: 'comments',
                value: {
                  id: 'comment-pub-1',
                  text: 'UNSLOP',
                  from: { id: 'viewer-9', username: 'viewer9' },
                  media: { id: 'reel-9' },
                },
              },
            ],
          },
        ],
      },
      env,
      mockFetch,
    );

    expect(res.handledComments).toBe(1);
    expect(calls).toHaveLength(2);
    expect(calls[1].url).toBe('https://graph.facebook.com/v22.0/comment-pub-1/replies');
    expect(PUBLIC_REPLIES).toContain(String(calls[1].body.message));
    expect(PUBLIC_REPLIES.length).toBeGreaterThanOrEqual(6);
    for (const reply of PUBLIC_REPLIES) {
      expect(/\p{Extended_Pictographic}/u.test(reply)).toBe(false);
    }
  });
});

function extractCookie(setCookie: string | null, name: string): string {
  if (!setCookie) return '';
  const match = setCookie.match(new RegExp(`${name}=([^;]+)`));
  return match ? `${name}=${match[1]}` : '';
}

function makeCtx(): ExecutionContext {
  return { waitUntil: () => {} } as unknown as ExecutionContext;
}

describe('ThryveOps Reply multi-tenant app', () => {
  beforeEach(() => {
    resetResourcesCache();
  });

  test('serves landing and legal pages with ThryveOps LLC branding and all 3 scopes', async () => {
    const env = makeEnv({
      APP_ORIGIN: 'https://reply.thryveops.com',
      APP_NAME: 'ThryveOps Reply',
      COMPANY_NAME: 'ThryveOps LLC',
      SUPPORT_EMAIL: 'contact@thryveops.com',
      APP_KV: makeMemoryKV(),
    });
    for (const route of ['/', '/privacy', '/terms', '/data-deletion']) {
      const res = await worker.fetch(new Request(`https://reply.thryveops.com${route}`), env, makeCtx());
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain('ThryveOps LLC');
      expect(html).toContain('contact@thryveops.com');
    }
    const privacyHtml = await (
      await worker.fetch(new Request('https://reply.thryveops.com/privacy'), env, makeCtx())
    ).text();
    expect(privacyHtml).toContain('instagram_business_basic');
    expect(privacyHtml).toContain('instagram_business_manage_comments');
    expect(privacyHtml).toContain('instagram_business_manage_messages');
  });

  test('handles signup, login, reviewer login, logout, and auth redirect', async () => {
    const env = makeEnv({
      APP_KV: makeMemoryKV(),
      SESSION_SECRET: 'session-secret-test',
      REVIEWER_EMAIL: 'reviewer@example.com',
      REVIEWER_PASSWORD: 'StrongReviewerPassword123!',
    });

    // Unauthenticated /app redirects to /login
    const anon = await worker.fetch(new Request('https://reply.thryveops.com/app'), env, makeCtx());
    expect(anon.status).toBe(302);
    expect(anon.headers.get('Location')).toBe('/login');

    // Signup
    const signupBody = new URLSearchParams({
      name: 'Shiv Test',
      email: 'shiv@thryveops.com',
      password: 'Password123!',
    });
    const signupRes = await worker.fetch(
      new Request('https://reply.thryveops.com/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: signupBody.toString(),
      }),
      env,
      makeCtx(),
    );
    expect(signupRes.status).toBe(302);
    expect(signupRes.headers.get('Location')).toBe('/app');
    const sessionCookie = extractCookie(signupRes.headers.get('Set-Cookie'), 'tr_session');
    expect(sessionCookie).toContain('tr_session=');
    expect(signupRes.headers.get('Set-Cookie')).toContain('HttpOnly');

    // Authenticated dashboard renders
    const dashRes = await worker.fetch(
      new Request('https://reply.thryveops.com/app', { headers: { Cookie: sessionCookie } }),
      env,
      makeCtx(),
    );
    expect(dashRes.status).toBe(200);
    expect(await dashRes.text()).toContain('shiv@thryveops.com');

    // Bad password rejected
    const badLogin = await worker.fetch(
      new Request('https://reply.thryveops.com/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ email: 'shiv@thryveops.com', password: 'WrongPassword!' }).toString(),
      }),
      env,
      makeCtx(),
    );
    expect(badLogin.status).toBe(401);

    // Reviewer login works
    const revLogin = await worker.fetch(
      new Request('https://reply.thryveops.com/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          email: 'reviewer@example.com',
          password: 'StrongReviewerPassword123!',
        }).toString(),
      }),
      env,
      makeCtx(),
    );
    expect(revLogin.status).toBe(302);
    expect(revLogin.headers.get('Location')).toBe('/app');
  });

  test('builds Instagram Login OAuth URL with exact 3 scopes and exchanges code using canonical user_id', async () => {
    const env = makeEnv({
      APP_ORIGIN: 'https://reply.thryveops.com',
      APP_KV: makeMemoryKV(),
      INSTAGRAM_APP_ID: '1122334455',
      INSTAGRAM_APP_SECRET: 'ig-secret-xyz',
      SESSION_SECRET: 'sess-xyz',
    });

    // Sign up user
    const signupRes = await worker.fetch(
      new Request('https://reply.thryveops.com/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          name: 'Creator',
          email: 'creator@thryveops.com',
          password: 'Password123!',
        }).toString(),
      }),
      env,
      makeCtx(),
    );
    const sessionCookie = extractCookie(signupRes.headers.get('Set-Cookie'), 'tr_session');

    const startRes = await worker.fetch(
      new Request('https://reply.thryveops.com/auth/instagram/start', {
        headers: { Cookie: sessionCookie },
      }),
      env,
      makeCtx(),
    );
    expect(startRes.status).toBe(302);
    const loc = new URL(startRes.headers.get('Location')!);
    expect(loc.origin + loc.pathname).toBe('https://www.instagram.com/oauth/authorize');
    expect(loc.searchParams.get('client_id')).toBe('1122334455');
    expect(loc.searchParams.get('redirect_uri')).toBe('https://reply.thryveops.com/auth/instagram/callback');
    expect(loc.searchParams.get('scope')).toBe(
      'instagram_business_basic,instagram_business_manage_comments,instagram_business_manage_messages',
    );
    expect(loc.searchParams.get('state')).toBeTruthy();

    // Test exchangeInstagramCode maps canonical user_id vs app-scoped id and subscribes webhooks
    const seenUrls: string[] = [];
    const mockFetch = (async (input: string | URL | Request) => {
      const u = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      seenUrls.push(u);
      if (u === 'https://api.instagram.com/oauth/access_token') {
        return Response.json({ access_token: 'short-tok', user_id: 999888 });
      }
      if (u.startsWith('https://graph.instagram.com/access_token?')) {
        return Response.json({ access_token: 'long-tok-60d', expires_in: 5184000 });
      }
      if (u.includes('/me?fields=id,user_id,username')) {
        return Response.json({
          id: 'app-scoped-999',
          user_id: '178414000111222',
          username: 'democreator',
          account_type: 'CREATOR',
          profile_picture_url: 'https://example.com/pic.jpg',
        });
      }
      if (u.includes('/178414000111222/subscribed_apps')) {
        return Response.json({ success: true });
      }
      return Response.json({ error: 'unexpected' }, { status: 400 });
    }) as typeof fetch;

    const exchanged = await exchangeInstagramCode(env, 'AQCode123#_', mockFetch);
    expect(exchanged.igUserId).toBe('178414000111222');
    expect(exchanged.appScopedId).toBe('app-scoped-999');
    expect(exchanged.accessToken).toBe('long-tok-60d');
    expect(exchanged.webhooksSubscribed).toBe(true);
    expect(seenUrls.some((u) => u.includes('/178414000111222/subscribed_apps'))).toBe(true);
  });

  test('supports rules CRUD, owner authorization check, and multi-tenant webhook routing + logging', async () => {
    const kv = makeMemoryKV();
    const env = makeEnv({
      APP_KV: kv,
      SESSION_SECRET: 'sess-secret',
      IG_ACCESS_TOKEN: '',
      RESOURCES_URL: '',
    });

    // Sign up owner & attacker
    const mkUser = async (email: string) => {
      const r = await worker.fetch(
        new Request('https://reply.thryveops.com/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ name: email, email, password: 'Password123!' }).toString(),
        }),
        env,
        makeCtx(),
      );
      return extractCookie(r.headers.get('Set-Cookie'), 'tr_session');
    };
    const ownerCookie = await mkUser('owner@thryveops.com');
    const otherCookie = await mkUser('other@thryveops.com');

    // Attach account to owner via store (simulating completed OAuth)
    const ownerUserId = JSON.parse(
      await (async () => {
        const payload = ownerCookie.split('=')[1].split('.')[0];
        return atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      })(),
    ).uid as string;

    await saveIgAccount(kv, {
      igUserId: '178414777888999',
      appScopedId: 'asid-777',
      ownerUserId,
      username: 'tenantcreator',
      accessToken: 'tenant-long-tok',
      apiBase: 'https://graph.instagram.com/v22.0',
      tokenExpiresAt: '2027-02-27T00:00:00.000Z',
      webhooksSubscribed: true,
      webhookSubscribedFields: ['comments', 'messages', 'messaging_postbacks'],
      rules: [],
      connectedAt: '2026-12-29T00:00:00.000Z',
      updatedAt: '2026-12-29T00:00:00.000Z',
    });

    // Add rule as owner
    const addRes = await worker.fetch(
      new Request('https://reply.thryveops.com/app/accounts/178414777888999/rules', {
        method: 'POST',
        headers: {
          Cookie: ownerCookie,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          keyword: 'playbook',
          title: 'Growth Playbook',
          url: 'https://thryveops.com/playbook',
          followGate: 'on',
          publicReply: 'on',
        }).toString(),
      }),
      env,
      makeCtx(),
    );
    expect(addRes.status).toBe(302);
    expect(addRes.headers.get('Location')).toBe('/app?msg=rule_added');

    // Cross-user mutation blocked with 403
    const attackRes = await worker.fetch(
      new Request('https://reply.thryveops.com/app/accounts/178414777888999/disconnect', {
        method: 'POST',
        headers: { Cookie: otherCookie },
      }),
      env,
      makeCtx(),
    );
    expect(attackRes.status).toBe(403);

    // Reject javascript: URL
    const xssRuleRes = await worker.fetch(
      new Request('https://reply.thryveops.com/app/accounts/178414777888999/rules', {
        method: 'POST',
        headers: {
          Cookie: ownerCookie,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          keyword: 'bad',
          title: 'XSS',
          url: 'javascript:alert(1)',
        }).toString(),
      }),
      env,
      makeCtx(),
    );
    expect(xssRuleRes.status).toBe(302);
    expect(xssRuleRes.headers.get('Location')).toContain('err=');

    // Incoming webhook routed to tenant token & graph.instagram.com/v22.0
    const apiCalls: Array<{ url: string; auth: string | null }> = [];
    const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const u = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const auth = new Headers(init?.headers).get('Authorization');
      apiCalls.push({ url: u, auth });
      return Response.json({ message_id: 'mid-tenant' });
    }) as typeof fetch;

    const whRes = await processWebhookPayload(
      {
        object: 'instagram',
        entry: [
          {
            id: '178414777888999',
            changes: [
              {
                field: 'comments',
                value: {
                  id: 'c-tenant-1',
                  text: 'Send me the PLAYBOOK please',
                  from: { id: 'viewer-t1', username: 'alice' },
                  media: { id: 'reel-t1' },
                },
              },
            ],
          },
        ],
      },
      env,
      mockFetch,
    );
    expect(whRes.handledComments).toBe(1);
    expect(apiCalls).toHaveLength(2);
    expect(apiCalls[0].url).toBe('https://graph.instagram.com/v22.0/me/messages');
    expect(apiCalls[0].auth).toBe('Bearer tenant-long-tok');
    expect(apiCalls[1].url).toBe('https://graph.instagram.com/v22.0/c-tenant-1/replies');
  });

  test('accepts dual webhook secrets and processes signed Meta Data Deletion callback', async () => {
    const kv = makeMemoryKV();
    const env = makeEnv({
      APP_ORIGIN: 'https://reply.thryveops.com',
      APP_KV: kv,
      INSTAGRAM_APP_SECRET: 'ig-app-secret',
      META_APP_SECRET: 'meta-global-secret',
    });

    const rawBody = JSON.stringify({ object: 'instagram', entry: [] });
    const igSig = `sha256=${await hmacSha256Hex('ig-app-secret', rawBody)}`;
    const metaSig = `sha256=${await hmacSha256Hex('meta-global-secret', rawBody)}`;
    expect(await verifyMetaSignature(rawBody, igSig, ['ig-app-secret', 'meta-global-secret'])).toBe(true);
    expect(await verifyMetaSignature(rawBody, metaSig, ['ig-app-secret', 'meta-global-secret'])).toBe(true);

    await saveIgAccount(kv, {
      igUserId: '178414555666',
      appScopedId: 'asid-delete-me',
      ownerUserId: 'usr-none',
      username: 'todelete',
      accessToken: 'tok-del',
      apiBase: 'https://graph.instagram.com/v22.0',
      tokenExpiresAt: '2027-02-27T00:00:00.000Z',
      webhooksSubscribed: true,
      webhookSubscribedFields: ['comments'],
      rules: [],
      connectedAt: '2026-12-29T00:00:00.000Z',
      updatedAt: '2026-12-29T00:00:00.000Z',
    });

    // Reject invalid signed_request
    const badDel = await worker.fetch(
      new Request('https://reply.thryveops.com/api/meta/data-deletion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ signed_request: 'bad.payload' }).toString(),
      }),
      env,
      makeCtx(),
    );
    expect(badDel.status).toBe(400);

    // Valid signed_request with app-scoped ID wipes canonical ig_account record & returns confirmation receipt
    const payload = base64UrlEncodeString(
      JSON.stringify({ algorithm: 'HMAC-SHA256', issued_at: 1798570000, user_id: 'asid-delete-me' }),
    );
    const sig = await hmacSha256Base64Url('ig-app-secret', payload);
    const delRes = await worker.fetch(
      new Request('https://reply.thryveops.com/api/meta/data-deletion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ signed_request: `${sig}.${payload}` }).toString(),
      }),
      env,
      makeCtx(),
    );
    expect(delRes.status).toBe(200);
    const json = (await delRes.json()) as { url: string; confirmation_code: string };
    expect(json.confirmation_code).toMatch(/^del_/);
    expect(json.url).toContain(`/data-deletion-status?code=${json.confirmation_code}`);
    expect(await getIgAccount(kv, '178414555666')).toBeNull();

    // Receipt status page displays completed
    const statusRes = await worker.fetch(new Request(json.url), env, makeCtx());
    expect(statusRes.status).toBe(200);
    const statusHtml = await statusRes.text();
    expect(statusHtml).toContain(json.confirmation_code);
    expect(statusHtml).toContain('completed');
  });

  test('renders dedicated /app?view=logs and /app?view=settings workspace views', async () => {
    const kv = makeMemoryKV();
    const env = makeEnv({ APP_KV: kv, SESSION_SECRET: 'sess-view-test' });
    const signupRes = await worker.fetch(
      new Request('https://reply.thryveops.com/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          name: 'Viewer',
          email: 'viewer@thryveops.com',
          password: 'Password123!',
        }).toString(),
      }),
      env,
      makeCtx(),
    );
    const cookie = extractCookie(signupRes.headers.get('Set-Cookie'), 'tr_session');
    const uid = JSON.parse(
      atob(cookie.split('=')[1].split('.')[0].replace(/-/g, '+').replace(/_/g, '/')),
    ).uid as string;

    const ownerRecord = JSON.parse((await kv.get(`user:id:${uid}`))!);
    ownerRecord.connectedIgUserIds = ['178414999111222'];
    await kv.put(`user:id:${uid}`, JSON.stringify(ownerRecord));
    await saveIgAccount(kv, {
      igUserId: '178414999111222',
      ownerUserId: uid,
      username: 'thryveops',
      accountType: 'BUSINESS',
      accessToken: 'tok-view',
      apiBase: 'https://graph.instagram.com/v22.0',
      tokenExpiresAt: '2027-02-27T00:00:00.000Z',
      webhooksSubscribed: true,
      webhookSubscribedFields: ['comments', 'messages', 'messaging_postbacks'],
      rules: [],
      connectedAt: '2026-12-29T00:00:00.000Z',
      updatedAt: '2026-12-29T00:00:00.000Z',
    });

    const logsRes = await worker.fetch(
      new Request('https://reply.thryveops.com/app?view=logs', { headers: { Cookie: cookie } }),
      env,
      makeCtx(),
    );
    expect(logsRes.status).toBe(200);
    const logsHtml = await logsRes.text();
    expect(logsHtml).toContain('Deliveries');
    expect(logsHtml).toContain('Total Events');

    const settingsRes = await worker.fetch(
      new Request('https://reply.thryveops.com/app?view=settings', { headers: { Cookie: cookie } }),
      env,
      makeCtx(),
    );
    expect(settingsRes.status).toBe(200);
    const settingsHtml = await settingsRes.text();
    expect(settingsHtml).toContain('Instagram Connection');
    expect(settingsHtml).toContain('Resource Feed Sync');
    expect(settingsHtml).toContain('Danger Zone');
  });

  test('encrypts IG tokens at rest with AES-256-GCM and decrypts during webhook dispatch', async () => {
    const kv = makeMemoryKV();
    const secret = 'enc-master-secret-test';
    const env = makeEnv({
      APP_KV: kv,
      SESSION_SECRET: 'sess-sec',
      TOKEN_ENCRYPTION_KEY: secret,
      IG_ACCESS_TOKEN: '',
      RESOURCES_URL: '',
    });

    await saveIgAccount(
      kv,
      {
        igUserId: '178414000999888',
        ownerUserId: 'usr-1',
        username: 'encryptedcreator',
        accessToken: 'super-secret-ig-token-value',
        apiBase: 'https://graph.instagram.com/v22.0',
        tokenExpiresAt: '2027-02-27T00:00:00.000Z',
        webhooksSubscribed: true,
        webhookSubscribedFields: ['comments'],
        rules: [
          {
            id: 'rule_1',
            slug: 'guide',
            keyword: 'GUIDE',
            title: 'Guide',
            url: 'https://example.com/guide',
            followGate: false,
            publicReply: false,
            enabled: true,
            createdAt: '2026-12-29T00:00:00.000Z',
          },
        ],
        connectedAt: '2026-12-29T00:00:00.000Z',
        updatedAt: '2026-12-29T00:00:00.000Z',
      },
      secret,
    );

    const rawKv = await kv.get('ig_account:178414000999888');
    expect(rawKv).toBeTruthy();
    expect(rawKv!).not.toContain('super-secret-ig-token-value');
    expect(rawKv!).toContain('enc:v1:');

    const loaded = await getIgAccount(kv, '178414000999888', secret);
    expect(loaded?.accessToken).toBe('super-secret-ig-token-value');

    let seenAuth = '';
    const mockFetch = (async (_input: string | URL | Request, init?: RequestInit) => {
      seenAuth = new Headers(init?.headers).get('Authorization') || '';
      return Response.json({ message_id: 'mid-enc' });
    }) as typeof fetch;

    const res = await processWebhookPayload(
      {
        object: 'instagram',
        entry: [
          {
            id: '178414000999888',
            changes: [
              {
                field: 'comments',
                value: {
                  id: 'c-enc-1',
                  text: 'GUIDE please',
                  from: { id: 'viewer-e1', username: 'bob' },
                  media: { id: 'reel-e1' },
                },
              },
            ],
          },
        ],
      },
      env,
      mockFetch,
    );
    expect(res.handledComments).toBe(1);
    expect(seenAuth).toBe('Bearer super-secret-ig-token-value');
  });

  test('revokes session cookie server-side on logout and enforces CSRF origin checks', async () => {
    const kv = makeMemoryKV();
    const env = makeEnv({ APP_KV: kv, SESSION_SECRET: 'sess-revoke-test' });

    const signupRes = await worker.fetch(
      new Request('https://reply.thryveops.com/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Origin: 'https://reply.thryveops.com',
          'Sec-Fetch-Site': 'same-origin',
        },
        body: new URLSearchParams({
          name: 'Logout Test',
          email: 'logout@thryveops.com',
          password: 'Password123!',
        }).toString(),
      }),
      env,
      makeCtx(),
    );
    expect(signupRes.status).toBe(302);
    const cookie = extractCookie(signupRes.headers.get('Set-Cookie'), 'tr_session');

    // Cross-origin POST rejected with 403
    const csrfOrigin = await worker.fetch(
      new Request('https://reply.thryveops.com/logout', {
        method: 'POST',
        headers: { Cookie: cookie, Origin: 'https://evil.example' },
      }),
      env,
      makeCtx(),
    );
    expect(csrfOrigin.status).toBe(403);

    const csrfFetchSite = await worker.fetch(
      new Request('https://reply.thryveops.com/logout', {
        method: 'POST',
        headers: { Cookie: cookie, 'Sec-Fetch-Site': 'cross-site' },
      }),
      env,
      makeCtx(),
    );
    expect(csrfFetchSite.status).toBe(403);

    // Same-origin logout revokes jti
    const logoutRes = await worker.fetch(
      new Request('https://reply.thryveops.com/logout', {
        method: 'POST',
        headers: {
          Cookie: cookie,
          Origin: 'https://reply.thryveops.com',
          'Sec-Fetch-Site': 'same-origin',
        },
      }),
      env,
      makeCtx(),
    );
    expect(logoutRes.status).toBe(302);

    // Reusing old cookie after logout redirects to /login
    const afterRes = await worker.fetch(
      new Request('https://reply.thryveops.com/app', { headers: { Cookie: cookie } }),
      env,
      makeCtx(),
    );
    expect(afterRes.status).toBe(302);
    expect(afterRes.headers.get('Location')).toBe('/login');
  });

  test('blocks signup honeypot, rate-limits signup & login, fails closed on webhook, and sets security headers', async () => {
    const kv = makeMemoryKV();
    const envNoSecret = makeEnv({
      APP_KV: kv,
      SESSION_SECRET: 'sess-sec-hdr',
      INSTAGRAM_APP_SECRET: '',
      META_APP_SECRET: '',
    });

    // Security headers on landing & auth pages
    const rootRes = await worker.fetch(new Request('https://reply.thryveops.com/'), envNoSecret, makeCtx());
    expect(rootRes.headers.get('X-Frame-Options')).toBe('DENY');
    expect(rootRes.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
    expect(rootRes.headers.get('Content-Security-Policy')).toContain("frame-ancestors 'none'");

    const loginPageRes = await worker.fetch(new Request('https://reply.thryveops.com/login'), envNoSecret, makeCtx());
    expect(loginPageRes.headers.get('Cache-Control')).toBe('no-store');

    // Fail-closed webhook returns 503 when secrets unset
    const whNoSecret = await worker.fetch(
      new Request('https://reply.thryveops.com/webhook', {
        method: 'POST',
        body: JSON.stringify({ object: 'instagram', entry: [] }),
      }),
      envNoSecret,
      makeCtx(),
    );
    expect(whNoSecret.status).toBe(503);

    // Invalid signature returns 401 when secret is set
    const whBadSig = await worker.fetch(
      new Request('https://reply.thryveops.com/webhook', {
        method: 'POST',
        headers: { 'x-hub-signature-256': 'sha256=deadbeef' },
        body: JSON.stringify({ object: 'instagram', entry: [] }),
      }),
      makeEnv({ APP_KV: kv, META_APP_SECRET: 'real-secret' }),
      makeCtx(),
    );
    expect(whBadSig.status).toBe(401);

    // Filled honeypot blocks signup without creating user
    const botRes = await worker.fetch(
      new Request('https://reply.thryveops.com/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'CF-Connecting-IP': '203.0.113.10',
        },
        body: new URLSearchParams({
          name: 'Bot',
          email: 'bot@spam.example',
          password: 'Password123!',
          company_website: 'https://spam.example',
        }).toString(),
      }),
      envNoSecret,
      makeCtx(),
    );
    expect(botRes.status).toBe(400);
    expect(await kv.get('user:email:bot@spam.example')).toBeNull();

    // Signup IP rate limit (>5/hour -> 429)
    let lastSignupStatus = 0;
    let lastSignupRetry = '';
    for (let i = 0; i < 6; i++) {
      const r = await worker.fetch(
        new Request('https://reply.thryveops.com/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'CF-Connecting-IP': '203.0.113.20',
          },
          body: new URLSearchParams({
            name: `User ${i}`,
            email: `u${i}@rate.example`,
            password: 'Password123!',
          }).toString(),
        }),
        envNoSecret,
        makeCtx(),
      );
      lastSignupStatus = r.status;
      lastSignupRetry = r.headers.get('Retry-After') || '';
    }
    expect(lastSignupStatus).toBe(429);
    expect(Number(lastSignupRetry)).toBeGreaterThan(0);

    // Login IP+email rate limit (>8/15m -> 429)
    let lastLoginStatus = 0;
    let lastLoginRetry = '';
    for (let i = 0; i < 9; i++) {
      const r = await worker.fetch(
        new Request('https://reply.thryveops.com/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'CF-Connecting-IP': '203.0.113.30',
          },
          body: new URLSearchParams({
            email: 'victim@rate.example',
            password: 'WrongPassword!',
          }).toString(),
        }),
        envNoSecret,
        makeCtx(),
      );
      lastLoginStatus = r.status;
      lastLoginRetry = r.headers.get('Retry-After') || '';
    }
    expect(lastLoginStatus).toBe(429);
    expect(Number(lastLoginRetry)).toBeGreaterThan(0);
  });

  test('supports Meta Unified Login OAuth URL, SUAT exchange, and graph.facebook.com/v27.0 webhook routing', async () => {
    const kv = makeMemoryKV();
    const env = makeEnv({
      APP_ORIGIN: 'https://reply.thryveops.com',
      APP_KV: kv,
      META_APP_ID: '1751513886309245',
      META_LOGIN_CONFIG_ID: '1714623353581050',
      META_APP_SECRET: 'meta-unified-secret',
      INSTAGRAM_APP_ID: '',
      INSTAGRAM_APP_SECRET: '',
      SESSION_SECRET: 'sess-unified',
      IG_ACCESS_TOKEN: '',
      RESOURCES_URL: '',
    });

    const signupRes = await worker.fetch(
      new Request('https://reply.thryveops.com/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          name: 'Unified Creator',
          email: 'unified@thryveops.com',
          password: 'Password123!',
        }).toString(),
      }),
      env,
      makeCtx(),
    );
    const cookie = extractCookie(signupRes.headers.get('Set-Cookie'), 'tr_session');

    const healthRes = await worker.fetch(new Request('https://reply.thryveops.com/health'), env, makeCtx());
    const health = (await healthRes.json()) as { oauthConfigured: boolean; oauthMode: string };
    expect(health.oauthConfigured).toBe(true);
    expect(health.oauthMode).toBe('unified_login');

    const startRes = await worker.fetch(
      new Request('https://reply.thryveops.com/auth/instagram/start', {
        headers: { Cookie: cookie },
      }),
      env,
      makeCtx(),
    );
    expect(startRes.status).toBe(302);
    const loc = new URL(startRes.headers.get('Location')!);
    expect(loc.origin + loc.pathname).toBe('https://www.facebook.com/dialog/oauth');
    expect(loc.searchParams.get('client_id')).toBe('1751513886309245');
    expect(loc.searchParams.get('config_id')).toBe('1714623353581050');
    expect(loc.searchParams.get('redirect_uri')).toBe('https://reply.thryveops.com/auth/instagram/callback');
    expect(loc.searchParams.get('override_default_response_type')).toBe('true');

    const seenUrls: string[] = [];
    const mockFetch = (async (input: string | URL | Request) => {
      const u = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      seenUrls.push(u);
      if (u.startsWith('https://graph.facebook.com/v27.0/oauth/access_token?')) {
        return Response.json({ access_token: 'suat-token-never-expires' });
      }
      if (u.includes('/me/assigned_instagram_accounts')) {
        return Response.json({
          data: [{ id: '178414888777666', username: 'thryveops' }],
        });
      }
      if (u.includes('/178414888777666/subscribed_apps')) {
        return Response.json({ success: true });
      }
      return Response.json({ error: 'unexpected' }, { status: 400 });
    }) as typeof fetch;

    const exchanged = await exchangeInstagramCode(env, 'AQUnifiedCode#_', mockFetch);
    expect(exchanged.igUserId).toBe('178414888777666');
    expect(exchanged.username).toBe('thryveops');
    expect(exchanged.apiBase).toBe('https://graph.facebook.com/v27.0');
    expect(exchanged.tokenExpiresAt).toBe('never');
    expect(exchanged.webhooksSubscribed).toBe(true);
    expect(seenUrls.some((u) => u.includes('/178414888777666/subscribed_apps'))).toBe(true);

    // Webhook routing uses /{igUserId}/messages on graph.facebook.com
    await saveIgAccount(kv, {
      igUserId: '178414888777666',
      ownerUserId: 'usr-u1',
      username: 'thryveops',
      accessToken: 'suat-token-never-expires',
      apiBase: 'https://graph.facebook.com/v27.0',
      tokenExpiresAt: 'never',
      webhooksSubscribed: true,
      webhookSubscribedFields: ['comments', 'messages', 'messaging_postbacks'],
      rules: [
        {
          id: 'rule_u1',
          slug: 'ops',
          keyword: 'OPS',
          title: 'Ops Guide',
          url: 'https://thryveops.com/guides/ops',
          followGate: false,
          publicReply: false,
          enabled: true,
          createdAt: '2027-01-01T00:00:00.000Z',
        },
      ],
      connectedAt: '2027-01-01T00:00:00.000Z',
      updatedAt: '2027-01-01T00:00:00.000Z',
    });

    const sentUrls: string[] = [];
    const whFetch = (async (input: string | URL | Request) => {
      sentUrls.push(typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url);
      return Response.json({ message_id: 'mid-u1' });
    }) as typeof fetch;

    const whRes = await processWebhookPayload(
      {
        object: 'instagram',
        entry: [
          {
            id: '178414888777666',
            changes: [
              {
                field: 'comments',
                value: {
                  id: 'c-u1',
                  text: 'OPS please',
                  from: { id: 'viewer-u1', username: 'viewer1' },
                  media: { id: 'reel-u1' },
                },
              },
            ],
          },
        ],
      },
      env,
      whFetch,
    );
    expect(whRes.handledComments).toBe(1);
    expect(sentUrls[0]).toBe('https://graph.facebook.com/v27.0/178414888777666/messages');

    // Unified Login dashboard hides unconfigured OAuth warning and centers empty onboarding state
    const dashRes = await worker.fetch(
      new Request('https://reply.thryveops.com/app', { headers: { Cookie: cookie } }),
      env,
      makeCtx(),
    );
    const dashHtml = await dashRes.text();
    expect(dashRes.status).toBe(200);
    expect(dashHtml).toContain('canvas-inner-empty');
    expect(dashHtml).not.toContain('not configured on this environment yet');
  });
});
