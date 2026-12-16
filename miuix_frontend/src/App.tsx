import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Inbox,
  KeyRound,
  Layers,
  Mail,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PenSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import { tempMailApi } from './lib/api';
import {
  buildForwardDraft,
  buildReplyDraft,
  normalizeSendboxItem,
  parseRawMail,
} from './lib/mail';
import type {
  AppRoute,
  BoundAddress,
  ComposeDraft,
  Lang,
  MailboxSettings,
  MainTab,
  OpenSettings,
  ParsedMail,
  RawMailRow,
  SavedMailbox,
  SendboxItem,
  ThemeMode,
  UserOpenSettings,
  UserSettings,
} from './lib/types';
import { AdminConsoleView } from './components/AdminConsoleView';
import { ComposeView } from './components/ComposeView';
import { MailReader } from './components/MailReader';
import { MiuixCard, MiuixDialog } from './components/MiuixUI';
import { SendboxView } from './components/SendboxView';
import { SettingsView } from './components/SettingsView';
import { TurnstileWidget } from './components/TurnstileWidget';
import { UserCenterView } from './components/UserCenterView';

const STORAGE = {
  API_BASE: 'miuix_mail_api_base',
  SITE_AUTH: 'miuix_mail_site_auth',
  JWT: 'miuix_mail_jwt',
  USER_JWT: 'miuix_mail_user_jwt',
  ADMIN_AUTH: 'miuix_mail_admin_auth',
  MAILBOXES: 'miuix_mail_saved_list',
  INBOX_SCOPE: 'miuix_mail_inbox_scope',
  AUTO_REFRESH: 'miuix_mail_auto_refresh',
  BACKEND_SESSIONS: 'miuix_mail_backend_sessions',
  THEME: 'miuix_mail_theme',
  LANG: 'miuix_mail_lang',
};

const PAGE_SIZE = 50;
const AUTO_REFRESH_SECONDS = 30;

interface BackendSessionSnapshot {
  siteAuth: string;
  jwt: string;
  userJwt: string;
  adminAuth: string;
  savedMailboxes: SavedMailbox[];
  inboxScope: 'single' | 'aggregated';
}

function normalizeApiBaseKey(base: string): string {
  return (base || '').trim().replace(/\/+$/, '');
}

function buildComposeMailboxKey(base: string, address: string): string {
  return `${normalizeApiBaseKey(base)}|${address.trim().toLowerCase()}`;
}

interface ScopedDraftEntry {
  draft: ComposeDraft;
  version: number;
}

function readBackendSessions(): Record<string, BackendSessionSnapshot> {
  try {
    const raw = localStorage.getItem(STORAGE.BACKEND_SESSIONS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, BackendSessionSnapshot>) : {};
  } catch {
    return {};
  }
}

function writeBackendSession(base: string, snapshot: BackendSessionSnapshot): void {
  try {
    const all = readBackendSessions();
    all[normalizeApiBaseKey(base)] = snapshot;
    localStorage.setItem(STORAGE.BACKEND_SESSIONS, JSON.stringify(all));
  } catch {
    /* ignore storage quota errors */
  }
}

const EMPTY_DRAFT: ComposeDraft = {
  fromName: '',
  toName: '',
  toMail: '',
  subject: '',
  content: '',
  isHtml: false,
  inReplyTo: '',
  references: '',
};

function readStorage(key: string, fallback = ''): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function resolveRouteFromPath(): AppRoute {
  return window.location.pathname.startsWith('/admin') ? 'admin' : 'main';
}

function shortDate(dateStr: string): string {
  if (!dateStr) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (m) return `${m[1]}/${Number(m[2])}/${Number(m[3])}`;
  return dateStr.slice(0, 10);
}

export default function App() {
  const defaultApiBase = (import.meta.env.VITE_API_BASE as string | undefined) || '';

  const [route, setRoute] = useState<AppRoute>(() => resolveRouteFromPath());
  const [tab, setTab] = useState<MainTab>('inbox');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [apiBase, setApiBase] = useState(() => readStorage(STORAGE.API_BASE, defaultApiBase));
  const [siteAuth, setSiteAuth] = useState(() => readStorage(STORAGE.SITE_AUTH, ''));
  const [jwt, setJwt] = useState(() => {
    try {
      const urlJwt = new URLSearchParams(window.location.search).get('jwt')?.trim();
      if (urlJwt) {
        localStorage.setItem(STORAGE.JWT, urlJwt);
        localStorage.setItem(STORAGE.INBOX_SCOPE, 'single');
        const url = new URL(window.location.href);
        url.searchParams.delete('jwt');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        return urlJwt;
      }
    } catch {
      // ignore URL parse issues
    }
    return readStorage(STORAGE.JWT, '');
  });
  const [userJwt, setUserJwt] = useState(() => readStorage(STORAGE.USER_JWT, ''));
  const [adminAuth, setAdminAuth] = useState(() => readStorage(STORAGE.ADMIN_AUTH, ''));
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    () => (readStorage(STORAGE.THEME, 'system') as ThemeMode) || 'system',
  );
  const [lang, setLang] = useState<Lang>(() => (readStorage(STORAGE.LANG, 'zh') as Lang) || 'zh');

  const [savedMailboxes, setSavedMailboxes] = useState<SavedMailbox[]>(() => {
    try {
      return JSON.parse(readStorage(STORAGE.MAILBOXES, '[]')) as SavedMailbox[];
    } catch {
      return [];
    }
  });

  const [openSettings, setOpenSettings] = useState<OpenSettings | null>(null);
  const [userOpenSettings, setUserOpenSettings] = useState<UserOpenSettings | null>(null);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [boundAddresses, setBoundAddresses] = useState<BoundAddress[]>([]);
  const [mailboxSettings, setMailboxSettings] = useState<MailboxSettings | null>(null);

  const [mails, setMails] = useState<ParsedMail[]>([]);
  const [mailTotalCount, setMailTotalCount] = useState(0);
  const [mailsExhausted, setMailsExhausted] = useState(false);
  const [selectedMailId, setSelectedMailId] = useState<number | string | null>(null);
  const [loadingMails, setLoadingMails] = useState(false);
  const [loadingMoreMails, setLoadingMoreMails] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mailFilter, setMailFilter] = useState<'all' | 'unread'>('all');
  const [inboxScope, setInboxScope] = useState<'single' | 'aggregated'>(() =>
    readStorage(STORAGE.INBOX_SCOPE, 'single') === 'aggregated' ? 'aggregated' : 'single',
  );
  const [autoRefresh, setAutoRefresh] = useState<boolean>(
    () => readStorage(STORAGE.AUTO_REFRESH, 'true') !== 'false',
  );
  const [refreshCountdown, setRefreshCountdown] = useState(AUTO_REFRESH_SECONDS);

  const [sendbox, setSendbox] = useState<SendboxItem[]>([]);
  const [sendboxTotalCount, setSendboxTotalCount] = useState(0);
  const [sendboxExhausted, setSendboxExhausted] = useState(false);
  const [selectedSendboxId, setSelectedSendboxId] = useState<number | string | null>(null);
  const [loadingSendbox, setLoadingSendbox] = useState(false);
  const [loadingMoreSendbox, setLoadingMoreSendbox] = useState(false);
  const [sendboxSearch, setSendboxSearch] = useState('');

  const [draftsByMailbox, setDraftsByMailbox] = useState<Record<string, ScopedDraftEntry>>({});
  const draftsByMailboxRef = useRef<Record<string, ScopedDraftEntry>>({});
  const composeOpRef = useRef(0);
  const [sendingMailboxes, setSendingMailboxes] = useState<string[]>([]);
  const sendingMailboxesRef = useRef<Set<string>>(new Set());
  const sendingComposeOpRef = useRef<Map<string, number>>(new Map());

  const setScopedDraft = useCallback((mailboxKey: string, next: ComposeDraft, bumpComposeOp: boolean) => {
    if (!mailboxKey) return;
    if (bumpComposeOp) composeOpRef.current += 1;
    const prevVersion = draftsByMailboxRef.current[mailboxKey]?.version || 0;
    const nextEntry: ScopedDraftEntry = { draft: next, version: prevVersion + 1 };
    const nextMap = { ...draftsByMailboxRef.current, [mailboxKey]: nextEntry };
    draftsByMailboxRef.current = nextMap;
    setDraftsByMailbox(nextMap);
  }, []);

  const clearSentDraftIfUnchanged = useCallback((mailboxKey: string, submittedVersion: number): boolean => {
    if (!mailboxKey) return false;
    const currentVersion = draftsByMailboxRef.current[mailboxKey]?.version || 0;
    if (currentVersion !== submittedVersion) return false;
    // Do not bump composeOpRef so a newer in-flight compose/reply/forward intent is preserved
    const nextEntry: ScopedDraftEntry = { draft: EMPTY_DRAFT, version: currentVersion + 1 };
    const nextMap = { ...draftsByMailboxRef.current, [mailboxKey]: nextEntry };
    draftsByMailboxRef.current = nextMap;
    setDraftsByMailbox(nextMap);
    return true;
  }, []);

  const handleComposeSendStart = useCallback((_submittedVersion: number, mailboxKey: string): boolean => {
    if (sendingMailboxesRef.current.has(mailboxKey)) return false;
    sendingMailboxesRef.current.add(mailboxKey);
    sendingComposeOpRef.current.set(mailboxKey, composeOpRef.current);
    setSendingMailboxes(Array.from(sendingMailboxesRef.current));
    return true;
  }, []);

  const handleComposeSendEnd = useCallback((_submittedVersion: number, mailboxKey: string) => {
    sendingMailboxesRef.current.delete(mailboxKey);
    sendingComposeOpRef.current.delete(mailboxKey);
    setSendingMailboxes(Array.from(sendingMailboxesRef.current));
  }, []);

  // Popover & Modals
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newPrefix, setNewPrefix] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [creating, setCreating] = useState(false);
  const [createdInfo, setCreatedInfo] = useState<{ address: string; password?: string } | null>(null);
  const [createCfToken, setCreateCfToken] = useState('');
  const [createCfResetKey, setCreateCfResetKey] = useState(0);

  const [loginOpen, setLoginOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<'password' | 'jwt'>('password');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginJwt, setLoginJwt] = useState('');
  const [loginCfToken, setLoginCfToken] = useState('');
  const [loginCfResetKey, setLoginCfResetKey] = useState(0);

  // Refs for request generation guards, operation busy ownership, connection epoch, list version & contiguous pagination offsets
  const userAccessTokenRef = useRef<string>('');
  const connectionGenRef = useRef(0);
  const mailboxSelectOpRef = useRef(0);
  const openSettingsGenRef = useRef(0);
  const userReqGenRef = useRef(0);
  const mailboxReqGenRef = useRef(0);
  const sendboxReqGenRef = useRef(0);
  const mailboxLoadOpRef = useRef(0);
  const mailboxMoreOpRef = useRef(0);
  const sendboxLoadOpRef = useRef(0);
  const sendboxMoreOpRef = useRef(0);
  const mailListVersionRef = useRef(0);
  const mailsExhaustedRef = useRef(false);
  const mailboxSilentRefreshPromiseRef = useRef<Promise<void> | null>(null);
  const mailboxRefreshInFlightRef = useRef<Promise<void> | null>(null);
  const tailMailIdRef = useRef<number | null>(null);
  const selectedMailSnapshotRef = useRef<ParsedMail | null>(null);
  const mailsRef = useRef<ParsedMail[]>([]);
  mailsRef.current = mails;
  const mailOffsetRef = useRef(0);
  const sendboxOffsetRef = useRef(0);
  const rotatedJwtRef = useRef<string | null>(null);

  const [copiedFlag, setCopiedFlag] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg: string) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  // Browser back/forward sync
  useEffect(() => {
    const onPop = () => setRoute(resolveRouteFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateRoute = useCallback((next: AppRoute) => {
    const targetPath = next === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(next);
    setMobileMenuOpen(false);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Theme application
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolved = themeMode === 'system' ? (mq.matches ? 'dark' : 'light') : themeMode;
      document.documentElement.setAttribute('data-theme', resolved);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [themeMode]);

  // Keep access_token in a ref so rotating tokens with fresh `iat` never trigger reload loops
  userAccessTokenRef.current = userSettings?.access_token || '';

  const apiCfg = useMemo(
    () => ({
      apiBase,
      jwt,
      siteAuth,
      userJwt,
      userAccessToken: userSettings?.access_token || '',
      adminAuth,
      lang,
    }),
    [apiBase, jwt, siteAuth, userJwt, userSettings?.access_token, adminAuth, lang],
  );

  // Stable config factory for async loaders (excludes rotating userAccessToken from effect deps)
  const getLoaderCfg = useCallback(
    (overrides?: Partial<typeof apiCfg>) => ({
      apiBase,
      jwt,
      siteAuth,
      userJwt,
      userAccessToken: userAccessTokenRef.current,
      adminAuth,
      lang,
      ...overrides,
    }),
    [apiBase, jwt, siteAuth, userJwt, adminAuth, lang],
  );

  const isAggregatedMode = Boolean(userSettings?.user_email && inboxScope === 'aggregated');
  const hasInboxContext = isAggregatedMode || Boolean(mailboxSettings?.address);
  const mailboxScopeKey = `${normalizeApiBaseKey(apiBase)}|${isAggregatedMode ? 'aggregated' : 'single'}|${isAggregatedMode ? userJwt : jwt}`;
  const mailboxScopeKeyRef = useRef(mailboxScopeKey);

  // Unified live snapshot so loaders always read scope, credentials, and mode from the same mailbox context
  const loaderContextRef = useRef({
    scopeKey: mailboxScopeKey,
    isAggregatedMode,
    jwt,
    userJwt,
    apiBase,
    siteAuth,
    adminAuth,
    lang,
    address: mailboxSettings?.address || '',
  });
  loaderContextRef.current = {
    scopeKey: mailboxScopeKey,
    isAggregatedMode,
    jwt,
    userJwt,
    apiBase,
    siteAuth,
    adminAuth,
    lang,
    address: mailboxSettings?.address || '',
  };

  const buildLoaderCfgFromContext = (ctx: typeof loaderContextRef.current) => ({
    apiBase: ctx.apiBase,
    jwt: ctx.jwt,
    siteAuth: ctx.siteAuth,
    userJwt: ctx.userJwt,
    userAccessToken: userAccessTokenRef.current,
    adminAuth: ctx.adminAuth,
    lang: ctx.lang,
  });

  // Synchronously invalidate in-flight mailbox/sendbox requests whenever scope changes
  if (mailboxScopeKeyRef.current !== mailboxScopeKey) {
    const isSameMailboxTokenRotation =
      !isAggregatedMode &&
      rotatedJwtRef.current !== null &&
      rotatedJwtRef.current === jwt &&
      mailboxScopeKeyRef.current.startsWith(`${normalizeApiBaseKey(apiBase)}|single|`);
    mailboxScopeKeyRef.current = mailboxScopeKey;
    if (isSameMailboxTokenRotation) {
      rotatedJwtRef.current = null;
    } else {
      mailboxReqGenRef.current += 1;
      sendboxReqGenRef.current += 1;
      mailboxLoadOpRef.current += 1;
      mailboxMoreOpRef.current += 1;
      sendboxLoadOpRef.current += 1;
      sendboxMoreOpRef.current += 1;
      mailListVersionRef.current += 1;
      mailsExhaustedRef.current = false;
      mailboxSilentRefreshPromiseRef.current = null;
      mailboxRefreshInFlightRef.current = null;
      tailMailIdRef.current = null;
      selectedMailSnapshotRef.current = null;
      mailOffsetRef.current = 0;
      sendboxOffsetRef.current = 0;
    }
  }

  const invalidateInFlightMailQueries = useCallback(() => {
    mailboxReqGenRef.current += 1;
    mailboxLoadOpRef.current += 1;
    mailboxMoreOpRef.current += 1;
    mailListVersionRef.current += 1;
    mailboxSilentRefreshPromiseRef.current = null;
    mailboxRefreshInFlightRef.current = null;
    setLoadingMails(false);
    setLoadingMoreMails(false);
  }, []);

  const invalidateInFlightSendboxQueries = useCallback(() => {
    sendboxReqGenRef.current += 1;
    sendboxLoadOpRef.current += 1;
    sendboxMoreOpRef.current += 1;
    setLoadingSendbox(false);
    setLoadingMoreSendbox(false);
  }, []);

  const invalidateMailboxScope = useCallback((clearMailboxSettings = false) => {
    composeOpRef.current += 1;
    mailboxReqGenRef.current += 1;
    sendboxReqGenRef.current += 1;
    mailboxLoadOpRef.current += 1;
    mailboxMoreOpRef.current += 1;
    sendboxLoadOpRef.current += 1;
    sendboxMoreOpRef.current += 1;
    mailListVersionRef.current += 1;
    mailsExhaustedRef.current = false;
    mailboxSilentRefreshPromiseRef.current = null;
    mailboxRefreshInFlightRef.current = null;
    tailMailIdRef.current = null;
    selectedMailSnapshotRef.current = null;
    mailOffsetRef.current = 0;
    sendboxOffsetRef.current = 0;
    setMails([]);
    setMailTotalCount(0);
    setMailsExhausted(false);
    setSelectedMailId(null);
    setLoadingMails(false);
    setLoadingMoreMails(false);
    setSendbox([]);
    setSendboxTotalCount(0);
    setSendboxExhausted(false);
    setSelectedSendboxId(null);
    setLoadingSendbox(false);
    setLoadingMoreSendbox(false);
    if (clearMailboxSettings) {
      setMailboxSettings(null);
    }
  }, []);

  const persistMailbox = useCallback((entry: SavedMailbox) => {
    setSavedMailboxes((prev) => {
      const filtered = prev.filter((item) => item.address !== entry.address);
      const next = [entry, ...filtered].slice(0, 20);
      localStorage.setItem(STORAGE.MAILBOXES, JSON.stringify(next));
      return next;
    });
  }, []);

  // Load Open Settings + User Open Settings (depends only on backend/auth/lang, never access_token)
  const loadOpenSettings = useCallback(async () => {
    const gen = ++openSettingsGenRef.current;
    const cfg = {
      apiBase,
      jwt: '',
      siteAuth,
      userJwt: '',
      userAccessToken: '',
      adminAuth: '',
      lang,
    };
    try {
      const data = await tempMailApi.getOpenSettings(cfg);
      if (gen !== openSettingsGenRef.current) return;
      setOpenSettings(data);
      const domains = data.defaultDomains?.length ? data.defaultDomains : data.domains;
      if (domains?.length) {
        setNewDomain((prev) => (prev && domains.includes(prev) ? prev : domains[0]));
      }
      document.title = (import.meta.env.VITE_APP_TITLE as string | undefined) || data.title || 'Miuix Mail';
      if (!data.disableUserSystem) {
        tempMailApi
          .getUserOpenSettings(cfg)
          .then((uOpen) => {
            if (gen === openSettingsGenRef.current) setUserOpenSettings(uOpen);
          })
          .catch(() => {});
      } else {
        setUserOpenSettings(null);
      }
    } catch (e: unknown) {
      if (gen !== openSettingsGenRef.current) return;
      showToast(e instanceof Error ? e.message : 'Failed to load server settings');
    }
  }, [apiBase, siteAuth, lang, showToast]);

  // Load User Settings & Bound Addresses (reads live session context so stale callbacks never load a logged-out account)
  const loadUser = useCallback(async () => {
    const gen = ++userReqGenRef.current;
    const ctx = loaderContextRef.current;
    const activeUserJwt = ctx.userJwt;
    if (!activeUserJwt) {
      userAccessTokenRef.current = '';
      setUserSettings(null);
      setBoundAddresses([]);
      return;
    }
    const baseCfg = {
      apiBase: ctx.apiBase,
      jwt: '',
      siteAuth: ctx.siteAuth,
      userJwt: activeUserJwt,
      userAccessToken: userAccessTokenRef.current,
      adminAuth: '',
      lang: ctx.lang,
    };
    try {
      const u = await tempMailApi.getUserSettings(baseCfg);
      if (gen !== userReqGenRef.current || activeUserJwt !== loaderContextRef.current.userJwt) return;
      const nextToken = u.new_user_token || activeUserJwt;
      const nextAccess = u.access_token || userAccessTokenRef.current;
      userAccessTokenRef.current = nextAccess;
      setUserSettings(u);
      if (u.new_user_token && u.new_user_token !== activeUserJwt) {
        setUserJwt(u.new_user_token);
        localStorage.setItem(STORAGE.USER_JWT, u.new_user_token);
      }
      const bound = await tempMailApi.listBoundAddresses(
        { ...baseCfg, userJwt: nextToken, userAccessToken: nextAccess },
        100,
        0,
      );
      if (gen !== userReqGenRef.current) return;
      setBoundAddresses(bound.results || []);
    } catch {
      if (gen !== userReqGenRef.current) return;
      userAccessTokenRef.current = '';
      setUserSettings(null);
      setBoundAddresses([]);
    }
  }, [apiBase, siteAuth, userJwt, lang]);

  // Shared ID-cursor-anchored pagination helper (adaptive exponential/binary probing prevents skipped mails & retry loops)
  const fetchMailsPageBelowCursor = async (
    fetchPage: (offset: number) => Promise<{ results: RawMailRow[]; count: number }>,
    anchorId: number | null,
    estimatedOffset: number,
    isCurrent: () => boolean,
  ): Promise<{ rows: RawMailRow[]; count: number; nextOffset: number; exhausted: boolean; driftExceeded?: boolean } | null> => {
    if (anchorId === null || !Number.isFinite(anchorId)) {
      const res = await fetchPage(estimatedOffset);
      if (!isCurrent()) return null;
      const rows = res.results || [];
      return {
        rows,
        count: res.count,
        nextOffset: estimatedOffset + rows.length,
        exhausted: rows.length < PAGE_SIZE,
      };
    }

    // Start with a 1-row overlap so normal pagination anchors immediately on `anchorId`
    let probeOffset = Math.max(0, estimatedOffset - 1);
    let lowBound = 0; // Offset known to be at or above `anchorId` (id >= anchorId)
    let highBound: number | null = null; // Offset known to be strictly below `anchorId` (id < anchorId or empty)
    let forwardStep = PAGE_SIZE - 1;
    let backwardStep = Math.max(1, Math.floor(PAGE_SIZE / 2));
    const MAX_PROBES = 12;

    for (let attempt = 0; attempt < MAX_PROBES; attempt += 1) {
      const res = await fetchPage(probeOffset);
      if (!isCurrent()) return null;
      const rows = res.results || [];
      if (rows.length === 0) {
        if (probeOffset === 0) {
          return { rows: [], count: res.count, nextOffset: 0, exhausted: true };
        }
        highBound = highBound === null ? probeOffset : Math.min(highBound, probeOffset);
        if (lowBound > 0 && lowBound < highBound) {
          const mid = Math.floor((lowBound + highBound) / 2);
          probeOffset = mid === probeOffset ? Math.max(0, probeOffset - 1) : mid;
        } else {
          probeOffset = Math.max(0, probeOffset - backwardStep);
          backwardStep = Math.min(backwardStep * 2, PAGE_SIZE * 32);
        }
        continue;
      }

      const firstId = Number(rows[0].id);
      const lastId = Number(rows[rows.length - 1].id);

      // Concurrent deletions shifted rows upward past `probeOffset`: step backward until anchored at >= anchorId or offset 0
      if (Number.isFinite(firstId) && firstId < anchorId && probeOffset > 0) {
        highBound = highBound === null ? probeOffset : Math.min(highBound, probeOffset);
        if (lowBound > 0 && lowBound < highBound) {
          const mid = Math.floor((lowBound + highBound) / 2);
          probeOffset = mid === probeOffset ? Math.max(0, probeOffset - 1) : mid;
        } else {
          probeOffset = Math.max(0, probeOffset - backwardStep);
          backwardStep = Math.min(backwardStep * 2, PAGE_SIZE * 32);
        }
        continue;
      }

      // Concurrent arrivals pushed `anchorId` deeper than this page: advance forward (exponentially, then bisect once bracketed)
      if (Number.isFinite(lastId) && lastId >= anchorId && rows.length === PAGE_SIZE) {
        lowBound = Math.max(lowBound, probeOffset + rows.length - 1);
        if (highBound !== null && lowBound < highBound) {
          const mid = Math.floor((lowBound + highBound) / 2);
          probeOffset = mid === probeOffset ? probeOffset + 1 : mid;
        } else {
          probeOffset += forwardStep;
          forwardStep = Math.min(forwardStep * 2, PAGE_SIZE * 32);
        }
        continue;
      }

      const olderRows = rows.filter((r) => {
        const numericId = Number(r.id);
        return !Number.isFinite(numericId) || numericId < anchorId;
      });
      return {
        rows: olderRows,
        count: res.count,
        nextOffset: probeOffset + rows.length,
        exhausted: rows.length < PAGE_SIZE,
      };
    }

    // Reached probe cap without anchoring: advance offset to farthest probed position & signal caller to prompt resync
    return { rows: [], count: 0, nextOffset: probeOffset, exhausted: false, driftExceeded: true };
  };

  // Load Active Mailbox & Mails (single atomic page-0 fetch; preserves loaded tail on silent refresh with ID-cursor boundary)
  const loadMailbox = useCallback(
    async (opts?: { silent?: boolean }) => {
      const silent = Boolean(opts?.silent);
      // Do not abort an already-running refresh when a periodic silent refresh fires for the same scope
      if (silent && mailboxRefreshInFlightRef.current) {
        return mailboxRefreshInFlightRef.current;
      }

      const ctx = loaderContextRef.current;
      const reqScope = ctx.scopeKey;
      const cfg = buildLoaderCfgFromContext(ctx);
      const reqGen = ++mailboxReqGenRef.current;
      // Invalidate any already in-flight pagination started before this refresh/load
      mailboxMoreOpRef.current += 1;
      setLoadingMoreMails(false);
      const loadOp = ++mailboxLoadOpRef.current;

      const isCurrent = () => reqGen === mailboxReqGenRef.current && reqScope === mailboxScopeKeyRef.current;

      const commitFirstPageSnapshot = (parsedList: ParsedMail[], rawLen: number, rawCount?: number) => {
        const prev = mailsRef.current;
        const pageExhausted = rawLen < PAGE_SIZE;
        let nextMails = parsedList;
        let nextExhausted = pageExhausted;
        let nextOffset = rawLen;

        // During silent refresh, preserve older already-loaded mails strictly below page-0's boundary when contiguous
        if (silent && !pageExhausted && prev.length > parsedList.length && parsedList.length > 0) {
          const freshIds = new Set(parsedList.map((m) => String(m.id)));
          const prevIds = new Set(prev.map((m) => String(m.id)));
          const hasOverlap = parsedList.some((m) => prevIds.has(String(m.id)));
          const freshLastId = Number(parsedList[parsedList.length - 1].id);
          if (hasOverlap && Number.isFinite(freshLastId)) {
            const preservedTail = prev.filter((m) => {
              if (freshIds.has(String(m.id))) return false;
              const numId = Number(m.id);
              return Number.isFinite(numId) && numId < freshLastId;
            });
            if (preservedTail.length > 0) {
              nextMails = [...parsedList, ...preservedTail];
              nextOffset = nextMails.length;
              const reportedTotal = typeof rawCount === 'number' && rawCount > 0 ? rawCount : 0;
              nextExhausted = mailsExhaustedRef.current && (reportedTotal === 0 || nextMails.length >= reportedTotal);
            }
          }
        }

        const total = typeof rawCount === 'number' && rawCount > 0 ? rawCount : nextMails.length;
        const lastNumericId = nextMails.length > 0 ? Number(nextMails[nextMails.length - 1].id) : NaN;
        tailMailIdRef.current = Number.isFinite(lastNumericId) ? lastNumericId : null;
        mailOffsetRef.current = nextOffset;
        mailListVersionRef.current += 1;
        mailsExhaustedRef.current = nextExhausted;
        setMailTotalCount(total);
        setMailsExhausted(nextExhausted);
        setMails(nextMails);
        setRefreshCountdown(AUTO_REFRESH_SECONDS);
      };

      const run = (async () => {
        if (ctx.isAggregatedMode) {
          setLoadingMails(!silent);
          try {
            const mailsRes = await tempMailApi.listUserMails(cfg, PAGE_SIZE, 0);
            if (!isCurrent()) return;
            const firstRaw = mailsRes.results || [];
            const parsedList = await Promise.all(firstRaw.map(parseRawMail));
            if (!isCurrent()) return;
            commitFirstPageSnapshot(parsedList, firstRaw.length, mailsRes.count);
          } catch (e: unknown) {
            if (!isCurrent()) return;
            if (!silent) showToast(e instanceof Error ? e.message : 'Failed to load aggregated inbox');
          } finally {
            if (loadOp === mailboxLoadOpRef.current) setLoadingMails(false);
          }
          return;
        }

        if (!ctx.jwt) {
          tailMailIdRef.current = null;
          mailOffsetRef.current = 0;
          mailListVersionRef.current += 1;
          mailsExhaustedRef.current = true;
          setMailboxSettings(null);
          setMails([]);
          setMailTotalCount(0);
          setMailsExhausted(true);
          setLoadingMails(false);
          return;
        }

        setLoadingMails(!silent);
        try {
          const [settingsRes, mailsRes] = await Promise.all([
            tempMailApi.getMailboxSettings(cfg),
            tempMailApi.listMails(cfg, PAGE_SIZE, 0),
          ]);
          if (!isCurrent()) return;
          const firstRaw = mailsRes.results || [];
          const parsedList = await Promise.all(firstRaw.map(parseRawMail));
          if (!isCurrent()) return;
          setMailboxSettings(settingsRes);
          if (settingsRes.new_address_token && settingsRes.new_address_token !== ctx.jwt) {
            rotatedJwtRef.current = settingsRes.new_address_token;
            setJwt(settingsRes.new_address_token);
            localStorage.setItem(STORAGE.JWT, settingsRes.new_address_token);
          }
          commitFirstPageSnapshot(parsedList, firstRaw.length, mailsRes.count);
        } catch (e: unknown) {
          if (!isCurrent()) return;
          if (!silent) showToast(e instanceof Error ? e.message : 'Failed to load mailbox');
        } finally {
          if (loadOp === mailboxLoadOpRef.current) setLoadingMails(false);
        }
      })();

      mailboxRefreshInFlightRef.current = run;
      if (silent) {
        mailboxSilentRefreshPromiseRef.current = run;
      } else {
        mailboxSilentRefreshPromiseRef.current = null;
      }
      try {
        await run;
      } finally {
        if (mailboxRefreshInFlightRef.current === run) {
          mailboxRefreshInFlightRef.current = null;
        }
        if (mailboxSilentRefreshPromiseRef.current === run) {
          mailboxSilentRefreshPromiseRef.current = null;
        }
      }
    },
    [apiBase, siteAuth, userJwt, adminAuth, lang, jwt, isAggregatedMode, showToast],
  );

  const loadMoreMails = useCallback(async () => {
    if (loadingMoreMails || loadingMails) return;
    const initialScope = loaderContextRef.current.scopeKey;
    const moreOp = ++mailboxMoreOpRef.current;
    setLoadingMoreMails(true);
    try {
      // Wait for any in-flight silent refresh to commit before reading ID cursor and list version
      if (mailboxSilentRefreshPromiseRef.current) {
        await mailboxSilentRefreshPromiseRef.current;
      }
      if (moreOp !== mailboxMoreOpRef.current || initialScope !== mailboxScopeKeyRef.current || mailsExhaustedRef.current) {
        return;
      }
      const ctx = loaderContextRef.current;
      const reqScope = ctx.scopeKey;
      const cfg = buildLoaderCfgFromContext(ctx);
      const reqGen = mailboxReqGenRef.current;
      const baseListVersion = mailListVersionRef.current;
      const offset = mailOffsetRef.current;
      const anchorId = tailMailIdRef.current;

      const isCurrent = () =>
        moreOp === mailboxMoreOpRef.current &&
        reqGen === mailboxReqGenRef.current &&
        reqScope === mailboxScopeKeyRef.current &&
        baseListVersion === mailListVersionRef.current;

      const fetchPage = (pageOffset: number) =>
        ctx.isAggregatedMode
          ? tempMailApi.listUserMails(cfg, PAGE_SIZE, pageOffset)
          : tempMailApi.listMails(cfg, PAGE_SIZE, pageOffset);

      const page = await fetchMailsPageBelowCursor(fetchPage, anchorId, offset, isCurrent);
      if (!page || !isCurrent()) return;
      if (page.driftExceeded) {
        mailOffsetRef.current = page.nextOffset;
        showToast(
          lang === 'zh'
            ? '邮件列表变化较大，请点击刷新按钮重新加载分页'
            : 'Inbox changed significantly; please refresh to reload pagination',
        );
        return;
      }
      const parsedMore = await Promise.all(page.rows.map(parseRawMail));
      if (!isCurrent()) return;
      // Backend returns count: 0 when offset > 0 to avoid extra COUNT(*) queries; never overwrite total with 0
      if (typeof page.count === 'number' && page.count > 0) {
        setMailTotalCount(page.count);
      }
      mailOffsetRef.current = page.nextOffset;
      if (parsedMore.length > 0) {
        const nextTail = Number(parsedMore[parsedMore.length - 1].id);
        if (Number.isFinite(nextTail)) {
          tailMailIdRef.current = nextTail;
        }
      }
      if (page.exhausted) {
        mailsExhaustedRef.current = true;
        setMailsExhausted(true);
      }
      setMails((prev) => {
        const seen = new Set(prev.map((m) => String(m.id)));
        const appended = parsedMore.filter((m) => !seen.has(String(m.id)));
        return [...prev, ...appended];
      });
    } catch (e: unknown) {
      if (moreOp === mailboxMoreOpRef.current && initialScope === mailboxScopeKeyRef.current) {
        showToast(e instanceof Error ? e.message : 'Failed to load more mails');
      }
    } finally {
      if (moreOp === mailboxMoreOpRef.current) setLoadingMoreMails(false);
    }
  }, [lang, loadingMails, loadingMoreMails, showToast]);

  const loadSendbox = useCallback(async () => {
    const ctx = loaderContextRef.current;
    const reqScope = ctx.scopeKey;
    const cfg = buildLoaderCfgFromContext(ctx);
    const reqGen = ++sendboxReqGenRef.current;
    // Release any in-flight sendbox pagination busy state superseded by this load
    sendboxMoreOpRef.current += 1;
    setLoadingMoreSendbox(false);
    const loadOp = ++sendboxLoadOpRef.current;
    if (ctx.isAggregatedMode) {
      setLoadingSendbox(true);
      try {
        const res = await tempMailApi.listUserSendbox(cfg, PAGE_SIZE, 0);
        if (reqGen !== sendboxReqGenRef.current || reqScope !== mailboxScopeKeyRef.current) return;
        const list = (res.results || []).map(normalizeSendboxItem);
        sendboxOffsetRef.current = list.length;
        setSendbox(list);
        setSendboxTotalCount(typeof res.count === 'number' && res.count > 0 ? res.count : list.length);
        setSendboxExhausted(list.length < PAGE_SIZE);
      } catch (e: unknown) {
        if (reqGen !== sendboxReqGenRef.current || reqScope !== mailboxScopeKeyRef.current) return;
        showToast(e instanceof Error ? e.message : 'Failed to load sendbox');
      } finally {
        if (loadOp === sendboxLoadOpRef.current) setLoadingSendbox(false);
      }
      return;
    }

    if (!ctx.jwt) {
      setSendbox([]);
      setSendboxTotalCount(0);
      setSendboxExhausted(true);
      setLoadingSendbox(false);
      sendboxOffsetRef.current = 0;
      return;
    }
    setLoadingSendbox(true);
    try {
      const res = await tempMailApi.listSendbox(cfg, PAGE_SIZE, 0);
      if (reqGen !== sendboxReqGenRef.current || reqScope !== mailboxScopeKeyRef.current) return;
      const list = (res.results || []).map(normalizeSendboxItem);
      sendboxOffsetRef.current = list.length;
      setSendbox(list);
      setSendboxTotalCount(typeof res.count === 'number' && res.count > 0 ? res.count : list.length);
      setSendboxExhausted(list.length < PAGE_SIZE);
    } catch (e: unknown) {
      if (reqGen !== sendboxReqGenRef.current || reqScope !== mailboxScopeKeyRef.current) return;
      showToast(e instanceof Error ? e.message : 'Failed to load sendbox');
    } finally {
      if (loadOp === sendboxLoadOpRef.current) setLoadingSendbox(false);
    }
  }, [apiBase, siteAuth, userJwt, adminAuth, lang, jwt, isAggregatedMode, showToast]);

  const loadMoreSendbox = useCallback(async () => {
    if (loadingMoreSendbox || loadingSendbox) return;
    const ctx = loaderContextRef.current;
    const reqScope = ctx.scopeKey;
    const cfg = buildLoaderCfgFromContext(ctx);
    const reqGen = sendboxReqGenRef.current;
    const moreOp = ++sendboxMoreOpRef.current;
    const offset = sendboxOffsetRef.current;
    setLoadingMoreSendbox(true);
    try {
      const res = ctx.isAggregatedMode
        ? await tempMailApi.listUserSendbox(cfg, PAGE_SIZE, offset)
        : await tempMailApi.listSendbox(cfg, PAGE_SIZE, offset);
      if (reqGen !== sendboxReqGenRef.current || reqScope !== mailboxScopeKeyRef.current) return;
      const more = (res.results || []).map(normalizeSendboxItem);
      if (typeof res.count === 'number' && res.count > 0) {
        setSendboxTotalCount(res.count);
      }
      sendboxOffsetRef.current = offset + more.length;
      if (more.length < PAGE_SIZE) {
        setSendboxExhausted(true);
      }
      setSendbox((prev) => {
        const seen = new Set(prev.map((x) => String(x.id)));
        const appended = more.filter((x) => !seen.has(String(x.id)));
        return [...prev, ...appended];
      });
    } catch (e: unknown) {
      if (reqGen !== sendboxReqGenRef.current || reqScope !== mailboxScopeKeyRef.current) return;
      showToast(e instanceof Error ? e.message : 'Failed to load more sent items');
    } finally {
      if (moreOp === sendboxMoreOpRef.current) setLoadingMoreSendbox(false);
    }
  }, [loadingMoreSendbox, loadingSendbox, showToast]);

  useEffect(() => {
    loadOpenSettings();
  }, [loadOpenSettings]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    loadMailbox();
  }, [loadMailbox]);

  useEffect(() => {
    if (tab === 'sendbox') loadSendbox();
  }, [tab, loadSendbox]);

  // 30s Auto-refresh countdown (pauses while a refresh is running so timers never abort in-flight loads)
  useEffect(() => {
    if (route !== 'main' || tab !== 'inbox' || (!jwt && !isAggregatedMode) || !autoRefresh) {
      setRefreshCountdown(AUTO_REFRESH_SECONDS);
      return;
    }
    let cancelled = false;
    let remaining = AUTO_REFRESH_SECONDS;
    setRefreshCountdown(remaining);

    const id = setInterval(() => {
      if (cancelled || mailboxRefreshInFlightRef.current) return;
      remaining -= 1;
      if (remaining <= 0) {
        setRefreshCountdown(0);
        void loadMailbox({ silent: true }).finally(() => {
          if (!cancelled) {
            remaining = AUTO_REFRESH_SECONDS;
            setRefreshCountdown(AUTO_REFRESH_SECONDS);
          }
        });
      } else {
        setRefreshCountdown(remaining);
      }
    }, 1000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [route, tab, jwt, isAggregatedMode, autoRefresh, loadMailbox]);

  const filteredSendbox = useMemo(() => {
    const q = sendboxSearch.trim().toLowerCase();
    if (!q) return sendbox;
    return sendbox.filter((item) => {
      const p = item.parsed;
      return (
        (p?.subject || '').toLowerCase().includes(q) ||
        (p?.to_mail || '').toLowerCase().includes(q) ||
        (p?.to_name || '').toLowerCase().includes(q) ||
        (p?.content || '').toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q)
      );
    });
  }, [sendbox, sendboxSearch]);

  const selectedSendboxItem = useMemo(
    () => sendbox.find((item) => item.id === selectedSendboxId) || null,
    [sendbox, selectedSendboxId],
  );

  const filteredMails = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mails.filter((m) => {
      if (mailFilter === 'unread' && !m.isUnread) return false;
      if (!q) return true;
      return (
        m.subject.toLowerCase().includes(q) ||
        m.source.toLowerCase().includes(q) ||
        m.address.toLowerCase().includes(q) ||
        m.text.toLowerCase().includes(q)
      );
    });
  }, [mails, searchQuery, mailFilter]);

  const selectedMail = useMemo(() => {
    const found = mails.find((m) => m.id === selectedMailId);
    if (found) {
      selectedMailSnapshotRef.current = found;
      return found;
    }
    if (selectedMailId !== null && selectedMailSnapshotRef.current?.id === selectedMailId) {
      return selectedMailSnapshotRef.current;
    }
    return null;
  }, [mails, selectedMailId]);

  const unreadCount = useMemo(() => mails.filter((m) => m.isUnread).length, [mails]);

  const localOnlyMailboxes = useMemo(() => {
    const boundSet = new Set(boundAddresses.map((b) => b.name.toLowerCase()));
    return savedMailboxes.filter((m) => !boundSet.has(m.address.toLowerCase()));
  }, [savedMailboxes, boundAddresses]);

  const switchToMailbox = useCallback(
    (nextJwt: string, address: string, password?: string) => {
      mailboxSelectOpRef.current += 1;
      invalidateMailboxScope(true);
      setInboxScope('single');
      localStorage.setItem(STORAGE.INBOX_SCOPE, 'single');
      setJwt(nextJwt);
      localStorage.setItem(STORAGE.JWT, nextJwt);
      persistMailbox({
        address,
        jwt: nextJwt,
        password,
        createdAt: new Date().toISOString(),
      });
      setSwitcherOpen(false);
      navigateRoute('main');
      setTab('inbox');
    },
    [invalidateMailboxScope, persistMailbox, navigateRoute],
  );

  const enterAggregatedInbox = useCallback(() => {
    if (!userSettings?.user_email) return;
    mailboxSelectOpRef.current += 1;
    invalidateMailboxScope(false);
    setInboxScope('aggregated');
    localStorage.setItem(STORAGE.INBOX_SCOPE, 'aggregated');
    setSwitcherOpen(false);
    navigateRoute('main');
    setTab('inbox');
  }, [userSettings?.user_email, invalidateMailboxScope, navigateRoute]);

  const ensureMailboxForCompose = useCallback(
    async (preferredAddress?: string, composeOp?: number): Promise<string | null> => {
      const ctx = loaderContextRef.current;
      const reqScope = ctx.scopeKey;
      const reqConnGen = connectionGenRef.current;
      const cfg = buildLoaderCfgFromContext(ctx);
      const targetLower = preferredAddress?.trim().toLowerCase();
      const isComposeOpCurrent = () =>
        reqScope === mailboxScopeKeyRef.current &&
        reqConnGen === connectionGenRef.current &&
        (composeOp === undefined || composeOp === composeOpRef.current);

      if (!targetLower) {
        if (mailboxSettings?.address && ctx.jwt && !ctx.isAggregatedMode) return mailboxSettings.address;
        const firstBound = boundAddresses[0];
        if (firstBound) {
          try {
            const res = await tempMailApi.getBoundAddressJwt(cfg, firstBound.id);
            if (!isComposeOpCurrent()) return null;
            const settingsRes = await tempMailApi.getMailboxSettings({ ...cfg, jwt: res.jwt });
            if (!isComposeOpCurrent()) return null;
            setJwt(res.jwt);
            localStorage.setItem(STORAGE.JWT, res.jwt);
            setMailboxSettings(settingsRes);
            persistMailbox({
              address: firstBound.name,
              jwt: res.jwt,
              createdAt: new Date().toISOString(),
            });
            return settingsRes.address || firstBound.name;
          } catch (err: unknown) {
            if (isComposeOpCurrent()) {
              showToast(err instanceof Error ? err.message : 'Failed to open mailbox');
            }
            return null;
          }
        }
        if (mailboxSettings?.address && ctx.jwt) return mailboxSettings.address;
        if (isComposeOpCurrent()) {
          showToast(lang === 'zh' ? '请先选择一个可用邮箱再发信' : 'Select a mailbox before composing');
        }
        return null;
      }

      // When preferredAddress is explicitly specified (reply/forward), strictly match that address
      if (mailboxSettings?.address?.toLowerCase() === targetLower && ctx.jwt) {
        return mailboxSettings.address;
      }

      let matchedBound = boundAddresses.find((b) => b.name.toLowerCase() === targetLower);
      if (!matchedBound && ctx.userJwt) {
        try {
          const queried = await tempMailApi.listBoundAddresses(cfg, 50, 0, preferredAddress);
          if (!isComposeOpCurrent()) return null;
          matchedBound = (queried.results || []).find((b) => b.name.toLowerCase() === targetLower);
        } catch {
          if (!isComposeOpCurrent()) return null;
          /* fall through to savedMailboxes / error */
        }
      }

      if (matchedBound) {
        try {
          const res = await tempMailApi.getBoundAddressJwt(cfg, matchedBound.id);
          if (!isComposeOpCurrent()) return null;
          const settingsRes = await tempMailApi.getMailboxSettings({ ...cfg, jwt: res.jwt });
          if (!isComposeOpCurrent()) return null;
          setJwt(res.jwt);
          localStorage.setItem(STORAGE.JWT, res.jwt);
          setMailboxSettings(settingsRes);
          persistMailbox({
            address: matchedBound.name,
            jwt: res.jwt,
            createdAt: new Date().toISOString(),
          });
          return settingsRes.address || matchedBound.name;
        } catch (err: unknown) {
          if (isComposeOpCurrent()) {
            showToast(err instanceof Error ? err.message : 'Failed to open mailbox');
          }
          return null;
        }
      }

      const matchedLocal = savedMailboxes.find((m) => m.address.toLowerCase() === targetLower);
      if (matchedLocal) {
        try {
          const settingsRes = await tempMailApi.getMailboxSettings({ ...cfg, jwt: matchedLocal.jwt });
          if (!isComposeOpCurrent()) return null;
          setJwt(matchedLocal.jwt);
          localStorage.setItem(STORAGE.JWT, matchedLocal.jwt);
          setMailboxSettings(settingsRes);
          return settingsRes.address || matchedLocal.address;
        } catch (err: unknown) {
          if (isComposeOpCurrent()) {
            showToast(err instanceof Error ? err.message : 'Failed to open mailbox');
          }
          return null;
        }
      }

      if (isComposeOpCurrent()) {
        showToast(
          lang === 'zh'
            ? `无法切换到原收件邮箱 ${preferredAddress}，请先绑定或登录该邮箱`
            : `Cannot compose from ${preferredAddress}; mailbox is not bound or available`,
        );
      }
      return null;
    },
    [
      mailboxSettings?.address,
      boundAddresses,
      savedMailboxes,
      persistMailbox,
      showToast,
      lang,
    ],
  );

  const startComposeIntent = useCallback(
    async (options?: { preferredAddress?: string; nextDraft?: ComposeDraft; closeMobileMenu?: boolean }) => {
      const composeOp = ++composeOpRef.current;
      const resolvedAddress = await ensureMailboxForCompose(options?.preferredAddress, composeOp);
      if (!resolvedAddress || composeOp !== composeOpRef.current) return;
      if (options?.nextDraft) {
        const targetKey = buildComposeMailboxKey(loaderContextRef.current.apiBase, resolvedAddress);
        setScopedDraft(targetKey, options.nextDraft, false);
      }
      setTab('compose');
      if (options?.closeMobileMenu) {
        setMobileMenuOpen(false);
      }
    },
    [ensureMailboxForCompose, setScopedDraft],
  );

  const createNeedsTurnstile = Boolean(openSettings?.cfTurnstileSiteKey);
  const passwordLoginNeedsTurnstile = Boolean(
    openSettings?.enableGlobalTurnstileCheck && openSettings?.cfTurnstileSiteKey,
  );

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating || !newDomain) return;
    if (createNeedsTurnstile && !createCfToken) {
      showToast(lang === 'zh' ? '请先完成人机验证' : 'Please complete the Turnstile challenge');
      return;
    }
    const selectOp = ++mailboxSelectOpRef.current;
    const connGen = connectionGenRef.current;
    const reqUserJwt = loaderContextRef.current.userJwt;
    const reqUserGen = userReqGenRef.current;
    const cfg = getLoaderCfg();
    setCreating(true);
    try {
      const res = await tempMailApi.createAddress(cfg, {
        name: newPrefix.trim() || undefined,
        domain: newDomain,
        cfToken: createNeedsTurnstile ? createCfToken : undefined,
      });
      if (connGen !== connectionGenRef.current || selectOp !== mailboxSelectOpRef.current) return;
      switchToMailbox(res.jwt, res.address, res.password);
      setNewPrefix('');
      setCreateCfToken('');
      setCreateCfResetKey((k) => k + 1);
      if (res.password) {
        setCreatedInfo({ address: res.address, password: res.password });
      } else {
        setCreateOpen(false);
        showToast(res.address);
      }
      if (reqUserJwt && reqUserJwt === loaderContextRef.current.userJwt && reqUserGen === userReqGenRef.current) {
        void loadUser();
      }
    } catch (err: unknown) {
      if (connGen !== connectionGenRef.current) return;
      setCreateCfToken('');
      setCreateCfResetKey((k) => k + 1);
      showToast(err instanceof Error ? err.message : 'Create failed');
    } finally {
      if (connGen === connectionGenRef.current) setCreating(false);
    }
  };

  const handleLoginMailbox = async (e: React.FormEvent) => {
    e.preventDefault();
    const connGen = connectionGenRef.current;
    try {
      if (loginMode === 'jwt') {
        const clean = loginJwt.trim();
        if (!clean) return;
        mailboxSelectOpRef.current += 1;
        invalidateMailboxScope(true);
        setInboxScope('single');
        localStorage.setItem(STORAGE.INBOX_SCOPE, 'single');
        setJwt(clean);
        localStorage.setItem(STORAGE.JWT, clean);
        setLoginOpen(false);
        setLoginJwt('');
        setTab('inbox');
        return;
      }
      if (passwordLoginNeedsTurnstile && !loginCfToken) {
        showToast(lang === 'zh' ? '请先完成人机验证' : 'Please complete the Turnstile challenge');
        return;
      }
      const selectOp = ++mailboxSelectOpRef.current;
      const submittedPassword = loginPassword;
      const res = await tempMailApi.loginAddress(
        getLoaderCfg(),
        loginEmail.trim(),
        submittedPassword,
        passwordLoginNeedsTurnstile ? loginCfToken : undefined,
      );
      if (connGen !== connectionGenRef.current || selectOp !== mailboxSelectOpRef.current) return;
      switchToMailbox(res.jwt, res.address, submittedPassword);
      setLoginOpen(false);
      setLoginEmail('');
      setLoginPassword('');
      setLoginCfToken('');
      setLoginCfResetKey((k) => k + 1);
      showToast(res.address);
    } catch (err: unknown) {
      if (connGen !== connectionGenRef.current) return;
      setLoginCfToken('');
      setLoginCfResetKey((k) => k + 1);
      showToast(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleCopyAddress = async () => {
    if (!mailboxSettings?.address) return;
    await navigator.clipboard.writeText(mailboxSettings.address);
    setCopiedFlag(true);
    showToast(lang === 'zh' ? '已复制邮箱地址' : 'Address copied');
    setTimeout(() => setCopiedFlag(false), 1500);
  };

  const handleDeleteMail = async (mail: ParsedMail) => {
    const reqScope = mailboxScopeKeyRef.current;
    try {
      if (isAggregatedMode) {
        await tempMailApi.deleteUserMail(apiCfg, mail.id);
      } else {
        await tempMailApi.deleteMail(apiCfg, mail.id);
      }
      if (reqScope !== mailboxScopeKeyRef.current) return;
      invalidateInFlightMailQueries();
      setMails((prev) => prev.filter((m) => m.id !== mail.id));
      setMailTotalCount((c) => Math.max(0, c - 1));
      mailOffsetRef.current = Math.max(0, mailOffsetRef.current - 1);
      if (selectedMailSnapshotRef.current?.id === mail.id) selectedMailSnapshotRef.current = null;
      if (selectedMailId === mail.id) setSelectedMailId(null);
    } catch (e: unknown) {
      if (reqScope !== mailboxScopeKeyRef.current) return;
      showToast(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const handleToggleUnread = async (mail: ParsedMail) => {
    const reqScope = mailboxScopeKeyRef.current;
    try {
      const next = !mail.isUnread;
      await tempMailApi.setMailReadStatus(apiCfg, mail.id, next);
      if (reqScope !== mailboxScopeKeyRef.current) return;
      invalidateInFlightMailQueries();
      setMails((prev) => prev.map((m) => (m.id === mail.id ? { ...m, isUnread: next } : m)));
    } catch (e: unknown) {
      if (reqScope !== mailboxScopeKeyRef.current) return;
      showToast(e instanceof Error ? e.message : 'Update failed');
    }
  };

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    setThemeMode(next);
    localStorage.setItem(STORAGE.THEME, next);
  };

  // Route: /admin
  if (route === 'admin') {
    return (
      <>
        <AdminConsoleView
          lang={lang}
          apiCfg={apiCfg}
          openSettings={openSettings}
          isUserAdmin={Boolean(userSettings?.is_admin)}
          isDark={
            themeMode === 'dark' ||
            (themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
          }
          onCycleTheme={cycleTheme}
          onAdminAuthenticated={(pass) => {
            setAdminAuth(pass);
            localStorage.setItem(STORAGE.ADMIN_AUTH, pass);
          }}
          onAdminLogout={() => {
            setAdminAuth('');
            localStorage.removeItem(STORAGE.ADMIN_AUTH);
          }}
          onBackToMail={() => navigateRoute('main')}
          onEnterMailbox={(mJwt, addr) => switchToMailbox(mJwt, addr)}
          onToast={showToast}
        />
        {toast && <div className="miuix-toast">{toast}</div>}
      </>
    );
  }

  const userDisplayName = userSettings?.user_email
    ? userSettings.user_email.split('@')[0]
    : lang === 'zh'
    ? '未登录'
    : 'Sign In';

  const isDarkNow =
    themeMode === 'dark' ||
    (themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const switcherLabel = isAggregatedMode
    ? lang === 'zh'
      ? '全部邮箱（聚合）'
      : 'All Mailboxes'
    : mailboxSettings?.address || (lang === 'zh' ? '选择或创建邮箱' : 'Select mailbox');

  return (
    <div
      className="mail-shell"
      data-mobile-detail={
        (tab === 'inbox' && Boolean(selectedMail)) ||
        (tab === 'sendbox' && Boolean(selectedSendboxItem)) ||
        (tab !== 'inbox' && tab !== 'sendbox')
          ? 'true'
          : 'false'
      }
    >
      {/* Mobile Header */}
      <div className="mobile-topbar">
        <button
          type="button"
          className="miuix-btn miuix-btn-ghost miuix-btn-icon"
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          <Menu size={18} />
        </button>
        <span style={{ fontSize: 13.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {isAggregatedMode ? switcherLabel : mailboxSettings?.address || openSettings?.title || 'Miuix Mail'}
        </span>
        <button
          type="button"
          className="miuix-btn miuix-btn-ghost miuix-btn-icon"
          onClick={handleCopyAddress}
          disabled={isAggregatedMode || !mailboxSettings?.address}
        >
          {copiedFlag ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="miuix-dialog-backdrop"
          style={{ zIndex: 85, backdropFilter: 'none' }}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* PANE 1: Left Slim Collapsible Navigation Rail */}
      <aside className={`mail-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* User Profile Row + Theme + Settings */}
        <div className="mail-sidebar-head">
          <button
            type="button"
            className="mail-user-chip"
            onClick={() => {
              setTab('user');
              setMobileMenuOpen(false);
            }}
            title={userSettings?.user_email || (lang === 'zh' ? '登录用户账号' : 'User Sign In')}
          >
            <div className="mail-avatar">{(userDisplayName[0] || 'U').toUpperCase()}</div>
            {!sidebarCollapsed && (
              <span style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {userDisplayName}
              </span>
            )}
          </button>

          {!sidebarCollapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <button type="button" className="miuix-btn miuix-btn-ghost miuix-btn-icon" onClick={cycleTheme} title="Theme">
                {isDarkNow ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                type="button"
                className="miuix-btn miuix-btn-ghost miuix-btn-icon"
                onClick={() => {
                  setTab('settings');
                  setMobileMenuOpen(false);
                }}
                title={lang === 'zh' ? '设置' : 'Settings'}
              >
                <Settings size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Active Mailbox Selector Pill + Copy Button */}
        {!sidebarCollapsed && (
          <div className="mail-account-selector" ref={switcherRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="mail-account-trigger"
              onClick={() => {
                setSwitcherOpen((v) => {
                  const next = !v;
                  if (next && userJwt) loadUser();
                  return next;
                });
              }}
              title={switcherLabel}
            >
              {isAggregatedMode ? (
                <Layers size={15} style={{ flexShrink: 0, color: 'var(--miuix-primary)' }} />
              ) : (
                <Mail size={15} style={{ flexShrink: 0, color: 'var(--miuix-on-surface-summary)' }} />
              )}
              <span className="mail-account-trigger-text">
                {switcherLabel}
              </span>
              <ChevronDown size={15} style={{ flexShrink: 0, color: 'var(--miuix-on-surface-variant)' }} />
            </button>

            {!isAggregatedMode && (
              <button
                type="button"
                className="miuix-btn miuix-btn-outline miuix-btn-icon"
                style={{ width: 38, height: 38, flexShrink: 0 }}
                onClick={handleCopyAddress}
                disabled={!mailboxSettings?.address}
                title={lang === 'zh' ? '复制邮箱地址' : 'Copy Address'}
              >
                {copiedFlag ? <Check size={15} /> : <Copy size={15} />}
              </button>
            )}

            {switcherOpen && (
              <div className="miuix-popover" style={{ left: 12, right: 'auto', minWidth: 256, maxWidth: 300 }}>
                {userSettings?.user_email && (
                  <>
                    <button
                      type="button"
                      className={`mail-nav-item ${isAggregatedMode ? 'active' : ''}`}
                      style={{ height: 38 }}
                      onClick={enterAggregatedInbox}
                    >
                      <Layers size={16} style={{ color: 'var(--miuix-primary)', flexShrink: 0 }} />
                      <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {lang === 'zh' ? '全部邮箱（聚合收件箱）' : 'All Mailboxes'}
                      </span>
                      <span className="mail-nav-badge">{boundAddresses.length}</span>
                    </button>

                    {boundAddresses.length > 0 && (
                      <>
                        <div className="mail-nav-group-label" style={{ paddingTop: 8 }}>
                          {lang === 'zh' ? `账户绑定邮箱 (${boundAddresses.length})` : `Bound (${boundAddresses.length})`}
                        </div>
                        {boundAddresses.map((b) => {
                          const isCurrent =
                            !isAggregatedMode &&
                            b.name.toLowerCase() === (mailboxSettings?.address || '').toLowerCase();
                          return (
                            <button
                              key={b.id}
                              type="button"
                              className={`mail-nav-item ${isCurrent ? 'active' : ''}`}
                              style={{ height: 34, fontSize: 13 }}
                              onClick={async () => {
                                const selectOp = ++mailboxSelectOpRef.current;
                                const connGen = connectionGenRef.current;
                                const reqUserJwt = loaderContextRef.current.userJwt;
                                try {
                                  const res = await tempMailApi.getBoundAddressJwt(getLoaderCfg(), b.id);
                                  if (
                                    selectOp !== mailboxSelectOpRef.current ||
                                    connGen !== connectionGenRef.current ||
                                    reqUserJwt !== loaderContextRef.current.userJwt
                                  ) {
                                    return;
                                  }
                                  switchToMailbox(res.jwt, b.name);
                                } catch (err: unknown) {
                                  if (selectOp !== mailboxSelectOpRef.current || connGen !== connectionGenRef.current) {
                                    return;
                                  }
                                  showToast(err instanceof Error ? err.message : 'Switch failed');
                                }
                              }}
                            >
                              <Mail size={14} style={{ flexShrink: 0, opacity: 0.72 }} />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                                {b.name}
                              </span>
                              {b.mail_count > 0 && <span className="mail-nav-badge">{b.mail_count}</span>}
                            </button>
                          );
                        })}
                      </>
                    )}
                    <div style={{ height: 1, background: 'var(--miuix-divider)', margin: '6px 4px' }} />
                  </>
                )}

                <button
                  type="button"
                  className="mail-nav-item"
                  style={{ height: 35, fontSize: 13.5 }}
                  onClick={() => {
                    setSwitcherOpen(false);
                    setCreatedInfo(null);
                    setCreateOpen(true);
                  }}
                >
                  <Plus size={15} />
                  <span>{lang === 'zh' ? '新建临时邮箱' : 'New Mailbox'}</span>
                </button>
                <button
                  type="button"
                  className="mail-nav-item"
                  style={{ height: 35, fontSize: 13.5 }}
                  onClick={() => {
                    setSwitcherOpen(false);
                    setLoginOpen(true);
                  }}
                >
                  <KeyRound size={15} />
                  <span>{lang === 'zh' ? '密码 / JWT 登录' : 'Password / JWT Login'}</span>
                </button>

                {localOnlyMailboxes.length > 0 && (
                  <>
                    <div className="mail-nav-group-label">{lang === 'zh' ? '本地历史邮箱' : 'Recent'}</div>
                    {localOnlyMailboxes.map((mb) => {
                      const isCurrent =
                        !isAggregatedMode &&
                        mb.address.toLowerCase() === (mailboxSettings?.address || '').toLowerCase();
                      return (
                        <button
                          key={mb.address}
                          type="button"
                          className={`mail-nav-item ${isCurrent ? 'active' : ''}`}
                          style={{ height: 34, fontSize: 13 }}
                          onClick={() => switchToMailbox(mb.jwt, mb.address, mb.password)}
                        >
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {mb.address}
                          </span>
                        </button>
                      );
                    })}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Primary Compose CTA */}
        <div className="mail-compose-cta-wrap">
          <button
            type="button"
            className="mail-compose-cta"
            disabled={!hasInboxContext || (isAggregatedMode && boundAddresses.length === 0 && !mailboxSettings?.address)}
            onClick={() => {
              void startComposeIntent({ closeMobileMenu: true });
            }}
            title={lang === 'zh' ? '写邮件' : 'Compose'}
          >
            <PenSquare size={16} />
            {!sidebarCollapsed && <span>{lang === 'zh' ? '写邮件' : 'Compose'}</span>}
          </button>
        </div>

        {/* Nav List */}
        <div className="mail-sidebar-scroll">
          {!sidebarCollapsed && <div className="mail-nav-group-label">{lang === 'zh' ? '邮件' : 'Mail'}</div>}

          <button
            type="button"
            className={`mail-nav-item ${tab === 'inbox' ? 'active' : ''}`}
            onClick={() => {
              setTab('inbox');
              setMobileMenuOpen(false);
            }}
            title={isAggregatedMode ? (lang === 'zh' ? '聚合收件箱' : 'All Inbox') : lang === 'zh' ? '收件箱' : 'Inbox'}
          >
            {isAggregatedMode ? <Layers size={17} /> : <Inbox size={17} />}
            {!sidebarCollapsed && (
              <span>{isAggregatedMode ? (lang === 'zh' ? '聚合收件箱' : 'All Inbox') : lang === 'zh' ? '收件箱' : 'Inbox'}</span>
            )}
            {!sidebarCollapsed && (mailTotalCount > 0 || mails.length > 0) && (
              <span className="mail-nav-badge">
                {unreadCount > 0 ? unreadCount : mailTotalCount || mails.length}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`mail-nav-item ${tab === 'sendbox' ? 'active' : ''}`}
            disabled={!hasInboxContext}
            onClick={() => {
              setTab('sendbox');
              setMobileMenuOpen(false);
            }}
            title={lang === 'zh' ? '已发送' : 'Sent'}
          >
            <Send size={17} />
            {!sidebarCollapsed && <span>{lang === 'zh' ? '已发送' : 'Sent'}</span>}
            {!sidebarCollapsed && (sendboxTotalCount > 0 || sendbox.length > 0) && (
              <span className="mail-nav-badge">{sendboxTotalCount || sendbox.length}</span>
            )}
          </button>

          {!sidebarCollapsed && <div className="mail-nav-group-label">{lang === 'zh' ? '账户与系统' : 'Account'}</div>}

          {!openSettings?.disableUserSystem && (
            <button
              type="button"
              className={`mail-nav-item ${tab === 'user' ? 'active' : ''}`}
              onClick={() => {
                setTab('user');
                setMobileMenuOpen(false);
              }}
              title={lang === 'zh' ? '用户中心' : 'User Account'}
            >
              <User size={17} />
              {!sidebarCollapsed && <span>{lang === 'zh' ? '用户中心' : 'Account'}</span>}
              {!sidebarCollapsed && userSettings?.user_email && (
                <span className="mail-nav-badge">{boundAddresses.length}</span>
              )}
            </button>
          )}

          <button
            type="button"
            className={`mail-nav-item ${tab === 'settings' ? 'active' : ''}`}
            onClick={() => {
              setTab('settings');
              setMobileMenuOpen(false);
            }}
            title={lang === 'zh' ? '邮箱设置' : 'Settings'}
          >
            <Settings size={17} />
            {!sidebarCollapsed && <span>{lang === 'zh' ? '邮箱设置' : 'Settings'}</span>}
          </button>

          <button
            type="button"
            className="mail-nav-item"
            onClick={() => navigateRoute('admin')}
            title={lang === 'zh' ? '管理控制台 (/admin)' : 'Admin Console (/admin)'}
          >
            <Shield size={17} />
            {!sidebarCollapsed && <span>{lang === 'zh' ? '管理控制台' : 'Admin (/admin)'}</span>}
          </button>

          {!sidebarCollapsed && (
            <>
              <div className="mail-nav-group-label">
                <span>{lang === 'zh' ? '快捷邮箱' : 'Mailboxes'}</span>
                <button
                  type="button"
                  className="miuix-btn miuix-btn-ghost miuix-btn-icon"
                  style={{ width: 22, height: 22 }}
                  onClick={() => {
                    setCreatedInfo(null);
                    setCreateOpen(true);
                  }}
                  title={lang === 'zh' ? '新建邮箱' : 'New Mailbox'}
                >
                  <Plus size={14} />
                </button>
              </div>
              {savedMailboxes.slice(0, 6).map((mb) => {
                const isActive = !isAggregatedMode && mb.address === mailboxSettings?.address && tab === 'inbox';
                return (
                  <button
                    key={mb.address}
                    type="button"
                    className={`mail-nav-item ${isActive ? 'active' : ''}`}
                    style={{ height: 36, fontSize: 13.5 }}
                    onClick={() => switchToMailbox(mb.jwt, mb.address, mb.password)}
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: isActive ? 'var(--miuix-success)' : 'var(--miuix-on-surface-variant)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {mb.address}
                    </span>
                  </button>
                );
              })}
            </>
          )}
        </div>

        {/* Footer Collapse Rail Button */}
        <div className="mail-sidebar-foot">
          <button
            type="button"
            className="mail-nav-item"
            style={{ height: 34, fontSize: 13.5, color: 'var(--miuix-on-surface-summary)' }}
            onClick={() => setSidebarCollapsed((c) => !c)}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            {!sidebarCollapsed && <span>{lang === 'zh' ? '收起导航栏' : 'Collapse'}</span>}
          </button>
        </div>
      </aside>

      {/* PANE 2: Middle Mail List Column (shown in Inbox tab) */}
      {tab === 'inbox' && (
        <section className="mail-list-pane">
          <div className="mail-list-search-bar">
            <div className="mail-search-input-wrap">
              <Search size={14} style={{ color: 'var(--miuix-on-surface-variant)', flexShrink: 0 }} />
              <input
                placeholder={lang === 'zh' ? '搜索发件人、主题、内容...' : 'Search sender, subject, body...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="mail-list-subheader">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <span style={{ fontWeight: 700, fontSize: 17.5, whiteSpace: 'nowrap' }}>
                {isAggregatedMode ? (lang === 'zh' ? '聚合收件箱' : 'All Inbox') : lang === 'zh' ? '收件箱' : 'Inbox'}
              </span>
              <button
                type="button"
                className="miuix-btn miuix-btn-ghost miuix-btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={() => loadMailbox()}
                disabled={loadingMails}
                title={lang === 'zh' ? '立即刷新' : 'Refresh now'}
              >
                <RefreshCw size={14} />
              </button>
              <button
                type="button"
                className={`mail-auto-refresh-pill ${autoRefresh ? 'active' : ''}`}
                onClick={() => {
                  setAutoRefresh((prev) => {
                    const next = !prev;
                    localStorage.setItem(STORAGE.AUTO_REFRESH, String(next));
                    if (next) setRefreshCountdown(AUTO_REFRESH_SECONDS);
                    return next;
                  });
                }}
                title={
                  autoRefresh
                    ? lang === 'zh'
                      ? '已开启 30 秒自动刷新（点击暂停）'
                      : '30s auto-refresh ON (click to pause)'
                    : lang === 'zh'
                    ? '已暂停自动刷新（点击开启 30 秒自动刷新）'
                    : 'Auto-refresh OFF (click to enable)'
                }
              >
                <span className="mail-auto-refresh-dot" />
                {autoRefresh ? `${refreshCountdown}s` : lang === 'zh' ? '自动' : 'Auto'}
              </button>
            </div>

            <div className="miuix-segmented">
              <button
                type="button"
                className={`miuix-segmented-btn ${mailFilter === 'all' ? 'active' : ''}`}
                onClick={() => setMailFilter('all')}
              >
                {lang === 'zh' ? '全部' : 'All'}
              </button>
              <button
                type="button"
                className={`miuix-segmented-btn ${mailFilter === 'unread' ? 'active' : ''}`}
                onClick={() => setMailFilter('unread')}
              >
                {lang === 'zh' ? '未读' : 'Unread'}
              </button>
            </div>
          </div>

          <div className="mail-list-scroll">
            {!hasInboxContext ? (
              <div style={{ padding: '44px 18px', textAlign: 'center' }}>
                <Mail size={32} style={{ color: 'var(--miuix-on-surface-variant)', marginBottom: 10 }} />
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
                  {lang === 'zh' ? '尚未选择邮箱' : 'No Active Mailbox'}
                </div>
                <p style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)', marginBottom: 16 }}>
                  {lang === 'zh' ? '创建一个新临时邮箱，或登录已有邮箱/用户账户' : 'Create a mailbox or sign in to get started'}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button
                    type="button"
                    className="miuix-btn miuix-btn-dark"
                    onClick={() => {
                      setCreatedInfo(null);
                      setCreateOpen(true);
                    }}
                  >
                    <Plus size={15} />
                    {lang === 'zh' ? '新建临时邮箱' : 'Create Mailbox'}
                  </button>
                  <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setLoginOpen(true)}>
                    <KeyRound size={14} />
                    {lang === 'zh' ? '邮箱密码 / JWT 登录' : 'Mailbox Login'}
                  </button>
                  {!openSettings?.disableUserSystem && (
                    <button type="button" className="miuix-btn miuix-btn-tinted" onClick={() => setTab('user')}>
                      <User size={14} />
                      {lang === 'zh' ? '用户账号登录' : 'User Sign In'}
                    </button>
                  )}
                </div>
              </div>
            ) : filteredMails.length === 0 ? (
              <div style={{ padding: '48px 18px', textAlign: 'center', color: 'var(--miuix-on-surface-summary)', fontSize: 13.5 }}>
                {loadingMails
                  ? lang === 'zh' ? '正在收取邮件...' : 'Loading...'
                  : lang === 'zh' ? '收件箱暂无邮件' : 'No emails yet'}
              </div>
            ) : (
              <>
                {filteredMails.map((mail) => (
                  <button
                    key={`${mail.id}-${mail.address}`}
                    type="button"
                    className={`mail-row ${selectedMailId === mail.id ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedMailId(mail.id);
                      if (!isAggregatedMode && mail.isUnread && openSettings?.enableMailReadStatus) {
                        handleToggleUnread(mail);
                      }
                    }}
                  >
                    <div className="mail-row-top">
                      <span className="mail-row-sender">
                        {mail.isUnread && <span className="mail-unread-dot" />}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {mail.source.replace(/\s*<[^>]+>$/, '')}
                        </span>
                      </span>
                      <span className="mail-row-date miuix-tabular">{shortDate(mail.createdAt)}</span>
                    </div>
                    <div className="mail-row-subject">
                      {mail.subject}
                    </div>
                    <div className="mail-row-preview" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {isAggregatedMode && (
                        <span
                          className="miuix-badge miuix-badge-primary"
                          style={{
                            display: 'inline-block',
                            padding: '1px 7px',
                            fontSize: 11.5,
                            fontWeight: 500,
                            maxWidth: 196,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                          }}
                        >
                          {mail.address}
                        </span>
                      )}
                      {mail.aiExtract?.result && (
                        <span className="miuix-badge miuix-badge-success miuix-tabular" style={{ padding: '1px 6px', fontSize: 11, flexShrink: 0 }}>
                          {mail.aiExtract.result}
                        </span>
                      )}
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {mail.text || '(HTML)'}
                      </span>
                    </div>
                  </button>
                ))}
                <div style={{ textAlign: 'center', padding: '14px 12px' }}>
                  {!mailsExhausted && mails.length < Math.max(mailTotalCount, mails.length + 1) && mailTotalCount > mails.length ? (
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      style={{ width: '100%' }}
                      disabled={loadingMoreMails}
                      onClick={loadMoreMails}
                    >
                      {loadingMoreMails
                        ? lang === 'zh'
                          ? '正在加载更多...'
                          : 'Loading more...'
                        : lang === 'zh'
                        ? `加载更多邮件 (${mails.length} / ${mailTotalCount})`
                        : `Load more (${mails.length} / ${mailTotalCount})`}
                    </button>
                  ) : (
                    <div style={{ fontSize: 12.5, color: 'var(--miuix-on-surface-variant)' }}>
                      {lang === 'zh'
                        ? `已加载全部 ${Math.max(mailTotalCount, mails.length)} 封邮件`
                        : `All ${Math.max(mailTotalCount, mails.length)} messages loaded`}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* PANE 2 (Sendbox): Same 3-pane list layout & pagination as Inbox */}
      {tab === 'sendbox' && (
        <section className="mail-list-pane">
          <div className="mail-list-search-bar">
            <div className="mail-search-input-wrap">
              <Search size={14} style={{ color: 'var(--miuix-on-surface-variant)', flexShrink: 0 }} />
              <input
                placeholder={lang === 'zh' ? '搜索收件人、主题、内容...' : 'Search recipient, subject, body...'}
                value={sendboxSearch}
                onChange={(e) => setSendboxSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="mail-list-subheader">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 17.5 }}>
                {isAggregatedMode ? (lang === 'zh' ? '聚合已发送' : 'All Sent') : lang === 'zh' ? '已发送' : 'Sent'}
              </span>
              <button
                type="button"
                className="miuix-btn miuix-btn-ghost miuix-btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={loadSendbox}
                disabled={loadingSendbox}
                title={lang === 'zh' ? '刷新' : 'Refresh'}
              >
                <RefreshCw size={14} />
              </button>
            </div>
            <span className="mail-nav-badge" style={{ marginLeft: 0 }}>
              {sendboxTotalCount || sendbox.length}
            </span>
          </div>

          <div className="mail-list-scroll">
            {filteredSendbox.length === 0 ? (
              <div style={{ padding: '48px 18px', textAlign: 'center', color: 'var(--miuix-on-surface-summary)', fontSize: 13.5 }}>
                {loadingSendbox
                  ? lang === 'zh' ? '正在加载发件记录...' : 'Loading sent messages...'
                  : sendboxSearch.trim()
                  ? lang === 'zh' ? '已加载记录中无匹配项' : 'No matching messages in loaded pages'
                  : lang === 'zh' ? '暂无发件记录' : 'No sent messages yet'}
                {!sendboxExhausted && sendboxTotalCount > sendbox.length && (
                  <div style={{ marginTop: 14 }}>
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      disabled={loadingMoreSendbox}
                      onClick={loadMoreSendbox}
                    >
                      {loadingMoreSendbox
                        ? lang === 'zh' ? '正在加载更多...' : 'Loading more...'
                        : lang === 'zh'
                        ? `加载更多发件 (${sendbox.length} / ${sendboxTotalCount})`
                        : `Load more (${sendbox.length} / ${sendboxTotalCount})`}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {filteredSendbox.map((item) => {
                  const p = item.parsed;
                  const recipient = p?.to_name || p?.to_mail || '—';
                  const snippet = (p?.content || item.raw || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                  return (
                    <button
                      key={`${item.id}-${item.address}`}
                      type="button"
                      className={`mail-row ${selectedSendboxId === item.id ? 'active' : ''}`}
                      onClick={() => setSelectedSendboxId(item.id)}
                    >
                      <div className="mail-row-top">
                        <span className="mail-row-sender">
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {recipient}
                          </span>
                        </span>
                        <span className="mail-row-date miuix-tabular">{shortDate(item.created_at)}</span>
                      </div>
                      <div className="mail-row-subject">
                        {p?.subject || '(No Subject)'}
                      </div>
                      <div className="mail-row-preview" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {isAggregatedMode && (
                          <span
                            className="miuix-badge miuix-badge-primary"
                            style={{
                              display: 'inline-block',
                              padding: '1px 7px',
                              fontSize: 11.5,
                              fontWeight: 500,
                              maxWidth: 196,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              flexShrink: 0,
                            }}
                          >
                            {item.address}
                          </span>
                        )}
                        {p?.in_reply_to && (
                          <span className="miuix-badge miuix-badge-neutral" style={{ padding: '1px 6px', fontSize: 11, flexShrink: 0 }}>
                            Re
                          </span>
                        )}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                          {snippet || (p?.is_html ? '(HTML)' : '')}
                        </span>
                      </div>
                    </button>
                  );
                })}
                <div style={{ textAlign: 'center', padding: '14px 12px' }}>
                  {!sendboxExhausted && sendboxTotalCount > sendbox.length ? (
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      style={{ width: '100%' }}
                      disabled={loadingMoreSendbox}
                      onClick={loadMoreSendbox}
                    >
                      {loadingMoreSendbox
                        ? lang === 'zh'
                          ? '正在加载更多...'
                          : 'Loading more...'
                        : lang === 'zh'
                        ? `加载更多发件 (${sendbox.length} / ${sendboxTotalCount})`
                        : `Load more (${sendbox.length} / ${sendboxTotalCount})`}
                    </button>
                  ) : (
                    <div style={{ fontSize: 12.5, color: 'var(--miuix-on-surface-variant)' }}>
                      {lang === 'zh'
                        ? `已加载全部 ${Math.max(sendboxTotalCount, sendbox.length)} 封已发送邮件`
                        : `All ${Math.max(sendboxTotalCount, sendbox.length)} sent messages loaded`}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* PANE 3: Right Reading / Workspace Stage */}
      <main className="mail-stage" data-is-inbox={tab === 'inbox' || tab === 'sendbox' ? 'true' : 'false'}>
        {tab === 'inbox' && (
          selectedMail ? (
            <MailReader
              mail={selectedMail}
              lang={lang}
              apiCfg={apiCfg}
              enableDelete={isAggregatedMode || Boolean(openSettings?.enableUserDeleteEmail)}
              enableReadStatus={!isAggregatedMode && Boolean(openSettings?.enableMailReadStatus)}
              enableAi={!isAggregatedMode && Boolean(mailboxSettings?.enableMailProcessing)}
              onClose={() => setSelectedMailId(null)}
              onReply={(mail) => {
                void startComposeIntent({
                  preferredAddress: mail.address,
                  nextDraft: buildReplyDraft(mail),
                });
              }}
              onForward={(mail) => {
                void startComposeIntent({
                  preferredAddress: mail.address,
                  nextDraft: buildForwardDraft(mail),
                });
              }}
              onDelete={handleDeleteMail}
              onToggleUnread={handleToggleUnread}
              onToast={showToast}
            />
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--miuix-on-surface-summary)' }}>
              <Mail size={40} style={{ opacity: 0.35 }} />
              <div style={{ fontSize: 14.5, fontWeight: 500 }}>
                {lang === 'zh' ? '从左侧选择一封邮件开始阅读' : 'Select an email to read'}
              </div>
            </div>
          )
        )}

        {tab === 'compose' && mailboxSettings?.address && (() => {
          const activeComposeMailboxKey = buildComposeMailboxKey(apiBase, mailboxSettings.address);
          const activeDraftEntry = draftsByMailbox[activeComposeMailboxKey];
          const activeDraft = activeDraftEntry?.draft || EMPTY_DRAFT;
          const activeDraftVersion = activeDraftEntry?.version || 0;
          return (
          <ComposeView
            key={activeComposeMailboxKey}
            lang={lang}
            apiCfg={apiCfg}
            address={mailboxSettings.address}
            sendBalance={mailboxSettings.send_balance}
            draft={activeDraft}
            draftVersion={activeDraftVersion}
            sending={sendingMailboxes.includes(activeComposeMailboxKey)}
            onChangeDraft={(next) => setScopedDraft(activeComposeMailboxKey, next, true)}
            onSendStart={handleComposeSendStart}
            onSendEnd={handleComposeSendEnd}
            onSent={(submittedVersion, sentContext) => {
              const sentMailboxKey = buildComposeMailboxKey(sentContext.apiBase, sentContext.address);
              // 1. Always clear the sent mailbox's draft if unmodified since submission, even after switching mailbox/backend
              const clearedDraft = clearSentDraftIfUnchanged(sentMailboxKey, submittedVersion);

              // 2. Refresh sendbox only when the current context still matches the sending backend & mailbox
              const ctx = loaderContextRef.current;
              const sameBackend = normalizeApiBaseKey(ctx.apiBase) === normalizeApiBaseKey(sentContext.apiBase);
              const sameMailbox =
                ctx.jwt === sentContext.jwt ||
                (Boolean(ctx.address) && ctx.address.toLowerCase() === sentContext.address.toLowerCase());
              if (!sameBackend || !sameMailbox) return;

              void loadSendbox();

              // 3. Switch to sendbox only if draft was cleared and no newer compose intent has started
              const sentComposeOp = sendingComposeOpRef.current.get(sentMailboxKey);
              if (clearedDraft && (sentComposeOp === undefined || sentComposeOp === composeOpRef.current)) {
                setTab('sendbox');
              }
            }}
            onToast={showToast}
          />
          );
        })()}

        {tab === 'sendbox' && (
          selectedSendboxItem ? (
            <SendboxView
              item={selectedSendboxItem}
              lang={lang}
              enableDelete={!isAggregatedMode && Boolean(openSettings?.enableUserDeleteEmail)}
              onClose={() => setSelectedSendboxId(null)}
              onDelete={async (id) => {
                const reqScope = mailboxScopeKeyRef.current;
                try {
                  await tempMailApi.deleteSendboxItem(apiCfg, id);
                  if (reqScope !== mailboxScopeKeyRef.current) return;
                  invalidateInFlightSendboxQueries();
                  setSendbox((prev) => prev.filter((item) => item.id !== id));
                  setSendboxTotalCount((c) => Math.max(0, c - 1));
                  sendboxOffsetRef.current = Math.max(0, sendboxOffsetRef.current - 1);
                  if (selectedSendboxId === id) setSelectedSendboxId(null);
                } catch (e: unknown) {
                  if (reqScope !== mailboxScopeKeyRef.current) return;
                  showToast(e instanceof Error ? e.message : 'Delete failed');
                }
              }}
              onToast={showToast}
            />
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--miuix-on-surface-summary)' }}>
              <Send size={38} style={{ opacity: 0.35 }} />
              <div style={{ fontSize: 14.5, fontWeight: 500 }}>
                {lang === 'zh' ? '从左侧选择一封已发送邮件查看详情' : 'Select a sent email to view'}
              </div>
            </div>
          )
        )}

        {tab === 'user' && (
          <UserCenterView
            lang={lang}
            apiCfg={apiCfg}
            openSettings={openSettings}
            userSettings={userSettings}
            userOpenSettings={userOpenSettings}
            currentAddress={mailboxSettings?.address || ''}
            accountSessionKey={`${normalizeApiBaseKey(apiBase)}|${userJwt}`}
            isDark={isDarkNow}
            onLoggedIn={(nextUserJwt) => {
              userReqGenRef.current += 1;
              userAccessTokenRef.current = '';
              setUserJwt(nextUserJwt);
              localStorage.setItem(STORAGE.USER_JWT, nextUserJwt);
            }}
            onLogout={() => {
              userReqGenRef.current += 1;
              userAccessTokenRef.current = '';
              if (inboxScope === 'aggregated') {
                invalidateMailboxScope(false);
              }
              setUserJwt('');
              localStorage.removeItem(STORAGE.USER_JWT);
              setInboxScope('single');
              localStorage.setItem(STORAGE.INBOX_SCOPE, 'single');
              setUserSettings(null);
              setBoundAddresses([]);
              showToast(lang === 'zh' ? '已退出登录' : 'Signed out');
            }}
            onSwitchToMailbox={(mJwt, addr) => switchToMailbox(mJwt, addr)}
            onBoundAddressesChanged={loadUser}
            onOpenAdmin={() => navigateRoute('admin')}
            onToast={showToast}
          />
        )}

        {tab === 'settings' && (
          <SettingsView
            lang={lang}
            themeMode={themeMode}
            apiBase={apiBase}
            siteAuth={siteAuth}
            jwt={jwt}
            address={mailboxSettings?.address || ''}
            openSettings={openSettings}
            apiCfg={apiCfg}
            onChangeLang={(next) => {
              setLang(next);
              localStorage.setItem(STORAGE.LANG, next);
            }}
            onChangeTheme={(next) => {
              setThemeMode(next);
              localStorage.setItem(STORAGE.THEME, next);
            }}
            onSaveConnection={(rawNextBase, nextAuth) => {
              const prevKey = normalizeApiBaseKey(apiBase);
              const nextKey = normalizeApiBaseKey(rawNextBase);
              const trimmedBase = rawNextBase.trim();

              if (prevKey !== nextKey) {
                // Persist current backend's isolated session before switching
                writeBackendSession(apiBase, {
                  siteAuth,
                  jwt,
                  userJwt,
                  adminAuth,
                  savedMailboxes,
                  inboxScope,
                });

                // Invalidate all in-flight requests immediately before any request hits the new host
                connectionGenRef.current += 1;
                mailboxSelectOpRef.current += 1;
                openSettingsGenRef.current += 1;
                userReqGenRef.current += 1;
                userAccessTokenRef.current = '';
                setCreating(false);
                invalidateMailboxScope(true);
                setOpenSettings(null);
                setUserOpenSettings(null);
                setUserSettings(null);
                setBoundAddresses([]);

                // Restore target backend's own session (never carry old host credentials to new host)
                const restored = readBackendSessions()[nextKey];
                const nextJwt = restored?.jwt || '';
                const nextUserJwt = restored?.userJwt || '';
                const nextAdminAuth = restored?.adminAuth || '';
                const nextSaved = Array.isArray(restored?.savedMailboxes) ? restored.savedMailboxes : [];
                const nextScope: 'single' | 'aggregated' =
                  restored?.inboxScope === 'aggregated' && nextUserJwt ? 'aggregated' : 'single';
                const effectiveSiteAuth = nextAuth || restored?.siteAuth || '';

                setJwt(nextJwt);
                setUserJwt(nextUserJwt);
                setAdminAuth(nextAdminAuth);
                setSavedMailboxes(nextSaved);
                setInboxScope(nextScope);
                setSiteAuth(effectiveSiteAuth);
                setApiBase(trimmedBase);

                localStorage.setItem(STORAGE.API_BASE, trimmedBase);
                localStorage.setItem(STORAGE.SITE_AUTH, effectiveSiteAuth);
                if (nextJwt) localStorage.setItem(STORAGE.JWT, nextJwt);
                else localStorage.removeItem(STORAGE.JWT);
                if (nextUserJwt) localStorage.setItem(STORAGE.USER_JWT, nextUserJwt);
                else localStorage.removeItem(STORAGE.USER_JWT);
                if (nextAdminAuth) localStorage.setItem(STORAGE.ADMIN_AUTH, nextAdminAuth);
                else localStorage.removeItem(STORAGE.ADMIN_AUTH);
                localStorage.setItem(STORAGE.MAILBOXES, JSON.stringify(nextSaved));
                localStorage.setItem(STORAGE.INBOX_SCOPE, nextScope);
              } else {
                setApiBase(trimmedBase);
                setSiteAuth(nextAuth);
                localStorage.setItem(STORAGE.API_BASE, trimmedBase);
                localStorage.setItem(STORAGE.SITE_AUTH, nextAuth);
              }
              showToast(lang === 'zh' ? '连接设置已保存' : 'Saved');
            }}
            onClearInbox={async () => {
              if (!window.confirm(lang === 'zh' ? '确定清空收件箱？' : 'Clear inbox?')) return;
              const reqScope = mailboxScopeKeyRef.current;
              await tempMailApi.clearInbox(apiCfg);
              if (reqScope !== mailboxScopeKeyRef.current) return;
              invalidateInFlightMailQueries();
              if (loaderContextRef.current.isAggregatedMode) {
                setSelectedMailId(null);
                void loadMailbox();
              } else {
                mailOffsetRef.current = 0;
                mailsExhaustedRef.current = true;
                setMails([]);
                setMailTotalCount(0);
                setMailsExhausted(true);
                setSelectedMailId(null);
              }
              showToast(lang === 'zh' ? '收件箱已清空' : 'Inbox cleared');
            }}
            onClearSent={async () => {
              if (!window.confirm(lang === 'zh' ? '确定清空发件箱？' : 'Clear sent items?')) return;
              const reqScope = mailboxScopeKeyRef.current;
              await tempMailApi.clearSentItems(apiCfg);
              if (reqScope !== mailboxScopeKeyRef.current) return;
              invalidateInFlightSendboxQueries();
              if (loaderContextRef.current.isAggregatedMode) {
                setSelectedSendboxId(null);
                void loadSendbox();
              } else {
                sendboxOffsetRef.current = 0;
                setSendbox([]);
                setSendboxTotalCount(0);
                setSendboxExhausted(true);
                setSelectedSendboxId(null);
              }
              showToast(lang === 'zh' ? '发件箱已清空' : 'Sent cleared');
            }}
            onDeleteMailbox={async () => {
              if (!window.confirm(lang === 'zh' ? '确定永久删除当前邮箱？' : 'Permanently delete mailbox?')) return;
              const reqScope = mailboxScopeKeyRef.current;
              await tempMailApi.deleteAddress(apiCfg);
              if (reqScope !== mailboxScopeKeyRef.current) return;
              const current = mailboxSettings?.address;
              mailboxSelectOpRef.current += 1;
              invalidateMailboxScope(true);
              setJwt('');
              localStorage.removeItem(STORAGE.JWT);
              if (current) {
                const deletedKey = buildComposeMailboxKey(apiBase, current);
                if (deletedKey in draftsByMailboxRef.current) {
                  const nextDrafts = { ...draftsByMailboxRef.current };
                  delete nextDrafts[deletedKey];
                  draftsByMailboxRef.current = nextDrafts;
                  setDraftsByMailbox(nextDrafts);
                }
                setSavedMailboxes((prev) => {
                  const next = prev.filter((i) => i.address !== current);
                  localStorage.setItem(STORAGE.MAILBOXES, JSON.stringify(next));
                  return next;
                });
              }
              setTab('inbox');
            }}
            onToast={showToast}
          />
        )}
      </main>

      {/* Create Mailbox Modal */}
      <MiuixDialog open={createOpen} title={lang === 'zh' ? '新建临时邮箱' : 'New Mailbox'} onClose={() => setCreateOpen(false)}>
        {createdInfo ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="miuix-card miuix-card-padded" style={{ background: 'var(--miuix-surface)' }}>
              <div style={{ fontSize: 12.5, color: 'var(--miuix-on-surface-summary)' }}>{lang === 'zh' ? '邮箱地址' : 'Address'}</div>
              <div style={{ fontWeight: 700, fontSize: 15.5, marginTop: 3 }}>{createdInfo.address}</div>
              {createdInfo.password && (
                <>
                  <div style={{ fontSize: 12.5, color: 'var(--miuix-on-surface-summary)', marginTop: 10 }}>{lang === 'zh' ? '初始密码（请妥善保存）' : 'Password (save this)'}</div>
                  <div className="miuix-tabular" style={{ fontWeight: 700, fontSize: 15.5, marginTop: 3 }}>{createdInfo.password}</div>
                </>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="miuix-btn miuix-btn-outline"
                onClick={async () => {
                  await navigator.clipboard.writeText(`${createdInfo.address}\n${createdInfo.password || ''}`);
                  showToast(lang === 'zh' ? '已复制账号和密码' : 'Copied');
                }}
              >
                <Copy size={14} />
                {lang === 'zh' ? '复制' : 'Copy'}
              </button>
              <button type="button" className="miuix-btn miuix-btn-dark" onClick={() => { setCreatedInfo(null); setCreateOpen(false); }}>
                {lang === 'zh' ? '完成' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateAddress} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="miuix-label">{lang === 'zh' ? '邮箱前缀（留空自动随机生成）' : 'Prefix (optional)'}</label>
              <input
                className="miuix-input"
                placeholder="my-temp-mail"
                value={newPrefix}
                onChange={(e) => setNewPrefix(e.target.value)}
              />
            </div>
            <div>
              <label className="miuix-label">{lang === 'zh' ? '选择域名' : 'Domain'}</label>
              <select className="miuix-select" value={newDomain} onChange={(e) => setNewDomain(e.target.value)}>
                {(openSettings?.domains || []).map((d) => (
                  <option key={d} value={d}>@{d}</option>
                ))}
              </select>
            </div>
            {createNeedsTurnstile && (
              <TurnstileWidget
                siteKey={openSettings?.cfTurnstileSiteKey}
                theme={isDarkNow ? 'dark' : 'light'}
                resetKey={createCfResetKey}
                onToken={setCreateCfToken}
              />
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setCreateOpen(false)}>
                {lang === 'zh' ? '取消' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="miuix-btn miuix-btn-dark"
                disabled={creating || (createNeedsTurnstile && !createCfToken)}
              >
                {creating ? '...' : lang === 'zh' ? '创建邮箱' : 'Create'}
              </button>
            </div>
          </form>
        )}
      </MiuixDialog>

      {/* Login Mailbox Modal */}
      <MiuixDialog open={loginOpen} title={lang === 'zh' ? '登录已有邮箱' : 'Sign In Mailbox'} onClose={() => setLoginOpen(false)}>
        <form onSubmit={handleLoginMailbox} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="miuix-segmented" style={{ alignSelf: 'flex-start' }}>
            <button type="button" className={`miuix-segmented-btn ${loginMode === 'password' ? 'active' : ''}`} onClick={() => setLoginMode('password')}>
              {lang === 'zh' ? '邮箱密码' : 'Password'}
            </button>
            <button type="button" className={`miuix-segmented-btn ${loginMode === 'jwt' ? 'active' : ''}`} onClick={() => setLoginMode('jwt')}>
              JWT Token
            </button>
          </div>
          {loginMode === 'password' ? (
            <>
              <input className="miuix-input" type="email" required placeholder="address@domain.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
              <input className="miuix-input" type="password" required placeholder={lang === 'zh' ? '邮箱密码' : 'Password'} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
              {passwordLoginNeedsTurnstile && (
                <TurnstileWidget
                  siteKey={openSettings?.cfTurnstileSiteKey}
                  theme={isDarkNow ? 'dark' : 'light'}
                  resetKey={loginCfResetKey}
                  onToken={setLoginCfToken}
                />
              )}
            </>
          ) : (
            <textarea className="miuix-textarea" style={{ minHeight: 90 }} required placeholder="JWT Token" value={loginJwt} onChange={(e) => setLoginJwt(e.target.value)} />
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setLoginOpen(false)}>
              {lang === 'zh' ? '取消' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="miuix-btn miuix-btn-dark"
              disabled={loginMode === 'password' && passwordLoginNeedsTurnstile && !loginCfToken}
            >
              {lang === 'zh' ? '登录' : 'Sign In'}
            </button>
          </div>
        </form>
      </MiuixDialog>

      {toast && <div className="miuix-toast">{toast}</div>}
    </div>
  );
}
