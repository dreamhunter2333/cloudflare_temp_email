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
import { buildForwardDraft, buildReplyDraft, parseRawMail } from './lib/mail';
import type {
  AppRoute,
  BoundAddress,
  ComposeDraft,
  Lang,
  MailboxSettings,
  MainTab,
  OpenSettings,
  ParsedMail,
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
  THEME: 'miuix_mail_theme',
  LANG: 'miuix_mail_lang',
};

const PAGE_SIZE = 50;
const AUTO_REFRESH_SECONDS = 30;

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

  const [draft, setDraft] = useState<ComposeDraft>({
    fromName: '',
    toName: '',
    toMail: '',
    subject: '',
    content: '',
    isHtml: false,
    inReplyTo: '',
    references: '',
  });

  // Popover & Modals
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newPrefix, setNewPrefix] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [creating, setCreating] = useState(false);
  const [createdInfo, setCreatedInfo] = useState<{ address: string; password?: string } | null>(null);

  const [loginOpen, setLoginOpen] = useState(false);
  const [loginMode, setLoginMode] = useState<'password' | 'jwt'>('password');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginJwt, setLoginJwt] = useState('');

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

  const persistMailbox = useCallback((entry: SavedMailbox) => {
    setSavedMailboxes((prev) => {
      const filtered = prev.filter((item) => item.address !== entry.address);
      const next = [entry, ...filtered].slice(0, 20);
      localStorage.setItem(STORAGE.MAILBOXES, JSON.stringify(next));
      return next;
    });
  }, []);

  // Load Open Settings + User Open Settings
  const loadOpenSettings = useCallback(async () => {
    try {
      const data = await tempMailApi.getOpenSettings(apiCfg);
      setOpenSettings(data);
      const domains = data.defaultDomains?.length ? data.defaultDomains : data.domains;
      if (domains?.length) {
        setNewDomain((prev) => (prev && domains.includes(prev) ? prev : domains[0]));
      }
      document.title = (import.meta.env.VITE_APP_TITLE as string | undefined) || data.title || 'Miuix Mail';
      if (!data.disableUserSystem) {
        tempMailApi.getUserOpenSettings(apiCfg).then(setUserOpenSettings).catch(() => {});
      }
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Failed to load server settings');
    }
  }, [apiCfg, showToast]);

  const isAggregatedMode = Boolean(userSettings?.user_email && inboxScope === 'aggregated');
  const hasInboxContext = isAggregatedMode || Boolean(mailboxSettings?.address);

  // Load User Settings & Bound Addresses
  const loadUser = useCallback(async () => {
    if (!userJwt) {
      setUserSettings(null);
      setBoundAddresses([]);
      return;
    }
    try {
      const u = await tempMailApi.getUserSettings(apiCfg);
      setUserSettings(u);
      const nextToken = u.new_user_token || userJwt;
      const nextAccess = u.access_token || apiCfg.userAccessToken;
      if (u.new_user_token) {
        setUserJwt(u.new_user_token);
        localStorage.setItem(STORAGE.USER_JWT, u.new_user_token);
      }
      const bound = await tempMailApi.listBoundAddresses(
        { ...apiCfg, userJwt: nextToken, userAccessToken: nextAccess },
        100,
        0,
      );
      setBoundAddresses(bound.results || []);
    } catch {
      setUserSettings(null);
      setBoundAddresses([]);
    }
  }, [apiCfg, userJwt]);

  // Load Active Mailbox & Mails (page 1 = 50 items; silent mode merges top page preserving loaded older pages)
  const loadMailbox = useCallback(
    async (opts?: { silent?: boolean }) => {
      const silent = Boolean(opts?.silent);
      if (isAggregatedMode) {
        if (!silent) setLoadingMails(true);
        try {
          const mailsRes = await tempMailApi.listUserMails(apiCfg, PAGE_SIZE, 0);
          const parsedList = await Promise.all((mailsRes.results || []).map(parseRawMail));
          const total = typeof mailsRes.count === 'number' && mailsRes.count > 0 ? mailsRes.count : parsedList.length;
          setMailTotalCount(total);
          if (!silent) setMailsExhausted(parsedList.length < PAGE_SIZE);
          setMails((prev) => {
            if (!silent || prev.length <= PAGE_SIZE) return parsedList;
            const seen = new Set(parsedList.map((m) => String(m.id)));
            return [...parsedList, ...prev.filter((m) => !seen.has(String(m.id)))];
          });
          setRefreshCountdown(AUTO_REFRESH_SECONDS);
        } catch (e: unknown) {
          if (!silent) showToast(e instanceof Error ? e.message : 'Failed to load aggregated inbox');
        } finally {
          if (!silent) setLoadingMails(false);
        }
        return;
      }

      if (!jwt) {
        setMailboxSettings(null);
        setMails([]);
        setMailTotalCount(0);
        setMailsExhausted(true);
        return;
      }
      if (!silent) setLoadingMails(true);
      try {
        const [settingsRes, mailsRes] = await Promise.all([
          tempMailApi.getMailboxSettings(apiCfg),
          tempMailApi.listMails(apiCfg, PAGE_SIZE, 0),
        ]);
        setMailboxSettings(settingsRes);
        if (settingsRes.new_address_token) {
          setJwt(settingsRes.new_address_token);
          localStorage.setItem(STORAGE.JWT, settingsRes.new_address_token);
        }
        const parsedList = await Promise.all((mailsRes.results || []).map(parseRawMail));
        const total = typeof mailsRes.count === 'number' && mailsRes.count > 0 ? mailsRes.count : parsedList.length;
        setMailTotalCount(total);
        if (!silent) setMailsExhausted(parsedList.length < PAGE_SIZE);
        setMails((prev) => {
          if (!silent || prev.length <= PAGE_SIZE) return parsedList;
          const seen = new Set(parsedList.map((m) => String(m.id)));
          return [...parsedList, ...prev.filter((m) => !seen.has(String(m.id)))];
        });
        setRefreshCountdown(AUTO_REFRESH_SECONDS);
      } catch (e: unknown) {
        if (!silent) showToast(e instanceof Error ? e.message : 'Failed to load mailbox');
      } finally {
        if (!silent) setLoadingMails(false);
      }
    },
    [apiCfg, jwt, isAggregatedMode, showToast],
  );

  const loadMoreMails = useCallback(async () => {
    if (loadingMoreMails || loadingMails) return;
    setLoadingMoreMails(true);
    try {
      const offset = mails.length;
      const mailsRes = isAggregatedMode
        ? await tempMailApi.listUserMails(apiCfg, PAGE_SIZE, offset)
        : await tempMailApi.listMails(apiCfg, PAGE_SIZE, offset);
      const parsedMore = await Promise.all((mailsRes.results || []).map(parseRawMail));
      // Backend returns count: 0 when offset > 0 to avoid extra COUNT(*) queries; never overwrite total with 0
      if (typeof mailsRes.count === 'number' && mailsRes.count > 0) {
        setMailTotalCount(mailsRes.count);
      }
      if (parsedMore.length < PAGE_SIZE) {
        setMailsExhausted(true);
      }
      setMails((prev) => {
        const seen = new Set(prev.map((m) => String(m.id)));
        const appended = parsedMore.filter((m) => !seen.has(String(m.id)));
        if (appended.length === 0) setMailsExhausted(true);
        return [...prev, ...appended];
      });
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Failed to load more mails');
    } finally {
      setLoadingMoreMails(false);
    }
  }, [apiCfg, isAggregatedMode, loadingMails, loadingMoreMails, mails.length, showToast]);

  const parseSendboxRows = (rows: SendboxItem[]): SendboxItem[] =>
    rows.map((row) => {
      try {
        return { ...row, parsed: JSON.parse(row.raw) };
      } catch {
        return row;
      }
    });

  const loadSendbox = useCallback(async () => {
    if (isAggregatedMode) {
      setLoadingSendbox(true);
      try {
        const res = await tempMailApi.listUserSendbox(apiCfg, PAGE_SIZE, 0);
        const list = parseSendboxRows(res.results || []);
        setSendbox(list);
        setSendboxTotalCount(typeof res.count === 'number' && res.count > 0 ? res.count : list.length);
        setSendboxExhausted(list.length < PAGE_SIZE);
      } catch (e: unknown) {
        showToast(e instanceof Error ? e.message : 'Failed to load sendbox');
      } finally {
        setLoadingSendbox(false);
      }
      return;
    }

    if (!jwt) {
      setSendbox([]);
      setSendboxTotalCount(0);
      setSendboxExhausted(true);
      return;
    }
    setLoadingSendbox(true);
    try {
      const res = await tempMailApi.listSendbox(apiCfg, PAGE_SIZE, 0);
      const list = parseSendboxRows(res.results || []);
      setSendbox(list);
      setSendboxTotalCount(typeof res.count === 'number' && res.count > 0 ? res.count : list.length);
      setSendboxExhausted(list.length < PAGE_SIZE);
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Failed to load sendbox');
    } finally {
      setLoadingSendbox(false);
    }
  }, [apiCfg, jwt, isAggregatedMode, showToast]);

  const loadMoreSendbox = useCallback(async () => {
    if (loadingMoreSendbox || loadingSendbox) return;
    setLoadingMoreSendbox(true);
    try {
      const offset = sendbox.length;
      const res = isAggregatedMode
        ? await tempMailApi.listUserSendbox(apiCfg, PAGE_SIZE, offset)
        : await tempMailApi.listSendbox(apiCfg, PAGE_SIZE, offset);
      const more = parseSendboxRows(res.results || []);
      if (typeof res.count === 'number' && res.count > 0) {
        setSendboxTotalCount(res.count);
      }
      if (more.length < PAGE_SIZE) {
        setSendboxExhausted(true);
      }
      setSendbox((prev) => {
        const seen = new Set(prev.map((x) => String(x.id)));
        const appended = more.filter((x) => !seen.has(String(x.id)));
        if (appended.length === 0) setSendboxExhausted(true);
        return [...prev, ...appended];
      });
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Failed to load more sent items');
    } finally {
      setLoadingMoreSendbox(false);
    }
  }, [apiCfg, isAggregatedMode, loadingMoreSendbox, loadingSendbox, sendbox.length, showToast]);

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

  // 30s Auto-refresh countdown (matching upstream MailBox.vue)
  useEffect(() => {
    if (route !== 'main' || tab !== 'inbox' || (!jwt && !isAggregatedMode) || !autoRefresh) {
      setRefreshCountdown(AUTO_REFRESH_SECONDS);
      return;
    }
    const id = setInterval(() => {
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          void loadMailbox({ silent: true });
          return AUTO_REFRESH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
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

  const selectedMail = useMemo(
    () => mails.find((m) => m.id === selectedMailId) || null,
    [mails, selectedMailId],
  );

  const unreadCount = useMemo(() => mails.filter((m) => m.isUnread).length, [mails]);

  const localOnlyMailboxes = useMemo(() => {
    const boundSet = new Set(boundAddresses.map((b) => b.name.toLowerCase()));
    return savedMailboxes.filter((m) => !boundSet.has(m.address.toLowerCase()));
  }, [savedMailboxes, boundAddresses]);

  const switchToMailbox = useCallback(
    (nextJwt: string, address: string, password?: string) => {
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
      setSelectedMailId(null);
      setSwitcherOpen(false);
      navigateRoute('main');
      setTab('inbox');
    },
    [persistMailbox, navigateRoute],
  );

  const enterAggregatedInbox = useCallback(() => {
    if (!userSettings?.user_email) return;
    setInboxScope('aggregated');
    localStorage.setItem(STORAGE.INBOX_SCOPE, 'aggregated');
    setSelectedMailId(null);
    setSwitcherOpen(false);
    navigateRoute('main');
    setTab('inbox');
  }, [userSettings?.user_email, navigateRoute]);

  const ensureMailboxForCompose = useCallback(
    async (preferredAddress?: string): Promise<boolean> => {
      if (
        !preferredAddress &&
        mailboxSettings?.address &&
        jwt &&
        !isAggregatedMode
      ) {
        return true;
      }
      if (
        preferredAddress &&
        mailboxSettings?.address?.toLowerCase() === preferredAddress.toLowerCase() &&
        jwt
      ) {
        return true;
      }
      const targetBound =
        (preferredAddress
          ? boundAddresses.find((b) => b.name.toLowerCase() === preferredAddress.toLowerCase())
          : undefined) || boundAddresses[0];
      if (targetBound) {
        try {
          const res = await tempMailApi.getBoundAddressJwt(apiCfg, targetBound.id);
          const nextCfg = { ...apiCfg, jwt: res.jwt };
          const settingsRes = await tempMailApi.getMailboxSettings(nextCfg);
          setJwt(res.jwt);
          localStorage.setItem(STORAGE.JWT, res.jwt);
          setMailboxSettings(settingsRes);
          persistMailbox({
            address: targetBound.name,
            jwt: res.jwt,
            createdAt: new Date().toISOString(),
          });
          return true;
        } catch (err: unknown) {
          showToast(err instanceof Error ? err.message : 'Failed to open mailbox');
          return false;
        }
      }
      if (mailboxSettings?.address && jwt) return true;
      showToast(lang === 'zh' ? '请先选择一个可用邮箱再发信' : 'Select a mailbox before composing');
      return false;
    },
    [mailboxSettings?.address, jwt, isAggregatedMode, boundAddresses, apiCfg, persistMailbox, showToast, lang],
  );

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating || !newDomain) return;
    setCreating(true);
    try {
      const res = await tempMailApi.createAddress(apiCfg, {
        name: newPrefix.trim() || undefined,
        domain: newDomain,
      });
      switchToMailbox(res.jwt, res.address, res.password);
      setNewPrefix('');
      if (res.password) {
        setCreatedInfo({ address: res.address, password: res.password });
      } else {
        setCreateOpen(false);
        showToast(res.address);
      }
      if (userJwt) loadUser();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Create failed');
    } finally {
      setCreating(false);
    }
  };

  const handleLoginMailbox = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (loginMode === 'jwt') {
        const clean = loginJwt.trim();
        if (!clean) return;
        setJwt(clean);
        localStorage.setItem(STORAGE.JWT, clean);
        setLoginOpen(false);
        setLoginJwt('');
        setSelectedMailId(null);
        setTab('inbox');
        return;
      }
      const res = await tempMailApi.loginAddress(apiCfg, loginEmail.trim(), loginPassword);
      switchToMailbox(res.jwt, res.address, loginPassword);
      setLoginOpen(false);
      setLoginEmail('');
      setLoginPassword('');
      showToast(res.address);
    } catch (err: unknown) {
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
    try {
      if (isAggregatedMode) {
        await tempMailApi.deleteUserMail(apiCfg, mail.id);
      } else {
        await tempMailApi.deleteMail(apiCfg, mail.id);
      }
      setMails((prev) => prev.filter((m) => m.id !== mail.id));
      setMailTotalCount((c) => Math.max(0, c - 1));
      if (selectedMailId === mail.id) setSelectedMailId(null);
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const handleToggleUnread = async (mail: ParsedMail) => {
    try {
      const next = !mail.isUnread;
      await tempMailApi.setMailReadStatus(apiCfg, mail.id, next);
      setMails((prev) => prev.map((m) => (m.id === mail.id ? { ...m, isUnread: next } : m)));
    } catch (e: unknown) {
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
                                try {
                                  const res = await tempMailApi.getBoundAddressJwt(apiCfg, b.id);
                                  switchToMailbox(res.jwt, b.name);
                                } catch (err: unknown) {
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
            onClick={async () => {
              if (await ensureMailboxForCompose()) {
                setTab('compose');
                setMobileMenuOpen(false);
              }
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
                  : lang === 'zh' ? '暂无发件记录' : 'No sent messages yet'}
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
                              padding: '1px 7px',
                              fontSize: 11.5,
                              fontWeight: 500,
                              maxWidth: 145,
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
              onReply={async (mail) => {
                if (await ensureMailboxForCompose(mail.address)) {
                  setDraft(buildReplyDraft(mail));
                  setTab('compose');
                }
              }}
              onForward={async (mail) => {
                if (await ensureMailboxForCompose(mail.address)) {
                  setDraft(buildForwardDraft(mail));
                  setTab('compose');
                }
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

        {tab === 'compose' && mailboxSettings?.address && (
          <ComposeView
            lang={lang}
            apiCfg={apiCfg}
            address={mailboxSettings.address}
            sendBalance={mailboxSettings.send_balance}
            draft={draft}
            onChangeDraft={setDraft}
            onSent={() => {
              setTab('sendbox');
              loadSendbox();
            }}
            onToast={showToast}
          />
        )}

        {tab === 'sendbox' && (
          selectedSendboxItem ? (
            <SendboxView
              item={selectedSendboxItem}
              lang={lang}
              enableDelete={!isAggregatedMode && Boolean(openSettings?.enableUserDeleteEmail)}
              onClose={() => setSelectedSendboxId(null)}
              onDelete={async (id) => {
                try {
                  await tempMailApi.deleteSendboxItem(apiCfg, id);
                  setSendbox((prev) => prev.filter((item) => item.id !== id));
                  setSendboxTotalCount((c) => Math.max(0, c - 1));
                  if (selectedSendboxId === id) setSelectedSendboxId(null);
                } catch (e: unknown) {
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
            userSettings={userSettings}
            userOpenSettings={userOpenSettings}
            currentAddress={mailboxSettings?.address || ''}
            onLoggedIn={(nextUserJwt) => {
              setUserJwt(nextUserJwt);
              localStorage.setItem(STORAGE.USER_JWT, nextUserJwt);
            }}
            onLogout={() => {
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
            onSaveConnection={(base, auth) => {
              setApiBase(base);
              setSiteAuth(auth);
              localStorage.setItem(STORAGE.API_BASE, base);
              localStorage.setItem(STORAGE.SITE_AUTH, auth);
              showToast(lang === 'zh' ? '连接设置已保存' : 'Saved');
            }}
            onClearInbox={async () => {
              if (!window.confirm(lang === 'zh' ? '确定清空收件箱？' : 'Clear inbox?')) return;
              await tempMailApi.clearInbox(apiCfg);
              setMails([]);
              setSelectedMailId(null);
              showToast(lang === 'zh' ? '收件箱已清空' : 'Inbox cleared');
            }}
            onClearSent={async () => {
              if (!window.confirm(lang === 'zh' ? '确定清空发件箱？' : 'Clear sent items?')) return;
              await tempMailApi.clearSentItems(apiCfg);
              setSendbox([]);
              showToast(lang === 'zh' ? '发件箱已清空' : 'Sent cleared');
            }}
            onDeleteMailbox={async () => {
              if (!window.confirm(lang === 'zh' ? '确定永久删除当前邮箱？' : 'Permanently delete mailbox?')) return;
              await tempMailApi.deleteAddress(apiCfg);
              const current = mailboxSettings?.address;
              setJwt('');
              localStorage.removeItem(STORAGE.JWT);
              if (current) {
                setSavedMailboxes((prev) => {
                  const next = prev.filter((i) => i.address !== current);
                  localStorage.setItem(STORAGE.MAILBOXES, JSON.stringify(next));
                  return next;
                });
              }
              setMailboxSettings(null);
              setMails([]);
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
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setCreateOpen(false)}>
                {lang === 'zh' ? '取消' : 'Cancel'}
              </button>
              <button type="submit" className="miuix-btn miuix-btn-dark" disabled={creating}>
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
            </>
          ) : (
            <textarea className="miuix-textarea" style={{ minHeight: 90 }} required placeholder="JWT Token" value={loginJwt} onChange={(e) => setLoginJwt(e.target.value)} />
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setLoginOpen(false)}>
              {lang === 'zh' ? '取消' : 'Cancel'}
            </button>
            <button type="submit" className="miuix-btn miuix-btn-dark">
              {lang === 'zh' ? '登录' : 'Sign In'}
            </button>
          </div>
        </form>
      </MiuixDialog>

      {toast && <div className="miuix-toast">{toast}</div>}
    </div>
  );
}
