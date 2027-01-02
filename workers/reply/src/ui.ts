import { getAppOrigin, INSTAGRAM_SCOPES, isOAuthConfigured } from './instagram';
import type {
  ActivityLogEntry,
  ConnectedIgAccount,
  DeletionReceipt,
  Env,
  UserRecord,
} from './types';

export type DashboardView = 'rules' | 'logs' | 'settings';

export interface DashboardOptions {
  activeView?: DashboardView;
  selectedAccountId?: string;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function appMeta(env: Env) {
  return {
    appName: env.APP_NAME || 'ThryveOps Reply',
    companyName: env.COMPANY_NAME || 'ThryveOps LLC',
    supportEmail: env.SUPPORT_EMAIL || 'contact@thryveops.com',
    origin: getAppOrigin(env),
  };
}

const THRYVE_MARK_SVG = `<svg width="24" height="24" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24,5.5 A15,15 0 1,1 16,5.5"/><line x1="7" y1="13" x2="33" y2="13"/><line x1="20" y1="13" x2="20" y2="32"/></svg>`;

const THRYVE_MARK_LG_SVG = `<svg width="28" height="28" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24,5.5 A15,15 0 1,1 16,5.5"/><line x1="7" y1="13" x2="33" y2="13"/><line x1="20" y1="13" x2="20" y2="32"/></svg>`;

const ICON_RULES = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16"/><path d="M4 12h10"/><path d="M4 18h14"/><circle cx="19" cy="12" r="2"/></svg>`;

const ICON_LOGS = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;

const ICON_SETTINGS = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;

const ICON_PLUS = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;

const ICON_MORE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>`;

const ICON_CLOSE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

const ICON_FLOW_ARROW = `<svg width="16" height="22" viewBox="0 0 16 22" fill="none" aria-hidden="true"><line x1="8" y1="0" x2="8" y2="18" stroke="#ebc070" stroke-width="1.25" stroke-opacity="0.72"/><path d="M4.5 14.5L8 18.5L11.5 14.5" stroke="#ebc070" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.85"/></svg>`;

const FAVICON_DATA_URI = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2314161b'/%3E%3Cg transform='translate(12,12)' fill='none' stroke='%23ECECEF' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M24,5.5 A15,15 0 1,1 16,5.5'/%3E%3Cline x1='7' y1='13' x2='33' y2='13'/%3E%3Cline x1='20' y1='13' x2='20' y2='32'/%3E%3C/g%3E%3C/svg%3E`;

const BASE_CSS = `
  :root {
    --ink: #0a0c0f;
    --ink-2: #121417;
    --ink-3: #1c1e22;
    --line: rgba(255, 255, 255, 0.085);
    --line-strong: rgba(255, 255, 255, 0.16);
    --paper: #eef0f3;
    --silver: #c5cbd2;
    --mist: #c0c4cb;
    --fog: #8e949d;
    --gold: #ebc070;
    --ok: #34d399;
    --ok-bg: rgba(52, 211, 153, 0.08);
    --ok-line: rgba(52, 211, 153, 0.24);
    --warn: #ebc070;
    --warn-bg: rgba(235, 192, 112, 0.08);
    --warn-line: rgba(235, 192, 112, 0.24);
    --err: #f87171;
    --err-bg: rgba(248, 113, 113, 0.08);
    --err-line: rgba(248, 113, 113, 0.24);
    --font-sans: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    --font-mono: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --ease: cubic-bezier(0.16, 1, 0.3, 1);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    position: relative;
    font-family: var(--font-sans);
    background: var(--ink);
    color: var(--paper);
    line-height: 1.5;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }
  body::before {
    content: "";
    pointer-events: none;
    position: absolute;
    inset: 0;
    z-index: 50;
    opacity: 0.03;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  a { color: inherit; text-underline-offset: 3px; }
  a:focus-visible, button:focus-visible, input:focus-visible, summary:focus-visible {
    outline: 2px solid var(--gold);
    outline-offset: 2px;
  }
  h1, h2, h3, p { margin: 0; }
  .tabular { font-variant-numeric: tabular-nums; }
  .mono { font-family: var(--font-mono); }
  .mono-label {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--fog);
  }
  .wrap { width: min(100% - 48px, 1180px); margin-inline: auto; }
  .link-quiet {
    color: var(--fog);
    text-decoration: none;
    transition: color 0.18s ease;
  }
  .link-quiet:hover { color: var(--paper); }
  .link-underline {
    text-decoration: none;
    color: var(--mist);
    background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat;
    transition: background-size 0.35s var(--ease), color 0.18s ease;
    padding-bottom: 1px;
  }
  .link-underline:hover { color: var(--paper); background-size: 100% 1px; }

  /* Buttons */
  .btn-primary, .btn-ghost, .btn-danger, .btn-text {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    font-family: var(--font-sans);
    font-size: 13.5px;
    font-weight: 550;
    line-height: 1.2;
    text-decoration: none;
    cursor: pointer;
    white-space: nowrap;
    border-radius: 999px;
    border: 1px solid transparent;
    transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  }
  .btn-primary {
    background: var(--paper);
    color: var(--ink);
    padding: 9px 18px;
  }
  .btn-primary:hover { background: #ffffff; }
  .btn-lg { padding: 11px 22px; font-size: 14px; }
  .btn-sm { padding: 6px 13px; font-size: 12.5px; }
  .btn-ghost {
    background: transparent;
    color: var(--paper);
    border-color: var(--line-strong);
    padding: 9px 16px;
  }
  .btn-ghost:hover { border-color: rgba(255, 255, 255, 0.28); background: rgba(255, 255, 255, 0.04); }
  .btn-ghost.btn-sm { padding: 6px 12px; font-size: 12.5px; }
  .btn-danger {
    background: transparent;
    color: var(--err);
    border-color: var(--err-line);
    padding: 7px 14px;
    font-size: 12.5px;
  }
  .btn-danger:hover { background: var(--err-bg); border-color: rgba(248, 113, 113, 0.44); }
  .btn-text {
    background: transparent;
    color: var(--fog);
    padding: 6px 8px;
    border-radius: 6px;
    font-weight: 500;
  }
  .btn-text:hover { color: var(--paper); background: rgba(255, 255, 255, 0.045); }
  .inline-form { display: inline; margin: 0; }

  /* Inline status dot (no pill background clutter) */
  .status-inline {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12.5px;
    font-weight: 500;
    white-space: nowrap;
  }
  .status-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .status-ok { color: var(--ok); }
  .status-ok .status-dot { background: var(--ok); }
  .status-paused { color: var(--fog); }
  .status-paused .status-dot { background: #5a6068; }
  .status-warn { color: var(--warn); }
  .status-warn .status-dot { background: var(--warn); }
  .status-err { color: var(--err); }
  .status-err .status-dot { background: var(--err); }

  /* Glass squircle emblem (Resend-inspired, ThryveOps SVG mark) */
  .emblem-squircle {
    width: 56px;
    height: 56px;
    border-radius: 15px;
    background: linear-gradient(180deg, #1b1e24 0%, #101216 100%);
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 20px 44px rgba(0, 0, 0, 0.55);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--paper);
  }
  .emblem-squircle-sm {
    width: 44px;
    height: 44px;
    border-radius: 12px;
  }

  /* Flash banner */
  .flash {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 11px 14px;
    border-radius: 9px;
    font-size: 13.5px;
    border: 1px solid;
    margin-bottom: 20px;
    transition: opacity 0.22s ease, transform 0.22s ease;
  }
  .flash-dismissing { opacity: 0; transform: translateY(-4px); pointer-events: none; }
  .flash-close {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: inherit;
    opacity: 0.7;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
  }
  .flash-close:hover { opacity: 1; background: rgba(255, 255, 255, 0.08); }
  .flash-ok { background: var(--ok-bg); color: var(--ok); border-color: var(--ok-line); }
  .flash-err { background: var(--err-bg); color: var(--err); border-color: var(--err-line); }

  /* Public topbar */
  .public-shell { display: flex; flex-direction: column; min-height: 100vh; }
  .public-main { flex: 1 0 auto; position: relative; z-index: 1; }
  header.topbar {
    position: sticky;
    top: 0;
    z-index: 40;
    background: rgba(10, 12, 15, 0.82);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--line);
  }
  .topbar-inner {
    height: 68px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    text-decoration: none;
    color: var(--paper);
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.02em;
    white-space: nowrap;
  }
  .brand-muted { color: var(--fog); font-weight: 400; }
  .top-nav { display: flex; align-items: center; gap: 22px; font-size: 13.5px; }

  /* Centered editorial hero (Resend + Linear) */
  .hero-band {
    position: relative;
    padding: 76px 0 48px;
    text-align: center;
    background: radial-gradient(ellipse 680px 360px at 50% 0%, rgba(235, 192, 112, 0.068), transparent 72%);
  }
  .hero-title {
    margin: 24px auto 0;
    max-width: 16ch;
    font-size: clamp(38px, 5.4vw, 66px);
    font-weight: 300;
    line-height: 1.03;
    letter-spacing: -0.045em;
    color: var(--paper);
  }
  .hero-lead {
    margin: 20px auto 0;
    max-width: 50ch;
    font-size: 16.5px;
    line-height: 1.6;
    color: var(--fog);
  }
  .hero-cta {
    margin-top: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    flex-wrap: wrap;
  }

  /* Full-width Product & Flow Stage (Linear + ManyChat) */
  .stage-wrap { padding: 12px 0 64px; }
  .stage-frame {
    position: relative;
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.11);
    background: var(--ink-2);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 32px 80px rgba(0, 0, 0, 0.6);
    overflow: hidden;
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  }
  .stage-left {
    display: grid;
    grid-template-columns: 168px minmax(0, 1fr);
    min-width: 0;
  }
  .stage-side {
    background: #0e1014;
    border-right: 1px solid var(--line);
    padding: 18px 14px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .stage-acct {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 8px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.035);
    border: 1px solid var(--line);
    font-size: 12px;
    font-weight: 500;
    color: var(--paper);
    min-width: 0;
  }
  .stage-acct-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .stage-nav-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 9px;
    border-radius: 7px;
    font-size: 12.5px;
    color: var(--fog);
  }
  .stage-nav-item.active {
    background: rgba(255, 255, 255, 0.06);
    color: var(--paper);
    font-weight: 500;
  }
  .stage-content { padding: 22px 24px; min-width: 0; }
  .stage-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--line);
  }
  .stage-title { font-size: 15px; font-weight: 600; letter-spacing: -0.015em; }
  .stage-count { font-size: 12px; color: var(--fog); margin-left: 8px; font-weight: 400; }
  .stage-add {
    font-size: 11.5px;
    font-weight: 600;
    background: var(--paper);
    color: var(--ink);
    padding: 5px 11px;
    border-radius: 999px;
  }
  .stage-row {
    display: grid;
    grid-template-columns: 78px minmax(0, 1fr) 74px;
    gap: 12px;
    align-items: center;
    padding: 15px 0;
    border-bottom: 1px solid var(--line);
  }
  .stage-row:last-child { border-bottom: none; }
  .stage-kw {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--paper);
    letter-spacing: 0.02em;
  }
  .stage-dest-title { font-size: 13px; font-weight: 500; color: var(--paper); }
  .stage-dest-meta { font-size: 11.5px; color: var(--fog); margin-top: 2px; }
  .stage-status { text-align: right; }

  /* Right side: 3-node vertical flow (ManyChat-inspired, obsidian + gold) */
  .stage-right {
    border-left: 1px solid var(--line);
    padding: 22px 24px 26px;
    background: #0f1216;
    display: flex;
    flex-direction: column;
  }
  .flow-stack {
    margin-top: 16px;
    display: flex;
    flex-direction: column;
    align-items: stretch;
  }
  .flow-node {
    padding: 13px 15px;
    border-radius: 10px;
    background: var(--ink-2);
    border: 1px solid var(--line);
  }
  .flow-node-accent {
    border-color: rgba(235, 192, 112, 0.28);
    background: linear-gradient(180deg, rgba(235, 192, 112, 0.05) 0%, var(--ink-2) 100%);
  }
  .flow-node-label {
    font-family: var(--font-mono);
    font-size: 10.5px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--fog);
    margin-bottom: 4px;
  }
  .flow-node-accent .flow-node-label { color: var(--gold); }
  .flow-node-body { font-size: 13px; color: var(--paper); font-weight: 500; }
  .flow-node-sub { font-size: 11.5px; color: var(--fog); margin-top: 3px; font-family: var(--font-mono); }
  .flow-connector { display: flex; justify-content: center; padding: 2px 0; }

  /* Single tight compliance band */
  .compliance-band {
    border-top: 1px solid var(--line);
    padding: 48px 0 64px;
  }
  .pillars-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 36px;
  }
  .pillar-num { font-family: var(--font-mono); font-size: 11.5px; color: var(--gold); margin-bottom: 10px; }
  .pillar-title { font-size: 15.5px; font-weight: 550; letter-spacing: -0.015em; margin-bottom: 6px; }
  .pillar-copy { font-size: 13.5px; color: var(--fog); line-height: 1.6; }
  .scope-bar {
    margin-top: 36px;
    padding-top: 24px;
    border-top: 1px solid var(--line);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    font-size: 12.5px;
    color: var(--fog);
  }
  .scope-names { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; font-family: var(--font-mono); font-size: 12px; color: var(--mist); }
  .scope-links { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }

  /* Public signature footer */
  footer.marketing-footer {
    position: relative;
    overflow: hidden;
    border-top: 1px solid var(--line);
    background: var(--ink-2);
    z-index: 1;
  }
  .footer-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 48px;
    padding: 52px 0 36px;
  }
  .footer-statement {
    max-width: 320px;
    font-size: 30px;
    font-weight: 300;
    line-height: 1.08;
    letter-spacing: -0.04em;
    color: var(--paper);
  }
  .footer-note { margin-top: 14px; font-size: 13.5px; color: var(--fog); max-width: 320px; }
  .footer-list { list-style: none; margin: 14px 0 0; padding: 0; font-size: 13.5px; }
  .footer-list li { margin-bottom: 9px; }
  .footer-wordmark {
    pointer-events: none;
    user-select: none;
    text-align: center;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.06em;
    color: rgba(255, 255, 255, 0.035);
    font-size: clamp(68px, 15.5vw, 196px);
    padding: 4px 16px 24px;
  }
  .footer-bar {
    border-top: 1px solid var(--line);
    padding: 18px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    font-size: 12px;
    color: var(--fog);
  }

  /* App Workspace Shell (Resend + Linear + AutoSend) */
  .app-shell {
    display: grid;
    grid-template-columns: 228px minmax(0, 1fr);
    min-height: 100vh;
    position: relative;
    z-index: 1;
  }
  .sidebar {
    background: var(--ink-2);
    border-right: 1px solid var(--line);
    padding: 18px 14px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .side-brand {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 2px 6px;
    text-decoration: none;
    color: var(--paper);
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
  .side-acct-block { display: flex; flex-direction: column; gap: 4px; }
  .side-acct-label {
    padding: 0 8px 4px;
    font-family: var(--font-mono);
    font-size: 10.5px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: #6b7280;
  }
  .side-acct {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 9px;
    border-radius: 9px;
    text-decoration: none;
    border: 1px solid transparent;
    transition: background-color 0.16s ease, border-color 0.16s ease;
  }
  .side-acct:hover { background: rgba(255, 255, 255, 0.035); }
  .side-acct.active {
    background: var(--ink-3);
    border-color: var(--line);
  }
  .side-avatar, .side-avatar-fb {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .side-avatar { object-fit: cover; border: 1px solid var(--line-strong); }
  .side-avatar-fb {
    background: #23262c;
    border: 1px solid var(--line-strong);
    color: var(--paper);
    font-size: 11px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .side-acct-meta { min-width: 0; flex: 1; }
  .side-acct-handle {
    display: block;
    font-size: 12.5px;
    font-weight: 550;
    color: var(--paper);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .side-acct-sub {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    color: var(--fog);
    margin-top: 1px;
  }
  .side-add-acct {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 7px 9px;
    border-radius: 8px;
    font-size: 12.5px;
    color: var(--fog);
    text-decoration: none;
    transition: color 0.16s ease, background-color 0.16s ease;
  }
  .side-add-acct:hover { color: var(--paper); background: rgba(255, 255, 255, 0.035); }
  .side-nav { display: flex; flex-direction: column; gap: 2px; }
  .side-link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 13.5px;
    font-weight: 450;
    color: var(--fog);
    text-decoration: none;
    transition: color 0.15s ease, background-color 0.15s ease;
  }
  .side-link:hover { color: var(--paper); background: rgba(255, 255, 255, 0.04); }
  .side-link.active {
    color: var(--paper);
    background: var(--ink-3);
    font-weight: 550;
  }
  .side-foot {
    margin-top: auto;
    padding-top: 16px;
    border-top: 1px solid var(--line);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .side-email {
    font-size: 12px;
    color: var(--fog);
    padding: 0 6px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .side-legal {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 6px;
    font-size: 11.5px;
  }
  .side-signout {
    width: 100%;
    text-align: left;
    justify-content: flex-start;
    padding: 7px 6px;
    border-radius: 7px;
    background: transparent;
    border: none;
    color: var(--mist);
    font-family: var(--font-sans);
    font-size: 12.5px;
    cursor: pointer;
    transition: color 0.15s ease, background-color 0.15s ease;
  }
  .side-signout:hover { color: var(--paper); background: rgba(255, 255, 255, 0.04); }

  /* Mobile workspace header (shown <= 840px) */
  .mobile-bar { display: none; }

  /* Main canvas */
  .canvas {
    padding: 36px 44px 64px;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .canvas-inner {
    width: 100%;
    max-width: 1020px;
    margin-inline: auto;
  }
  .canvas-inner-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: calc(100vh - 120px);
  }
  .canvas-inner-empty .flash {
    width: 100%;
    max-width: 520px;
  }
  .view-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 24px;
    border-bottom: 1px solid var(--line);
    margin-bottom: 8px;
  }
  .view-title-row { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
  .view-title { font-size: 24px; font-weight: 500; letter-spacing: -0.028em; color: var(--paper); }
  .view-meta { font-size: 13px; color: var(--fog); }

  /* Borderless hairline workspace tables (Linear + Resend) */
  .table-wrap { width: 100%; overflow-x: auto; }
  table.clean-table { width: 100%; border-collapse: collapse; }
  table.clean-table th {
    text-align: left;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--fog);
    padding: 16px 16px 12px 0;
    border-bottom: 1px solid var(--line);
    white-space: nowrap;
  }
  table.clean-table th:last-child, table.clean-table td:last-child {
    text-align: right;
    padding-right: 0;
  }
  table.clean-table td {
    padding: 16px 16px 16px 0;
    border-bottom: 1px solid var(--line);
    vertical-align: middle;
    font-size: 13.5px;
    color: var(--mist);
  }
  table.clean-table tbody tr { transition: background-color 0.14s ease; }
  table.clean-table tbody tr:hover { background: rgba(255, 255, 255, 0.018); }
  .kw-text {
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 600;
    color: var(--paper);
    letter-spacing: 0.02em;
  }
  .dest-title { font-size: 13.5px; font-weight: 500; color: var(--paper); }
  .dest-url {
    font-family: var(--font-mono);
    font-size: 11.5px;
    color: var(--fog);
    margin-top: 2px;
    max-width: 440px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .behavior-text { font-size: 13px; color: var(--fog); white-space: nowrap; }
  .row-actions {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
  }

  /* Row overflow menu (progressive disclosure for Delete) */
  details.row-menu { position: relative; display: inline-block; text-align: left; }
  details.row-menu summary {
    list-style: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: 7px;
    color: var(--fog);
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
  }
  details.row-menu summary::-webkit-details-marker { display: none; }
  details.row-menu summary:hover,
  details.row-menu[open] summary {
    background: var(--ink-3);
    color: var(--paper);
  }
  .menu-pop {
    position: absolute;
    right: 0;
    top: calc(100% + 4px);
    min-width: 148px;
    padding: 5px;
    border-radius: 10px;
    background: #171a1f;
    border: 1px solid var(--line-strong);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.58);
    z-index: 30;
  }
  .menu-item-danger {
    width: 100%;
    text-align: left;
    background: transparent;
    border: none;
    border-radius: 6px;
    padding: 7px 10px;
    font-family: var(--font-sans);
    font-size: 13px;
    font-weight: 500;
    color: var(--err);
    cursor: pointer;
  }
  .menu-item-danger:hover { background: var(--err-bg); }

  /* AutoSend-style single horizontal metrics strip */
  .metrics-strip {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--ink-2);
    margin: 20px 0 12px;
    overflow: hidden;
  }
  .metric-cell {
    padding: 16px 18px;
    border-right: 1px solid var(--line);
  }
  .metric-cell:last-child { border-right: none; }
  .metric-label {
    font-family: var(--font-mono);
    font-size: 10.5px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--fog);
  }
  .metric-val {
    margin-top: 6px;
    font-size: 22px;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: var(--paper);
    font-variant-numeric: tabular-nums;
  }
  .metric-val-ok { color: var(--ok); }
  .metric-val-warn { color: var(--warn); }
  .metric-val-err { color: var(--err); }

  /* Railway-style Settings sections */
  .settings-stack { max-width: 680px; }
  .settings-section {
    padding: 28px 0;
    border-bottom: 1px solid var(--line);
  }
  .settings-section:last-child { border-bottom: none; }
  .settings-title { font-size: 16px; font-weight: 550; letter-spacing: -0.015em; margin-bottom: 6px; }
  .settings-desc { font-size: 13.5px; color: var(--fog); line-height: 1.55; margin-bottom: 18px; }
  .kv-list { display: flex; flex-direction: column; }
  .kv-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 13px 0;
    border-top: 1px solid var(--line);
    flex-wrap: wrap;
  }
  .kv-key { font-size: 13px; color: var(--fog); }
  .kv-val { font-size: 13px; color: var(--paper); display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

  /* Empty states */
  .empty-state {
    width: 100%;
    max-width: 520px;
    padding: 40px 24px;
    text-align: center;
    margin-inline: auto;
  }
  .empty-state h2 { font-size: 22px; font-weight: 500; letter-spacing: -0.025em; margin-bottom: 10px; }
  .empty-state p { color: var(--fog); font-size: 14.5px; max-width: 44ch; margin: 0 auto 24px; line-height: 1.55; }
  .empty-row { text-align: center !important; padding: 48px 16px !important; color: var(--fog); }

  /* Forms & Dialogs */
  .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
  .field label { font-size: 12.5px; font-weight: 500; color: var(--silver); }
  .field input[type="text"],
  .field input[type="email"],
  .field input[type="password"],
  .field input[type="url"] {
    width: 100%;
    padding: 10px 12px;
    border-radius: 8px;
    border: 1px solid var(--line-strong);
    background: var(--ink);
    color: var(--paper);
    font-family: var(--font-sans);
    font-size: 14px;
    transition: border-color 0.16s ease;
  }
  .field input::placeholder { color: #616770; }
  .field input:hover { border-color: rgba(255, 255, 255, 0.26); }
  .field input:focus { border-color: var(--gold); outline: none; }
  .field input:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
  .checkbox-row {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--mist);
    cursor: pointer;
  }
  .checkbox-row input[type="checkbox"] { width: 15px; height: 15px; accent-color: var(--gold); }
  .checks-stack { display: flex; flex-direction: column; gap: 10px; margin: 4px 0 22px; }

  dialog.modal {
    padding: 0;
    border: 1px solid var(--line-strong);
    border-radius: 14px;
    background: var(--ink-2);
    color: var(--paper);
    max-width: 460px;
    width: calc(100% - 32px);
    box-shadow: 0 28px 72px rgba(0, 0, 0, 0.72);
  }
  dialog.modal::backdrop {
    background: rgba(5, 7, 10, 0.74);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }
  .modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 22px;
    border-bottom: 1px solid var(--line);
  }
  .modal-title { font-size: 16px; font-weight: 600; letter-spacing: -0.015em; }
  .modal-close {
    width: 30px;
    height: 30px;
    border-radius: 7px;
    background: transparent;
    border: none;
    color: var(--fog);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .modal-close:hover { background: var(--ink-3); color: var(--paper); }
  .modal-body { padding: 22px; }
  .modal-foot {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding: 16px 22px;
    border-top: 1px solid var(--line);
    background: rgba(255, 255, 255, 0.012);
  }

  /* Auth sheet */
  .auth-wrap {
    max-width: 400px;
    margin: 72px auto 80px;
    text-align: center;
  }
  .auth-card {
    margin-top: 22px;
    background: var(--ink-2);
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 28px;
    text-align: left;
  }
  .auth-title { font-size: 24px; font-weight: 400; letter-spacing: -0.03em; margin-top: 18px; }
  .auth-sub { font-size: 14px; color: var(--fog); margin-top: 6px; }

  /* Legal prose */
  .prose-wrap { max-width: 720px; padding: 52px 0 72px; }
  .prose-title { font-size: clamp(30px, 4vw, 40px); font-weight: 300; letter-spacing: -0.04em; margin-bottom: 10px; }
  .prose-meta { font-size: 13px; color: var(--fog); padding-bottom: 24px; border-bottom: 1px solid var(--line); margin-bottom: 28px; }
  .prose h2 { font-size: 17px; font-weight: 550; letter-spacing: -0.015em; margin: 32px 0 10px; }
  .prose p { font-size: 15px; line-height: 1.65; color: var(--mist); margin-bottom: 14px; }
  .prose ul { margin: 0 0 16px; padding-left: 20px; color: var(--mist); font-size: 15px; line-height: 1.65; }
  .prose li { margin-bottom: 10px; }
  .prose code { font-family: var(--font-mono); font-size: 12px; color: var(--paper); background: var(--ink-3); padding: 2px 6px; border-radius: 4px; }

  @media (max-width: 980px) {
    .stage-frame { grid-template-columns: 1fr; }
    .stage-right { border-left: none; border-top: 1px solid var(--line); }
    .pillars-grid, .footer-grid { grid-template-columns: 1fr; gap: 28px; }
    .metrics-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .metric-cell:nth-child(3) { border-right: none; }
    .metric-cell:nth-child(n+4) { border-top: 1px solid var(--line); }
  }
  @media (max-width: 840px) {
    .app-shell { grid-template-columns: 1fr; }
    .sidebar { display: none; }
    .mobile-bar {
      display: block;
      background: var(--ink-2);
      border-bottom: 1px solid var(--line);
    }
    .mobile-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
    }
    .mobile-tabs {
      display: flex;
      gap: 4px;
      padding: 0 12px 10px;
      overflow-x: auto;
    }
    .mobile-tab {
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 13px;
      text-decoration: none;
      color: var(--fog);
      white-space: nowrap;
    }
    .mobile-tab.active { background: var(--ink-3); color: var(--paper); font-weight: 550; }
    .canvas { padding: 24px 18px 48px; }
    .stage-left { grid-template-columns: 1fr; }
    .stage-side { display: none; }
    .field input[type="text"],
    .field input[type="email"],
    .field input[type="password"],
    .field input[type="url"] { font-size: 16px; }
  }
  @media (max-width: 600px) {
    .wrap { width: min(100% - 32px, 1180px); }
    .top-nav { gap: 14px; }
    .top-nav .hide-sm { display: none; }
    .metrics-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .metric-cell { border-right: 1px solid var(--line) !important; border-top: 1px solid var(--line); }
    .metric-cell:nth-child(-n+2) { border-top: none; }
    .metric-cell:nth-child(even) { border-right: none !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; }
  }
`;

const WORKSPACE_SCRIPT = `<script>
(function(){
  document.addEventListener('click',function(e){
    var dismissFlash=e.target.closest('[data-dismiss-flash]');
    if(dismissFlash){
      var f=dismissFlash.closest('.flash');
      if(f){f.classList.add('flash-dismissing');setTimeout(function(){f.remove();},220);}
      return;
    }
    var openBtn=e.target.closest('[data-open-dialog]');
    if(openBtn){
      var d=document.getElementById(openBtn.getAttribute('data-open-dialog'));
      if(d&&typeof d.showModal==='function'){d.showModal();}
      return;
    }
    var closeBtn=e.target.closest('[data-close-dialog]');
    if(closeBtn){
      var cd=closeBtn.closest('dialog');
      if(cd){cd.close();}
      return;
    }
    if(e.target.tagName==='DIALOG'&&e.target.classList.contains('modal')){
      var r=e.target.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){e.target.close();}
    }
    document.querySelectorAll('details.row-menu[open]').forEach(function(m){
      if(!m.contains(e.target)){m.removeAttribute('open');}
    });
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      document.querySelectorAll('details.row-menu[open]').forEach(function(m){m.removeAttribute('open');});
    }
  });
  document.querySelectorAll('.flash-ok[data-auto-dismiss]').forEach(function(f){
    setTimeout(function(){
      if(!f.isConnected){return;}
      f.classList.add('flash-dismissing');
      setTimeout(function(){if(f.isConnected){f.remove();}},220);
    },4500);
  });
  if(window.history&&typeof window.history.replaceState==='function'){
    var u=new URL(window.location.href);
    var changed=false;
    if(u.searchParams.has('msg')){u.searchParams.delete('msg');changed=true;}
    if(u.searchParams.has('err')){u.searchParams.delete('err');changed=true;}
    if(u.hash==='#_=_'){u.hash='';changed=true;}
    if(changed){window.history.replaceState(null,'',u.pathname+u.search+u.hash);}
  }
})();
</script>`;

function renderHead(env: Env, title: string): string {
  const m = appMeta(env);
  return `<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#0a0c0f" />
  <title>${escapeHtml(title)} — ${escapeHtml(m.appName)}</title>
  <link rel="icon" href="${FAVICON_DATA_URI}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>${BASE_CSS}</style>
</head>`;
}

function renderMarketingFooter(env: Env): string {
  const m = appMeta(env);
  return `<footer class="marketing-footer">
    <div class="wrap footer-grid">
      <div>
        <p class="footer-statement">Technology that grows your business.</p>
        <p class="footer-note">${escapeHtml(m.appName)} is built and operated by ${escapeHtml(m.companyName)}. Columbia, MD.</p>
      </div>
      <div>
        <p class="mono-label">Product</p>
        <ul class="footer-list">
          <li><a class="link-underline" href="/">Home</a></li>
          <li><a class="link-underline" href="/signup">Create Account</a></li>
          <li><a class="link-underline" href="/login">Log In</a></li>
          <li><a class="link-underline" href="/privacy">Privacy Policy</a></li>
          <li><a class="link-underline" href="/terms">Terms of Service</a></li>
          <li><a class="link-underline" href="/data-deletion">Data Deletion</a></li>
        </ul>
      </div>
      <div>
        <p class="mono-label">Contact</p>
        <ul class="footer-list">
          <li><a class="link-underline" href="mailto:${escapeHtml(m.supportEmail)}">${escapeHtml(m.supportEmail)}</a></li>
          <li><a class="link-underline" href="https://thryveops.com">thryveops.com</a></li>
          <li><a class="link-underline" href="https://www.instagram.com/thryveops/" target="_blank" rel="noopener">Instagram @thryveops</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-wordmark" aria-hidden="true">ThryveOps</div>
    <div class="wrap footer-bar">
      <span>&copy; 2026 ${escapeHtml(m.companyName)}</span>
      <span>Instagram API with Instagram Login</span>
    </div>
  </footer>`;
}

function publicLayout(
  env: Env,
  title: string,
  bodyHtml: string,
  user: UserRecord | null = null,
): string {
  const navHtml = user
    ? `<a class="link-quiet" href="/app">Dashboard</a>
       <form class="inline-form" method="post" action="/logout"><button class="btn-ghost btn-sm" type="submit">Sign Out</button></form>`
    : `<a class="link-quiet hide-sm" href="/#how-it-works">How it works</a>
       <a class="link-quiet hide-sm" href="/privacy">Privacy</a>
       <a class="link-quiet" href="/login">Log in</a>
       <a class="btn-primary btn-sm" href="/signup">Create Account</a>`;

  return `<!doctype html>
<html lang="en">
${renderHead(env, title)}
<body>
  <div class="public-shell">
    <header class="topbar">
      <div class="wrap topbar-inner">
        <a class="brand" href="/">
          ${THRYVE_MARK_SVG}
          <span>ThryveOps <span class="brand-muted">Reply</span></span>
        </a>
        <nav class="top-nav" aria-label="Primary">${navHtml}</nav>
      </div>
    </header>
    <main class="public-main">${bodyHtml}</main>
    ${renderMarketingFooter(env)}
  </div>
</body>
</html>`;
}

export function renderLandingPage(env: Env, user: UserRecord | null): string {
  const m = appMeta(env);
  const ctaHtml = user
    ? `<a class="btn-primary btn-lg" href="/app">Open Dashboard</a>`
    : `<a class="btn-primary btn-lg" href="/signup">Create Account</a>
       <a class="btn-text" href="/login">Log in &rarr;</a>`;

  const body = `
    <section class="hero-band">
      <div class="wrap">
        <span class="emblem-squircle" aria-hidden="true">${THRYVE_MARK_LG_SVG}</span>
        <h1 class="hero-title">Reply to every comment the moment it lands.</h1>
        <p class="hero-lead">
          Connect your Instagram Professional account via official Instagram Login, define keyword triggers, and deliver requested links automatically inside Meta&rsquo;s messaging windows.
        </p>
        <div class="hero-cta">${ctaHtml}</div>
      </div>
    </section>

    <section class="wrap stage-wrap" aria-label="Product preview">
      <div class="stage-frame">
        <div class="stage-left">
          <aside class="stage-side" aria-hidden="true">
            <div class="stage-acct">
              <span class="status-dot" style="background:var(--ok);"></span>
              <span class="stage-acct-name">@thryveops</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:2px;">
              <div class="stage-nav-item active">${ICON_RULES}<span>Automations</span></div>
              <div class="stage-nav-item">${ICON_LOGS}<span>Deliveries</span></div>
              <div class="stage-nav-item">${ICON_SETTINGS}<span>Settings</span></div>
            </div>
          </aside>
          <div class="stage-content">
            <div class="stage-head">
              <div>
                <span class="stage-title">Automations</span>
                <span class="stage-count">3 rules</span>
              </div>
              <span class="stage-add">+ New Rule</span>
            </div>
            <div>
              <div class="stage-row">
                <span class="stage-kw">PLAYBOOK</span>
                <div>
                  <div class="stage-dest-title">Growth Automation Guide</div>
                  <div class="stage-dest-meta">Follow gate &middot; Public reply</div>
                </div>
                <div class="stage-status"><span class="status-inline status-ok"><span class="status-dot"></span>Active</span></div>
              </div>
              <div class="stage-row">
                <span class="stage-kw">AUDIT</span>
                <div>
                  <div class="stage-dest-title">Technical Site Checklist</div>
                  <div class="stage-dest-meta">Follow gate &middot; Public reply</div>
                </div>
                <div class="stage-status"><span class="status-inline status-ok"><span class="status-dot"></span>Active</span></div>
              </div>
              <div class="stage-row">
                <span class="stage-kw">TEMPLATE</span>
                <div>
                  <div class="stage-dest-title">Launch Workflow Kit</div>
                  <div class="stage-dest-meta">Direct link</div>
                </div>
                <div class="stage-status"><span class="status-inline status-paused"><span class="status-dot"></span>Paused</span></div>
              </div>
            </div>
          </div>
        </div>

        <div class="stage-right">
          <p class="mono-label">Execution Flow</p>
          <div class="flow-stack">
            <div class="flow-node">
              <div class="flow-node-label">01 &middot; Trigger</div>
              <div class="flow-node-body">Viewer comments PLAYBOOK on Reel</div>
              <div class="flow-node-sub">webhooks: comments</div>
            </div>
            <div class="flow-connector">${ICON_FLOW_ARROW}</div>
            <div class="flow-node flow-node-accent">
              <div class="flow-node-label">02 &middot; Private Reply + Gate</div>
              <div class="flow-node-body">Checks follow status via Meta API</div>
              <div class="flow-node-sub">is_user_follow_business: true</div>
            </div>
            <div class="flow-connector">${ICON_FLOW_ARROW}</div>
            <div class="flow-node">
              <div class="flow-node-label">03 &middot; Deliver</div>
              <div class="flow-node-body">Sends requested link card in DM</div>
              <div class="flow-node-sub">thryveops.com/guides/playbook</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="how-it-works" class="compliance-band">
      <div class="wrap">
        <div class="pillars-grid">
          <div>
            <p class="pillar-num">01</p>
            <h2 class="pillar-title">Official Instagram Login</h2>
            <p class="pillar-copy">Connect Business or Creator accounts through Meta&rsquo;s native OAuth consent screen using only three required permissions.</p>
          </div>
          <div>
            <p class="pillar-num">02</p>
            <h2 class="pillar-title">7-day &amp; 24-hour Meta windows</h2>
            <p class="pillar-copy">One Private Reply per matching comment, 24-hour deduplication, zero cold outreach, and zero DM media binary caching.</p>
          </div>
          <div>
            <p class="pillar-num">03</p>
            <h2 class="pillar-title">Instant disconnect &amp; deletion</h2>
            <p class="pillar-copy">Revoke webhooks and wipe tokens, rules, and delivery logs in one click or via Meta&rsquo;s signed data deletion callback.</p>
          </div>
        </div>
        <div class="scope-bar">
          <div class="scope-names">
            ${INSTAGRAM_SCOPES.map((s) => `<span>${escapeHtml(s)}</span>`).join('')}
          </div>
          <div class="scope-links">
            <a class="link-quiet" href="/privacy">Privacy Policy</a>
            <a class="link-quiet" href="/terms">Terms</a>
            <a class="link-quiet" href="/data-deletion">Data Deletion</a>
          </div>
        </div>
      </div>
    </section>
  `;
  return publicLayout(env, m.appName, body, user);
}

export function renderAuthPage(
  env: Env,
  mode: 'login' | 'signup',
  error?: string,
): string {
  const isSignup = mode === 'signup';
  const heading = isSignup ? 'Create your account' : 'Log in to ThryveOps Reply';
  const sub = isSignup
    ? 'Connect your Instagram Professional account right after signup.'
    : 'Manage connected Instagram accounts and keyword automations.';
  const action = isSignup ? '/signup' : '/login';
  const submitLabel = isSignup ? 'Create Account' : 'Log In';
  const switchHtml = isSignup
    ? `Already have an account? <a class="link-underline" href="/login">Log in</a>`
    : `Need an account? <a class="link-underline" href="/signup">Create one</a>`;

  const nameField = isSignup
    ? `<div class="field">
         <label for="name">Full name</label>
         <input id="name" name="name" type="text" required maxlength="80" autocomplete="name" placeholder="Jane Doe" />
       </div>
       <div style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;" aria-hidden="true">
         <label for="company_website">Website</label>
         <input id="company_website" name="company_website" type="text" tabindex="-1" autocomplete="off" />
       </div>`
    : '';

  const errorHtml = error
    ? `<div class="flash flash-err" role="alert">${escapeHtml(error)}</div>`
    : '';

  const body = `
    <div class="wrap">
      <div class="auth-wrap">
        <span class="emblem-squircle emblem-squircle-sm" aria-hidden="true">${THRYVE_MARK_SVG}</span>
        <h1 class="auth-title">${escapeHtml(heading)}</h1>
        <p class="auth-sub">${escapeHtml(sub)}</p>
        <div class="auth-card">
          ${errorHtml}
          <form method="post" action="${action}">
            ${nameField}
            <div class="field">
              <label for="email">Email</label>
              <input id="email" name="email" type="email" required autocomplete="email" placeholder="you@company.com" />
            </div>
            <div class="field">
              <label for="password">Password</label>
              <input id="password" name="password" type="password" required minlength="8" autocomplete="${isSignup ? 'new-password' : 'current-password'}" placeholder="${isSignup ? 'At least 8 characters' : 'Your password'}" />
            </div>
            <button class="btn-primary btn-lg" type="submit" style="width:100%;margin-top:6px;">${escapeHtml(submitLabel)}</button>
          </form>
        </div>
        <p style="font-size:13px;color:var(--fog);margin-top:20px;">${switchHtml}</p>
      </div>
    </div>
  `;
  return publicLayout(env, isSignup ? 'Create Account' : 'Log In', body, null);
}

function logStatusMeta(entry: ActivityLogEntry): { cls: string; label: string } {
  if (entry.type === 'error') return { cls: 'status-err', label: 'Failed' };
  if (entry.type === 'nudge') return { cls: 'status-warn', label: 'Follow Nudge' };
  if (entry.status === 'dm_and_reply_sent') return { cls: 'status-ok', label: 'DM + Reply' };
  if (entry.status === 'dm_sent') return { cls: 'status-ok', label: 'DM Sent' };
  return { cls: 'status-ok', label: 'Unlocked' };
}

function accountAvatar(account: ConnectedIgAccount): string {
  if (account.profilePictureUrl) {
    return `<img class="side-avatar" src="${escapeHtml(account.profilePictureUrl)}" alt="@${escapeHtml(account.username)}" />`;
  }
  return `<span class="side-avatar-fb" aria-hidden="true">${escapeHtml(account.username.slice(0, 1).toUpperCase() || 'I')}</span>`;
}

function viewHref(view: DashboardView, accountId?: string): string {
  const params = new URLSearchParams();
  if (view !== 'rules') params.set('view', view);
  if (accountId) params.set('account', accountId);
  const qs = params.toString();
  return qs ? `/app?${qs}` : '/app';
}

function renderRulesView(account: ConnectedIgAccount): string {
  const idEnc = encodeURIComponent(account.igUserId);
  const countLabel = `${account.rules.length} ${account.rules.length === 1 ? 'rule' : 'rules'}`;

  const rowsHtml = account.rules.length
    ? account.rules
        .map((rule) => {
          const ruleEnc = encodeURIComponent(rule.id);
          const behavior = rule.followGate
            ? rule.publicReply
              ? 'Follow gate · Public reply'
              : 'Follow gate'
            : rule.publicReply
              ? 'Direct link · Public reply'
              : 'Direct link';
          const statusCls = rule.enabled ? 'status-ok' : 'status-paused';
          const statusText = rule.enabled ? 'Active' : 'Paused';

          return `<tr>
            <td><span class="kw-text">${escapeHtml(rule.keyword)}</span></td>
            <td>
              <div class="dest-title">${escapeHtml(rule.title)}</div>
              <div class="dest-url" title="${escapeHtml(rule.url)}">${escapeHtml(rule.url)}</div>
            </td>
            <td class="behavior-text">${escapeHtml(behavior)}</td>
            <td><span class="status-inline ${statusCls}"><span class="status-dot" aria-hidden="true"></span>${statusText}</span></td>
            <td>
              <div class="row-actions">
                <form class="inline-form" method="post" action="/app/accounts/${idEnc}/rules/${ruleEnc}/toggle">
                  <button class="btn-text" type="submit">${rule.enabled ? 'Pause' : 'Resume'}</button>
                </form>
                <details class="row-menu">
                  <summary aria-label="More actions for ${escapeHtml(rule.keyword)}">${ICON_MORE}</summary>
                  <div class="menu-pop">
                    <form method="post" action="/app/accounts/${idEnc}/rules/${ruleEnc}/delete">
                      <button class="menu-item-danger" type="submit">Delete rule</button>
                    </form>
                  </div>
                </details>
              </div>
            </td>
          </tr>`;
        })
        .join('')
    : `<tr>
         <td colspan="5" class="empty-row">
           <p style="margin-bottom:14px;color:var(--fog);">No keyword rules yet for @${escapeHtml(account.username)}.</p>
           <button class="btn-primary btn-sm" type="button" data-open-dialog="new-rule-dialog">${ICON_PLUS}<span>Create First Rule</span></button>
         </td>
       </tr>`;

  return `
    <div class="view-header">
      <div class="view-title-row">
        <h1 class="view-title">Automations</h1>
        <span class="view-meta tabular">${countLabel}</span>
      </div>
      <button class="btn-primary btn-sm" type="button" data-open-dialog="new-rule-dialog">${ICON_PLUS}<span>New Rule</span></button>
    </div>

    <div class="table-wrap">
      <table class="clean-table">
        <thead>
          <tr>
            <th style="width:120px;">Trigger</th>
            <th>Destination</th>
            <th>Behavior</th>
            <th style="width:110px;">Status</th>
            <th style="width:120px;">Actions</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>

    <dialog class="modal" id="new-rule-dialog" aria-labelledby="new-rule-title">
      <div class="modal-head">
        <h2 class="modal-title" id="new-rule-title">New Keyword Rule</h2>
        <button class="modal-close" type="button" data-close-dialog="1" aria-label="Close modal">${ICON_CLOSE}</button>
      </div>
      <form method="post" action="/app/accounts/${idEnc}/rules">
        <div class="modal-body">
          <div class="field">
            <label for="new-kw">Comment keyword</label>
            <input id="new-kw" name="keyword" type="text" required placeholder="UNSLOP" />
          </div>
          <div class="field">
            <label for="new-title">Resource title</label>
            <input id="new-title" name="title" type="text" required placeholder="UI Craft Setup Prompt" />
          </div>
          <div class="field">
            <label for="new-url">Destination URL</label>
            <input id="new-url" name="url" type="url" required placeholder="https://example.com/guide" />
          </div>
          <div class="checks-stack">
            <label class="checkbox-row"><input type="checkbox" name="followGate" checked /> Require follow before link</label>
            <label class="checkbox-row"><input type="checkbox" name="publicReply" checked /> Post short public reply</label>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn-ghost btn-sm" type="button" data-close-dialog="1">Cancel</button>
          <button class="btn-primary btn-sm" type="submit">Create Rule</button>
        </div>
      </form>
    </dialog>
  `;
}

function renderLogsView(account: ConnectedIgAccount, logs: ActivityLogEntry[]): string {
  const total = logs.length;
  const unlocked = logs.filter((l) => l.type === 'unlock').length;
  const replies = logs.filter((l) => l.type === 'comment').length;
  const nudges = logs.filter((l) => l.type === 'nudge').length;
  const failed = logs.filter((l) => l.type === 'error').length;

  const rowsHtml = logs.length
    ? logs
        .map((entry) => {
          const st = logStatusMeta(entry);
          return `<tr>
            <td><span class="status-inline ${st.cls}"><span class="status-dot" aria-hidden="true"></span>${escapeHtml(st.label)}</span></td>
            <td>
              <span style="color:var(--paper);font-weight:500;">${escapeHtml(entry.actor || 'Unknown')}</span>
              ${entry.keyword ? `<span class="mono" style="font-size:11.5px;color:var(--fog);margin-left:8px;">${escapeHtml(entry.keyword)}</span>` : ''}
            </td>
            <td style="color:var(--fog);">${escapeHtml(entry.detail || '')}</td>
            <td class="mono tabular" style="color:var(--fog);font-size:12px;white-space:nowrap;">${escapeHtml(entry.timestamp.replace('T', ' ').slice(0, 19))}</td>
          </tr>`;
        })
        .join('')
    : `<tr>
         <td colspan="4" class="empty-row">No webhook deliveries yet for @${escapeHtml(account.username)}. Events appear here after a comment matches an active rule.</td>
       </tr>`;

  return `
    <div class="view-header">
      <div class="view-title-row">
        <h1 class="view-title">Deliveries</h1>
        <span class="view-meta">@${escapeHtml(account.username)}</span>
      </div>
      <a class="btn-ghost btn-sm" href="${escapeHtml(viewHref('logs', account.igUserId))}">Refresh</a>
    </div>

    <div class="metrics-strip" role="region" aria-label="Delivery summary">
      <div class="metric-cell">
        <div class="metric-label">Total Events</div>
        <div class="metric-val">${total}</div>
      </div>
      <div class="metric-cell">
        <div class="metric-label">Unlocked</div>
        <div class="metric-val metric-val-ok">${unlocked}</div>
      </div>
      <div class="metric-cell">
        <div class="metric-label">DM + Replies</div>
        <div class="metric-val">${replies}</div>
      </div>
      <div class="metric-cell">
        <div class="metric-label">Follow Nudges</div>
        <div class="metric-val metric-val-warn">${nudges}</div>
      </div>
      <div class="metric-cell">
        <div class="metric-label">Failed</div>
        <div class="metric-val ${failed > 0 ? 'metric-val-err' : ''}">${failed}</div>
      </div>
    </div>

    <div class="table-wrap">
      <table class="clean-table">
        <thead>
          <tr>
            <th style="width:140px;">Status</th>
            <th>Actor &amp; Keyword</th>
            <th>Detail</th>
            <th style="width:170px;">Time (UTC)</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
}

function renderSettingsView(account: ConnectedIgAccount): string {
  const idEnc = encodeURIComponent(account.igUserId);
  const expiresDate = account.tokenExpiresAt ? escapeHtml(account.tokenExpiresAt.slice(0, 10)) : 'unknown';
  const webhookCls = account.webhooksSubscribed ? 'status-ok' : 'status-warn';
  const webhookLabel = account.webhooksSubscribed
    ? `Subscribed to ${escapeHtml((account.webhookSubscribedFields || ['comments', 'messages', 'messaging_postbacks']).join(', '))}`
    : 'Not subscribed';

  return `
    <div class="view-header">
      <div class="view-title-row">
        <h1 class="view-title">Settings</h1>
        <span class="view-meta">@${escapeHtml(account.username)}</span>
      </div>
    </div>

    <div class="settings-stack">
      <section class="settings-section">
        <h2 class="settings-title">Instagram Connection</h2>
        <p class="settings-desc">Managed through Meta&rsquo;s official Instagram API with Instagram Login.</p>
        <div class="kv-list">
          <div class="kv-row">
            <span class="kv-key">Account</span>
            <span class="kv-val">
              <strong>@${escapeHtml(account.username)}</strong>
              ${account.accountType ? `<span class="mono" style="font-size:11px;color:var(--fog);">${escapeHtml(account.accountType)}</span>` : ''}
            </span>
          </div>
          <div class="kv-row">
            <span class="kv-key">Canonical IG User ID</span>
            <span class="kv-val mono tabular">${escapeHtml(account.igUserId)}</span>
          </div>
          <div class="kv-row">
            <span class="kv-key">Webhooks</span>
            <span class="kv-val">
              <span class="status-inline ${webhookCls}"><span class="status-dot" aria-hidden="true"></span>${webhookLabel}</span>
              <form class="inline-form" method="post" action="/app/accounts/${idEnc}/resubscribe">
                <button class="btn-ghost btn-sm" type="submit">Resubscribe Webhooks</button>
              </form>
            </span>
          </div>
          <div class="kv-row">
            <span class="kv-key">Long-lived token</span>
            <span class="kv-val">
              <span class="tabular" style="color:var(--fog);">Expires ${expiresDate}</span>
              <form class="inline-form" method="post" action="/app/accounts/${idEnc}/refresh-token">
                <button class="btn-ghost btn-sm" type="submit">Refresh Token</button>
              </form>
            </span>
          </div>
          <div class="kv-row">
            <span class="kv-key">Permissions</span>
            <span class="kv-val mono" style="font-size:11.5px;color:var(--mist);">${INSTAGRAM_SCOPES.map((s) => escapeHtml(s)).join(' · ')}</span>
          </div>
        </div>
      </section>

      <section class="settings-section">
        <h2 class="settings-title">Resource Feed Sync</h2>
        <p class="settings-desc">Optionally import keyword rules from a public JSON endpoint returning <code>resources[]</code>. Manual rules take precedence on duplicate keywords.</p>
        <form method="post" action="/app/accounts/${idEnc}/feed">
          <div class="field">
            <label for="feed-url">Feed URL</label>
            <input id="feed-url" name="resourcesFeedUrl" type="url" value="${escapeHtml(account.resourcesFeedUrl || '')}" placeholder="https://example.com/resources.json" />
          </div>
          <button class="btn-ghost btn-sm" type="submit">Save Feed URL</button>
        </form>
      </section>

      <section class="settings-section">
        <h2 class="settings-title" style="color:var(--err);">Danger Zone</h2>
        <p class="settings-desc">Unsubscribes webhooks and permanently deletes the access token, keyword rules, and delivery logs for @${escapeHtml(account.username)}.</p>
        <button class="btn-danger" type="button" data-open-dialog="disconnect-dialog">Disconnect @${escapeHtml(account.username)}</button>
      </section>
    </div>

    <dialog class="modal" id="disconnect-dialog" aria-labelledby="disconnect-title">
      <div class="modal-head">
        <h2 class="modal-title" id="disconnect-title">Disconnect @${escapeHtml(account.username)}?</h2>
        <button class="modal-close" type="button" data-close-dialog="1" aria-label="Close modal">${ICON_CLOSE}</button>
      </div>
      <div class="modal-body">
        <p style="font-size:14px;color:var(--fog);line-height:1.55;">This unsubscribes Instagram webhooks and permanently removes the access token, keyword rules, and delivery logs for this account.</p>
      </div>
      <div class="modal-foot">
        <button class="btn-ghost btn-sm" type="button" data-close-dialog="1">Keep Connected</button>
        <form class="inline-form" method="post" action="/app/accounts/${idEnc}/disconnect">
          <button class="btn-danger" type="submit">Disconnect Account</button>
        </form>
      </div>
    </dialog>
  `;
}

export function renderDashboardPage(
  env: Env,
  user: UserRecord,
  accounts: ConnectedIgAccount[],
  logsByAccount: Record<string, ActivityLogEntry[]>,
  flash?: { kind: 'ok' | 'err'; text: string },
  options: DashboardOptions = {},
): string {
  const activeView: DashboardView = options.activeView ?? 'rules';
  const activeAccount =
    accounts.find((a) => a.igUserId === options.selectedAccountId) ?? accounts[0] ?? null;

  const oauthConfigured = isOAuthConfigured(env);
  const flashHtml = flash
    ? `<div class="flash ${flash.kind === 'ok' ? 'flash-ok' : 'flash-err'}" role="${flash.kind === 'err' ? 'alert' : 'status'}"${flash.kind === 'ok' ? ' data-auto-dismiss="1"' : ''}><span>${escapeHtml(flash.text)}</span><button class="flash-close" type="button" data-dismiss-flash="1" aria-label="Dismiss notification">${ICON_CLOSE}</button></div>`
    : '';
  const oauthNotice = oauthConfigured
    ? ''
    : `<div class="flash flash-err" role="alert">Instagram OAuth credentials are not configured on this environment yet.</div>`;

  const accountItemsHtml = accounts
    .map((acc) => {
      const isSelected = activeAccount?.igUserId === acc.igUserId;
      const dotColor = acc.webhooksSubscribed ? 'var(--ok)' : 'var(--warn)';
      const dotLabel = acc.webhooksSubscribed ? 'Webhooks active' : 'Webhooks pending';
      return `<a class="side-acct${isSelected ? ' active' : ''}" href="${escapeHtml(viewHref(activeView, acc.igUserId))}">
        ${accountAvatar(acc)}
        <span class="side-acct-meta">
          <span class="side-acct-handle">@${escapeHtml(acc.username)}</span>
          <span class="side-acct-sub"><span class="status-dot" style="background:${dotColor};" aria-hidden="true"></span>${dotLabel}</span>
        </span>
      </a>`;
    })
    .join('');

  const acctId = activeAccount?.igUserId;
  const navItems: Array<{ view: DashboardView; label: string; icon: string }> = [
    { view: 'rules', label: 'Automations', icon: ICON_RULES },
    { view: 'logs', label: 'Deliveries', icon: ICON_LOGS },
    { view: 'settings', label: 'Settings', icon: ICON_SETTINGS },
  ];

  const mainContent = !activeAccount
    ? `<div class="empty-state">
         <span class="emblem-squircle emblem-squircle-sm" aria-hidden="true" style="margin-bottom:18px;">${THRYVE_MARK_SVG}</span>
         <h2>Connect an Instagram account</h2>
         <p>Authorize an Instagram Business or Creator account via official Instagram Login to manage keyword rules and opt-in Private Replies.</p>
         <a class="btn-primary btn-lg" href="/auth/instagram/start">Connect Instagram Account</a>
         <div class="scope-names" style="justify-content:center;margin-top:24px;">
           ${INSTAGRAM_SCOPES.map((s) => `<span>${escapeHtml(s)}</span>`).join('')}
         </div>
       </div>`
    : activeView === 'logs'
      ? renderLogsView(activeAccount, logsByAccount[activeAccount.igUserId] ?? [])
      : activeView === 'settings'
        ? renderSettingsView(activeAccount)
        : renderRulesView(activeAccount);

  return `<!doctype html>
<html lang="en">
${renderHead(env, activeView === 'logs' ? 'Deliveries' : activeView === 'settings' ? 'Settings' : 'Automations')}
<body>
  <div class="app-shell">
    <aside class="sidebar" aria-label="Workspace navigation">
      <a class="side-brand" href="/app">
        ${THRYVE_MARK_SVG}
        <span>ThryveOps <span class="brand-muted">Reply</span></span>
      </a>

      <div class="side-acct-block">
        <span class="side-acct-label">Accounts</span>
        ${accountItemsHtml}
        <a class="side-add-acct" href="/auth/instagram/start">${ICON_PLUS}<span>Connect Instagram</span></a>
      </div>

      <nav class="side-nav" aria-label="Views">
        ${navItems
          .map(
            (n) =>
              `<a class="side-link${activeView === n.view ? ' active' : ''}" href="${escapeHtml(viewHref(n.view, acctId))}">${n.icon}<span>${n.label}</span></a>`,
          )
          .join('')}
      </nav>

      <div class="side-foot">
        <span class="side-email" title="${escapeHtml(user.email)}">${escapeHtml(user.email)}</span>
        <div class="side-legal">
          <a class="link-quiet" href="/privacy">Privacy</a>
          <a class="link-quiet" href="/terms">Terms</a>
          <a class="link-quiet" href="/data-deletion">Deletion</a>
        </div>
        <form method="post" action="/logout" style="margin:0;">
          <button class="side-signout" type="submit">Sign out</button>
        </form>
      </div>
    </aside>

    <div class="mobile-bar">
      <div class="mobile-top">
        <a class="brand" href="/app">${THRYVE_MARK_SVG}<span>ThryveOps <span class="brand-muted">Reply</span></span></a>
        <form class="inline-form" method="post" action="/logout"><button class="btn-ghost btn-sm" type="submit">Sign out</button></form>
      </div>
      <nav class="mobile-tabs" aria-label="Mobile views">
        ${navItems
          .map(
            (n) =>
              `<a class="mobile-tab${activeView === n.view ? ' active' : ''}" href="${escapeHtml(viewHref(n.view, acctId))}">${n.label}</a>`,
          )
          .join('')}
      </nav>
    </div>

    <main class="canvas">
      <div class="canvas-inner${!activeAccount ? ' canvas-inner-empty' : ''}">
        ${flashHtml}
        ${oauthNotice}
        ${mainContent}
      </div>
    </main>
  </div>
  ${WORKSPACE_SCRIPT}
</body>
</html>`;
}

export function renderPrivacyPage(env: Env, user: UserRecord | null = null): string {
  const m = appMeta(env);
  const body = `
    <article class="wrap prose-wrap prose">
      <h1 class="prose-title">Privacy Policy</h1>
      <p class="prose-meta">Effective December 29, 2026 &middot; Operated by ${escapeHtml(m.companyName)}</p>
      <p>${escapeHtml(m.appName)} (${escapeHtml(m.origin)}) lets creators and businesses connect an Instagram Professional account and respond automatically to viewer-initiated keyword comments through Meta&rsquo;s official Instagram API with Instagram Login.</p>

      <h2>Data we process and permissions used</h2>
      <ul>
        <li><strong>Workspace account:</strong> Name, email address, and salted PBKDF2 SHA-256 password hash used only for dashboard sign-in.</li>
        <li><code>instagram_business_basic</code> Reads your connected Instagram username, account type, profile picture URL, and canonical Instagram account ID for display and webhook routing.</li>
        <li><code>instagram_business_manage_comments</code> Receives real-time <code>comments</code> webhook events to match configured keywords and optionally post short confirmation replies.</li>
        <li><code>instagram_business_manage_messages</code> Sends one opt-in Private Reply per matching comment within Meta&rsquo;s 7-day window, checks <code>is_user_follow_business</code> when Follow Gate is enabled, and delivers the requested link within Meta&rsquo;s 24-hour window.</li>
      </ul>

      <h2>Retention and security</h2>
      <ul>
        <li>Long-lived Instagram access tokens are stored server-side in Cloudflare KV strictly to execute automations you configure. Tokens are never displayed in the browser UI or delivery logs.</li>
        <li>Comment deduplication keys expire automatically after 24 hours.</li>
        <li>We retain only the latest 50 sanitized delivery log entries per account (event status, keyword, actor handle, timestamp).</li>
        <li>We do not download, cache, or redistribute incoming DM media binaries, and we never sell or share Instagram data with advertisers or data brokers.</li>
      </ul>

      <h2>Disconnecting and deleting your data</h2>
      <p>Click <strong>Disconnect</strong> in Settings to unsubscribe webhooks and wipe tokens, rules, and logs immediately. You can also revoke access inside Instagram (Settings &rarr; Apps and Websites), trigger Meta&rsquo;s signed callback documented at <a class="link-underline" href="/data-deletion">/data-deletion</a>, or email <a class="link-underline" href="mailto:${escapeHtml(m.supportEmail)}">${escapeHtml(m.supportEmail)}</a>.</p>
    </article>
  `;
  return publicLayout(env, 'Privacy Policy', body, user);
}

export function renderTermsPage(env: Env, user: UserRecord | null = null): string {
  const m = appMeta(env);
  const body = `
    <article class="wrap prose-wrap prose">
      <h1 class="prose-title">Terms of Service</h1>
      <p class="prose-meta">Effective December 29, 2026 &middot; Operated by ${escapeHtml(m.companyName)}</p>
      <p>By using ${escapeHtml(m.appName)} (${escapeHtml(m.origin)}), you agree to these terms and Meta&rsquo;s Platform Terms and Developer Policies.</p>
      <h2>Permitted use</h2>
      <p>Connect only Instagram Professional accounts you own or are authorized to manage, and configure automations solely to fulfill explicit viewer-initiated requests. Unsolicited cold outreach, spam, misleading links, or attempts to circumvent Meta messaging windows are prohibited.</p>
      <h2>Availability</h2>
      <p>The service depends on Meta&rsquo;s Instagram APIs and is provided as-is without warranty of uninterrupted uptime. Accounts violating Meta policies may be suspended.</p>
      <h2>Contact</h2>
      <p>Questions or legal notices: <a class="link-underline" href="mailto:${escapeHtml(m.supportEmail)}">${escapeHtml(m.supportEmail)}</a>.</p>
    </article>
  `;
  return publicLayout(env, 'Terms of Service', body, user);
}

export function renderDataDeletionPage(env: Env, user: UserRecord | null = null): string {
  const m = appMeta(env);
  const body = `
    <article class="wrap prose-wrap prose">
      <h1 class="prose-title">Data Deletion Instructions</h1>
      <p class="prose-meta">${escapeHtml(m.appName)} &middot; ${escapeHtml(m.companyName)}</p>
      <p>You can delete your Instagram connection data immediately using self-service Disconnect or Meta&rsquo;s automated Data Deletion Request Callback.</p>
      <h2>Option 1: Disconnect in Settings</h2>
      <p>Sign in at <a class="link-underline" href="/login">/login</a>, open <strong>Settings</strong>, and select <strong>Disconnect</strong>. Webhooks are unsubscribed and tokens, rules, and delivery logs are deleted immediately.</p>
      <h2>Option 2: Revoke via Instagram Settings</h2>
      <p>Open Instagram &rarr; Settings &rarr; Apps and Websites, remove ${escapeHtml(m.appName)}, and submit a data deletion request. Meta sends a signed <code>POST</code> request to <code>${escapeHtml(m.origin)}/api/meta/data-deletion</code>, which deletes matching records immediately and returns a <code>confirmation_code</code> and status URL.</p>
      <h2>Option 3: Email request</h2>
      <p>Email <a class="link-underline" href="mailto:${escapeHtml(m.supportEmail)}">${escapeHtml(m.supportEmail)}</a> with the subject &ldquo;Data Deletion Request&rdquo; and your Instagram handle. Requests are completed within 7 business days.</p>
    </article>
  `;
  return publicLayout(env, 'Data Deletion', body, user);
}

export function renderDeletionStatusPage(
  env: Env,
  code: string,
  receipt: DeletionReceipt | null,
): string {
  const m = appMeta(env);
  const content = receipt
    ? `<div class="flash flash-ok" role="status">Deletion request <code>${escapeHtml(receipt.code)}</code> is <strong>completed</strong>.</div>
       <p><strong>Requested:</strong> <span class="mono tabular">${escapeHtml(receipt.requestedAt)}</span></p>
       <p><strong>Completed:</strong> <span class="mono tabular">${escapeHtml(receipt.completedAt)}</span></p>
       <p><strong>Connected accounts removed:</strong> <span class="mono tabular">${escapeHtml(receipt.accountsRemoved)}</span></p>
       <p>All associated Instagram tokens, keyword rules, and delivery logs have been deleted from ${escapeHtml(m.appName)}.</p>`
    : `<div class="flash flash-err" role="alert">No deletion receipt found for confirmation code <code>${escapeHtml(code || 'missing')}</code>.</div>
       <p>Receipts are retained for 90 days. For verification, email <a class="link-underline" href="mailto:${escapeHtml(m.supportEmail)}">${escapeHtml(m.supportEmail)}</a>.</p>`;

  const body = `
    <article class="wrap prose-wrap prose">
      <h1 class="prose-title">Deletion Receipt</h1>
      <p class="prose-meta">${escapeHtml(m.appName)} &middot; ${escapeHtml(m.companyName)}</p>
      ${content}
    </article>
  `;
  return publicLayout(env, 'Deletion Status', body, null);
}
