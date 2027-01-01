export interface Env {
  /** Public base origin for redirects, callbacks, and legal links */
  APP_ORIGIN?: string;
  /** Product display name */
  APP_NAME?: string;
  /** Legal entity display name */
  COMPANY_NAME?: string;
  /** Support & privacy contact email */
  SUPPORT_EMAIL?: string;

  /** Instagram API with Unified Login (Facebook Login for Business + SUAT) */
  META_APP_ID?: string;
  META_LOGIN_CONFIG_ID?: string;
  /** Meta App Secret (Unified Login token exchange & webhook HMAC signature verification) */
  META_APP_SECRET?: string;
  /** Legacy Instagram API with Instagram Login App ID & Secret */
  INSTAGRAM_APP_ID?: string;
  INSTAGRAM_APP_SECRET?: string;
  /** Meta webhook verify token */
  WEBHOOK_VERIFY_TOKEN: string;
  /** HMAC signing secret for HttpOnly session cookies & OAuth state */
  SESSION_SECRET?: string;
  /** Optional dedicated master key for AES-256-GCM encrypting stored IG tokens in KV */
  TOKEN_ENCRYPTION_KEY?: string;
  /** Optional pre-seeded Meta App Reviewer demo credentials */
  REVIEWER_EMAIL?: string;
  REVIEWER_PASSWORD?: string;

  /** Legacy single-tenant fallback fields */
  RESOURCES_URL: string;
  IG_HANDLE: string;
  IG_API_BASE: string;
  IG_ACCOUNT_ID: string;
  IG_ACCESS_TOKEN: string;
  FOLLOW_GATE_ENABLED?: string;
  PUBLIC_REPLY_ENABLED?: string;

  /** KV storage (APP_KV preferred for multi-tenant state; falls back to DEDUP_KV) */
  DEDUP_KV?: KVNamespace;
  APP_KV?: KVNamespace;
}

export interface ResourceEntry {
  slug: string;
  keyword: string;
  title: string;
  url: string;
}

export interface WebhookPayload {
  object?: string;
  entry?: Array<{
    id?: string;
    time?: number;
    changes?: Array<{
      field?: string;
      value?: {
        id?: string;
        text?: string;
        from?: { id?: string; username?: string };
        media?: { id?: string };
      };
    }>;
    messaging?: Array<{
      sender?: { id?: string };
      recipient?: { id?: string };
      timestamp?: number;
      postback?: { mid?: string; payload?: string; title?: string };
      message?: {
        mid?: string;
        text?: string;
        is_echo?: boolean;
        is_deleted?: boolean;
        quick_reply?: { payload?: string };
      };
    }>;
  }>;
}

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  connectedIgUserIds: string[];
  createdAt: string;
}

export interface AutomationRule {
  id: string;
  slug: string;
  keyword: string;
  title: string;
  url: string;
  followGate: boolean;
  publicReply: boolean;
  enabled: boolean;
  createdAt: string;
}

export interface ConnectedIgAccount {
  /** Canonical Instagram Professional Account ID (`profile.user_id`) matching webhook `entry.id` */
  igUserId: string;
  /** App-scoped ID (`profile.id`) matching Meta `signed_request.user_id` */
  appScopedId?: string;
  ownerUserId: string;
  username: string;
  accountType?: string;
  profilePictureUrl?: string;
  /** Long-lived Instagram User Access Token (never rendered in UI or logs) */
  accessToken: string;
  apiBase: string;
  tokenExpiresAt: string;
  webhooksSubscribed: boolean;
  webhookSubscribedFields: string[];
  resourcesFeedUrl?: string;
  rules: AutomationRule[];
  connectedAt: string;
  updatedAt: string;
}

export interface ActivityLogEntry {
  id: string;
  igUserId: string;
  type: 'comment' | 'unlock' | 'nudge' | 'error';
  keyword?: string;
  actor?: string;
  status: string;
  detail?: string;
  timestamp: string;
}

export interface DeletionReceipt {
  code: string;
  requestedAt: string;
  completedAt: string;
  status: 'completed';
  userIdRef: string;
  accountsRemoved: number;
}
