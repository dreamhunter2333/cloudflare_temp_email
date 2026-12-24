import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  BarChart3,
  Copy,
  Database,
  ExternalLink,
  Inbox,
  KeyRound,
  Link2,
  LogOut,
  Mail,
  Menu,
  Moon,
  PenSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  Sun,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react';
import type { ApiClientConfig } from '../lib/api';
import { tempMailApi } from '../lib/api';
import { normalizeSendboxItem, parseRawMail } from '../lib/mail';
import type {
  AdminAddressRow,
  AdminSenderRow,
  AdminStatistics,
  AdminTab,
  AdminUserRow,
  Lang,
  OpenSettings,
  ParsedMail,
  SendboxItem,
} from '../lib/types';
import { MailReader } from './MailReader';
import { MiuixCard, MiuixDialog, MiuixSwitch } from './MiuixUI';
import { SendboxView } from './SendboxView';
import { TurnstileWidget } from './TurnstileWidget';

const ADMIN_MAIL_PAGE_SIZE = 50;
const ADMIN_SENDER_PAGE_SIZE = 50;
const ADMIN_USER_PAGE_SIZE = 30;

function shortDate(dateStr: string): string {
  if (!dateStr) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (m) return `${m[1]}/${Number(m[2])}/${Number(m[3])}`;
  return dateStr.slice(0, 10);
}

function MiniBarChart({
  title,
  points,
  color,
}: {
  title: string;
  points: { day: string; count: number }[];
  color: string;
}) {
  const max = Math.max(1, ...points.map((p) => p.count));
  const total = points.reduce((s, p) => s + p.count, 0);
  return (
    <MiuixCard padded>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>{title}</span>
        <span className="miuix-tabular" style={{ fontSize: 12.5, color: 'var(--miuix-on-surface-summary)' }}>
          7d: {total}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 110 }}>
        {points.map((pt) => {
          const pct = Math.max(6, Math.round((pt.count / max) * 100));
          return (
            <div key={pt.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <span className="miuix-tabular" style={{ fontSize: 11, color: 'var(--miuix-on-surface-summary)' }}>
                {pt.count}
              </span>
              <div
                style={{
                  width: '100%',
                  maxWidth: 32,
                  height: `${pct}%`,
                  minHeight: 4,
                  borderRadius: 6,
                  background: color,
                  opacity: pt.count > 0 ? 0.9 : 0.2,
                }}
              />
              <span className="miuix-tabular" style={{ fontSize: 11, color: 'var(--miuix-on-surface-variant)' }}>
                {pt.day.slice(5)}
              </span>
            </div>
          );
        })}
      </div>
    </MiuixCard>
  );
}

export function AdminConsoleView({
  lang,
  apiCfg,
  openSettings,
  isUserAdmin,
  isDark = false,
  onCycleTheme,
  onAdminAuthenticated,
  onAdminLogout,
  onBackToMail,
  onEnterMailbox,
  onToast,
}: {
  lang: Lang;
  apiCfg: ApiClientConfig;
  openSettings: OpenSettings | null;
  isUserAdmin: boolean;
  isDark?: boolean;
  onCycleTheme?: () => void;
  onAdminAuthenticated: (password: string) => void;
  onAdminLogout: () => void;
  onBackToMail: () => void;
  onEnterMailbox: (jwt: string, address: string) => void;
  onToast: (msg: string) => void;
}) {
  const hasAdminAccess = Boolean(apiCfg.adminAuth || isUserAdmin || openSettings?.disableAdminPasswordCheck);
  const adminLoginNeedsTurnstile = Boolean(openSettings?.enableGlobalTurnstileCheck && openSettings?.cfTurnstileSiteKey);

  const [adminPassInput, setAdminPassInput] = useState('');
  const [adminCfToken, setAdminCfToken] = useState('');
  const [adminCfResetKey, setAdminCfResetKey] = useState(0);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unknownOnly, setUnknownOnly] = useState(false);

  // Overview
  const [stats, setStats] = useState<AdminStatistics | null>(null);

  // Addresses
  const [addresses, setAddresses] = useState<AdminAddressRow[]>([]);
  const [addressCount, setAddressCount] = useState(0);
  const [addrQuery, setAddrQuery] = useState('');
  const [addrPage, setAddrPage] = useState(0);
  const [createAddrOpen, setCreateAddrOpen] = useState(false);
  const [newAddrName, setNewAddrName] = useState('');
  const [newAddrDomain, setNewAddrDomain] = useState(openSettings?.domains?.[0] || '');
  const [resetPassAddr, setResetPassAddr] = useState<AdminAddressRow | null>(null);
  const [resetPassVal, setResetPassVal] = useState('');
  const [credentialInfo, setCredentialInfo] = useState<{ address: string; jwt: string } | null>(null);
  const [loadingCredId, setLoadingCredId] = useState<number | null>(null);

  // Mails (unified 3-pane workspace)
  const [mails, setMails] = useState<ParsedMail[]>([]);
  const [mailCount, setMailCount] = useState(0);
  const [mailsExhausted, setMailsExhausted] = useState(false);
  const [loadingMoreMails, setLoadingMoreMails] = useState(false);
  const [mailAddrFilter, setMailAddrFilter] = useState('');
  const [selectedMailId, setSelectedMailId] = useState<number | string | null>(null);

  // Sendbox + Admin Send (unified 3-pane workspace)
  const [sendbox, setSendbox] = useState<SendboxItem[]>([]);
  const [sendboxCount, setSendboxCount] = useState(0);
  const [sendboxExhausted, setSendboxExhausted] = useState(false);
  const [loadingMoreSendbox, setLoadingMoreSendbox] = useState(false);
  const [sendboxSearch, setSendboxSearch] = useState('');
  const [selectedSendboxId, setSelectedSendboxId] = useState<number | string | null>(null);
  const [adminComposeOpen, setAdminComposeOpen] = useState(false);
  const [adminSendForm, setAdminSendForm] = useState({
    from_name: '',
    from_mail: '',
    to_name: '',
    to_mail: '',
    subject: '',
    content: '',
    is_html: false,
  });

  // Senders
  const [senders, setSenders] = useState<AdminSenderRow[]>([]);
  const [senderCount, setSenderCount] = useState(0);
  const [senderPage, setSenderPage] = useState(0);
  const [editSender, setEditSender] = useState<AdminSenderRow | null>(null);
  const [editSenderBalance, setEditSenderBalance] = useState(100);
  const [editSenderEnabled, setEditSenderEnabled] = useState(true);

  // Users
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [userQuery, setUserQuery] = useState('');
  const [userPage, setUserPage] = useState(0);
  const [roles, setRoles] = useState<{ role: string }[]>([]);
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [bindModalUser, setBindModalUser] = useState<AdminUserRow | null>(null);
  const [bindAddressInput, setBindAddressInput] = useState('');

  // System
  const [workerConfig, setWorkerConfig] = useState<Record<string, unknown> | null>(null);
  const [cleanType, setCleanType] = useState('mails');
  const [cleanDaysInput, setCleanDaysInput] = useState('30');

  const [loading, setLoading] = useState(false);
  const [sendingAdminMail, setSendingAdminMail] = useState(false);
  const [savingSenderQuota, setSavingSenderQuota] = useState(false);
  const adminComposeModalIdRef = useRef(0);
  const editSenderModalIdRef = useRef(0);

  const apiCfgRef = useRef(apiCfg);
  apiCfgRef.current = apiCfg;
  const reqGenRef = useRef(0);
  const mailsMoreOpRef = useRef(0);
  const sendboxMoreOpRef = useRef(0);
  const mailOffsetRef = useRef(0);
  const sendboxOffsetRef = useRef(0);
  const adminSessionKey = `${apiCfg.apiBase}|${apiCfg.siteAuth}|${apiCfg.adminAuth}|${apiCfg.userJwt}|${apiCfg.lang}`;

  const selectTab = useCallback((next: AdminTab) => {
    setTab(next);
    setMobileMenuOpen(false);
  }, []);

  const currentTabTitle = useMemo(() => {
    if (tab === 'mails') {
      return unknownOnly ? (lang === 'zh' ? '未建地址邮件' : 'Unknown Mails') : lang === 'zh' ? '全部收件' : 'All Mails';
    }
    if (tab === 'sendbox') return lang === 'zh' ? '全局发件箱' : 'All Sent';
    if (tab === 'addresses') return lang === 'zh' ? '邮箱地址' : 'Addresses';
    if (tab === 'senders') return lang === 'zh' ? '发件额度' : 'Send Quotas';
    if (tab === 'users') return lang === 'zh' ? '用户管理' : 'Users';
    if (tab === 'system') return lang === 'zh' ? '系统与维护' : 'System';
    return lang === 'zh' ? '数据概览' : 'Overview';
  }, [tab, unknownOnly, lang]);

  useEffect(() => {
    if (openSettings?.domains?.length && !newAddrDomain) {
      setNewAddrDomain(openSettings.domains[0]);
    }
  }, [openSettings?.domains, newAddrDomain]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPassInput.trim() || loggingIn) return;
    if (adminLoginNeedsTurnstile && !adminCfToken) {
      onToast(lang === 'zh' ? '请先完成人机验证' : 'Please complete the Turnstile verification');
      return;
    }
    setLoggingIn(true);
    try {
      await tempMailApi.verifyAdminLogin(
        apiCfgRef.current,
        adminPassInput,
        adminLoginNeedsTurnstile ? adminCfToken : undefined,
      );
      onAdminAuthenticated(adminPassInput);
      setAdminPassInput('');
      setAdminCfToken('');
      onToast(lang === 'zh' ? '管理员认证成功' : 'Admin authenticated');
    } catch (err: unknown) {
      if (adminLoginNeedsTurnstile) {
        setAdminCfToken('');
        setAdminCfResetKey((k) => k + 1);
      }
      onToast(err instanceof Error ? err.message : 'Invalid admin password');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleShowCredential = async (row: AdminAddressRow) => {
    setLoadingCredId(row.id);
    try {
      const res = await tempMailApi.adminShowAddressJwt(apiCfgRef.current, row.id);
      setCredentialInfo({ address: row.name, jwt: res.jwt });
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Failed to fetch credential');
    } finally {
      setLoadingCredId(null);
    }
  };

  const loadTabData = useCallback(async () => {
    if (!hasAdminAccess) return;
    const gen = ++reqGenRef.current;
    // Release any in-flight pagination busy flags superseded by this refresh/tab switch
    mailsMoreOpRef.current += 1;
    sendboxMoreOpRef.current += 1;
    setLoadingMoreMails(false);
    setLoadingMoreSendbox(false);
    const cfg = apiCfgRef.current;
    setLoading(true);
    try {
      if (tab === 'overview') {
        const res = await tempMailApi.getAdminStatistics(cfg, 7);
        if (gen !== reqGenRef.current) return;
        setStats(res);
      } else if (tab === 'addresses') {
        const res = await tempMailApi.adminListAddresses(cfg, 20, addrPage * 20, addrQuery.trim());
        if (gen !== reqGenRef.current) return;
        setAddresses(res.results || []);
        if (addrPage === 0 || (typeof res.count === 'number' && res.count > 0)) {
          setAddressCount(res.count || 0);
        }
      } else if (tab === 'mails') {
        const res = await tempMailApi.adminListMails(cfg, ADMIN_MAIL_PAGE_SIZE, 0, mailAddrFilter.trim(), unknownOnly);
        const rawResults = res.results || [];
        const parsed = await Promise.all(rawResults.map(parseRawMail));
        if (gen !== reqGenRef.current) return;
        mailOffsetRef.current = rawResults.length;
        setMails(parsed);
        setMailCount(typeof res.count === 'number' && res.count > 0 ? res.count : parsed.length);
        setMailsExhausted(rawResults.length < ADMIN_MAIL_PAGE_SIZE);
      } else if (tab === 'sendbox') {
        const res = await tempMailApi.adminListSendbox(cfg, ADMIN_MAIL_PAGE_SIZE, 0);
        const rawResults = res.results || [];
        const list = rawResults.map(normalizeSendboxItem);
        if (gen !== reqGenRef.current) return;
        sendboxOffsetRef.current = rawResults.length;
        setSendbox(list);
        setSendboxCount(typeof res.count === 'number' && res.count > 0 ? res.count : list.length);
        setSendboxExhausted(rawResults.length < ADMIN_MAIL_PAGE_SIZE);
      } else if (tab === 'senders') {
        const res = await tempMailApi.adminListSenders(
          cfg,
          ADMIN_SENDER_PAGE_SIZE,
          senderPage * ADMIN_SENDER_PAGE_SIZE,
        );
        if (gen !== reqGenRef.current) return;
        setSenders(res.results || []);
        if (senderPage === 0 || (typeof res.count === 'number' && res.count > 0)) {
          setSenderCount(res.count || 0);
        }
      } else if (tab === 'users') {
        const [uRes, rRes] = await Promise.all([
          tempMailApi.adminListUsers(cfg, ADMIN_USER_PAGE_SIZE, userPage * ADMIN_USER_PAGE_SIZE, userQuery.trim()),
          tempMailApi.adminGetRoles(cfg).catch(() => []),
        ]);
        if (gen !== reqGenRef.current) return;
        setUsers(uRes.results || []);
        if (userPage === 0 || (typeof uRes.count === 'number' && uRes.count > 0)) {
          setUserCount(uRes.count || 0);
        }
        setRoles(rRes || []);
      } else if (tab === 'system') {
        const runtimeCfg = await tempMailApi.adminGetWorkerConfig(cfg);
        if (gen !== reqGenRef.current) return;
        setWorkerConfig(runtimeCfg);
      }
    } catch (err: unknown) {
      if (gen !== reqGenRef.current) return;
      onToast(err instanceof Error ? err.message : 'Admin request failed');
    } finally {
      if (gen === reqGenRef.current) {
        setLoading(false);
      }
    }
  }, [
    hasAdminAccess,
    adminSessionKey,
    tab,
    addrPage,
    addrQuery,
    mailAddrFilter,
    unknownOnly,
    senderPage,
    userPage,
    userQuery,
    onToast,
  ]);

  const loadMoreAdminMails = useCallback(async () => {
    if (loadingMoreMails || loading) return;
    const gen = reqGenRef.current;
    const moreOp = ++mailsMoreOpRef.current;
    const cfg = apiCfgRef.current;
    setLoadingMoreMails(true);
    try {
      const res = await tempMailApi.adminListMails(
        cfg,
        ADMIN_MAIL_PAGE_SIZE,
        mailOffsetRef.current,
        mailAddrFilter.trim(),
        unknownOnly,
      );
      const rawMore = res.results || [];
      const parsedMore = await Promise.all(rawMore.map(parseRawMail));
      if (gen !== reqGenRef.current) return;
      mailOffsetRef.current += rawMore.length;
      if (typeof res.count === 'number' && res.count > 0) setMailCount(res.count);
      if (rawMore.length < ADMIN_MAIL_PAGE_SIZE) setMailsExhausted(true);
      setMails((prev) => {
        const seen = new Set(prev.map((m) => String(m.id)));
        const appended = parsedMore.filter((m) => !seen.has(String(m.id)));
        if (appended.length === 0) setMailsExhausted(true);
        return [...prev, ...appended];
      });
    } catch (err: unknown) {
      if (gen !== reqGenRef.current) return;
      onToast(err instanceof Error ? err.message : 'Failed to load more mails');
    } finally {
      if (moreOp === mailsMoreOpRef.current) {
        setLoadingMoreMails(false);
      }
    }
  }, [loading, loadingMoreMails, mailAddrFilter, onToast, unknownOnly]);

  const loadMoreAdminSendbox = useCallback(async () => {
    if (loadingMoreSendbox || loading) return;
    const gen = reqGenRef.current;
    const moreOp = ++sendboxMoreOpRef.current;
    const cfg = apiCfgRef.current;
    setLoadingMoreSendbox(true);
    try {
      const res = await tempMailApi.adminListSendbox(cfg, ADMIN_MAIL_PAGE_SIZE, sendboxOffsetRef.current);
      const rawMore = res.results || [];
      const more = rawMore.map(normalizeSendboxItem);
      if (gen !== reqGenRef.current) return;
      sendboxOffsetRef.current += rawMore.length;
      if (typeof res.count === 'number' && res.count > 0) setSendboxCount(res.count);
      if (rawMore.length < ADMIN_MAIL_PAGE_SIZE) setSendboxExhausted(true);
      setSendbox((prev) => {
        const seen = new Set(prev.map((x) => String(x.id)));
        const appended = more.filter((x) => !seen.has(String(x.id)));
        if (appended.length === 0) setSendboxExhausted(true);
        return [...prev, ...appended];
      });
    } catch (err: unknown) {
      if (gen !== reqGenRef.current) return;
      onToast(err instanceof Error ? err.message : 'Failed to load more sent items');
    } finally {
      if (moreOp === sendboxMoreOpRef.current) {
        setLoadingMoreSendbox(false);
      }
    }
  }, [loading, loadingMoreSendbox, onToast]);

  const selectedMail = useMemo(
    () => mails.find((m) => m.id === selectedMailId) || null,
    [mails, selectedMailId],
  );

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

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  // Admin Login Gate
  if (!hasAdminAccess) {
    return (
      <div className="mail-shell" style={{ alignItems: 'center', justifyContent: 'center', background: 'var(--miuix-surface)' }}>
        <MiuixCard padded style={{ width: '100%', maxWidth: 420, margin: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div className="mail-avatar mail-avatar-lg">
              <Shield size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>{lang === 'zh' ? '管理员控制台登录' : 'Admin Console Login'}</h2>
              <p style={{ fontSize: 12, color: 'var(--miuix-on-surface-summary)' }}>/admin</p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="miuix-label">{lang === 'zh' ? '管理员密码 (ADMIN_PASSWORDS)' : 'Admin Password'}</label>
              <input
                className="miuix-input"
                type="password"
                autoComplete="current-password"
                required
                autoFocus
                placeholder="••••••••"
                value={adminPassInput}
                onChange={(e) => setAdminPassInput(e.target.value)}
              />
            </div>
            {adminLoginNeedsTurnstile && openSettings?.cfTurnstileSiteKey && (
              <TurnstileWidget
                siteKey={openSettings.cfTurnstileSiteKey}
                resetKey={adminCfResetKey}
                onToken={setAdminCfToken}
              />
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button type="button" className="miuix-btn miuix-btn-outline" style={{ flex: 1 }} onClick={onBackToMail}>
                <ArrowLeft size={14} />
                {lang === 'zh' ? '返回邮箱' : 'Back'}
              </button>
              <button
                type="submit"
                className="miuix-btn miuix-btn-dark"
                style={{ flex: 1 }}
                disabled={loggingIn || (adminLoginNeedsTurnstile && !adminCfToken)}
              >
                <KeyRound size={14} />
                {loggingIn ? '...' : lang === 'zh' ? '验证进入' : 'Sign In'}
              </button>
            </div>
          </form>
        </MiuixCard>
      </div>
    );
  }

  return (
    <div
      className="mail-shell"
      data-mobile-detail={
        (tab === 'mails' && Boolean(selectedMail)) ||
        (tab === 'sendbox' && Boolean(selectedSendboxItem)) ||
        (tab !== 'mails' && tab !== 'sendbox')
          ? 'true'
          : 'false'
      }
    >
      {/* Mobile Top Bar (< 820px) */}
      <div className="mobile-topbar">
        <button
          type="button"
          className="miuix-btn miuix-btn-ghost miuix-btn-icon"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label={lang === 'zh' ? '打开导航菜单' : 'Open navigation menu'}
        >
          <Menu size={18} />
        </button>
        <span style={{ fontWeight: 700, fontSize: 14.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
          {currentTabTitle}
        </span>
        <button
          type="button"
          className="miuix-btn miuix-btn-ghost miuix-btn-icon"
          onClick={loadTabData}
          disabled={loading}
          title={lang === 'zh' ? '刷新' : 'Refresh'}
        >
          <RefreshCw size={15} />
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

      {/* Admin Left Rail (100% unified with foreground .mail-sidebar) */}
      <aside className={`mail-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="mail-sidebar-head" style={{ borderBottom: '1px solid var(--miuix-divider)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
            <div className="mail-avatar">
              <Shield size={16} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {lang === 'zh' ? '管理控制台' : 'Admin Console'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {onCycleTheme && (
              <button type="button" className="miuix-btn miuix-btn-ghost miuix-btn-icon" onClick={onCycleTheme} title="Theme">
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            )}
            <button
              type="button"
              className="miuix-btn miuix-btn-ghost miuix-btn-icon"
              onClick={loadTabData}
              title={lang === 'zh' ? '刷新' : 'Refresh'}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* Primary Compose CTA matching foreground */}
        <div className="mail-compose-cta-wrap">
          <button
            type="button"
            className="mail-compose-cta"
            onClick={() => {
              setMobileMenuOpen(false);
              adminComposeModalIdRef.current += 1;
              setAdminComposeOpen(true);
            }}
          >
            <PenSquare size={16} />
            <span>{lang === 'zh' ? '管理员发信' : 'Admin Send'}</span>
          </button>
        </div>

        <div className="mail-sidebar-scroll">
          <div className="mail-nav-group-label">{lang === 'zh' ? '邮件管理' : 'Mail'}</div>
          {(
            [
              { id: 'mails', icon: Inbox, label: lang === 'zh' ? '全部收件' : 'All Mails', badge: mailCount || stats?.totals?.mailCount },
              { id: 'sendbox', icon: Send, label: lang === 'zh' ? '全局发件箱' : 'All Sent', badge: sendboxCount || stats?.totals?.sendMailCount },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`mail-nav-item ${tab === item.id ? 'active' : ''}`}
                onClick={() => selectTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="mail-nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}

          <div className="mail-nav-group-label">{lang === 'zh' ? '平台与账户' : 'Platform'}</div>
          {(
            [
              { id: 'overview', icon: BarChart3, label: lang === 'zh' ? '数据概览' : 'Overview', badge: undefined },
              { id: 'addresses', icon: AtSign, label: lang === 'zh' ? '邮箱地址' : 'Addresses', badge: addressCount || stats?.totals?.addressCount },
              { id: 'senders', icon: UserCog, label: lang === 'zh' ? '发件额度' : 'Send Quotas', badge: undefined },
              { id: 'users', icon: Users, label: lang === 'zh' ? '用户管理' : 'Users', badge: userCount || stats?.totals?.userCount },
              { id: 'system', icon: Settings, label: lang === 'zh' ? '系统与维护' : 'System', badge: undefined },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`mail-nav-item ${tab === item.id ? 'active' : ''}`}
                onClick={() => selectTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="mail-nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mail-sidebar-foot" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <button
            type="button"
            className="mail-nav-item"
            style={{ height: 36, fontSize: 13.5 }}
            onClick={() => {
              setMobileMenuOpen(false);
              onBackToMail();
            }}
          >
            <ArrowLeft size={16} />
            <span>{lang === 'zh' ? '返回邮箱主页' : 'Back to Mail'}</span>
          </button>
          {apiCfg.adminAuth && (
            <button
              type="button"
              className="mail-nav-item"
              style={{ height: 36, fontSize: 13.5, color: 'var(--miuix-error)' }}
              onClick={() => {
                setMobileMenuOpen(false);
                onAdminLogout();
              }}
            >
              <LogOut size={16} />
              <span>{lang === 'zh' ? '退出管理员' : 'Logout Admin'}</span>
            </button>
          )}
        </div>
      </aside>

      {/* PANE 2 (Admin Mails): Unified 3-pane list identical to foreground Inbox */}
      {tab === 'mails' && (
        <section className="mail-list-pane">
          <div className="mail-list-search-bar">
            <div className="mail-search-input-wrap">
              <Search size={14} style={{ color: 'var(--miuix-on-surface-variant)', flexShrink: 0 }} />
              <input
                placeholder={
                  unknownOnly
                    ? lang === 'zh'
                      ? '当前查看未建地址邮件'
                      : 'Viewing unknown-address mails'
                    : lang === 'zh'
                    ? '按完整收件地址筛选...'
                    : 'Filter by exact address...'
                }
                disabled={unknownOnly}
                value={mailAddrFilter}
                onChange={(e) => setMailAddrFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="mail-list-subheader">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <span style={{ fontWeight: 700, fontSize: 17.5, whiteSpace: 'nowrap' }}>
                {unknownOnly ? (lang === 'zh' ? '未建地址' : 'Unknown') : lang === 'zh' ? '全部收件' : 'All Mails'}
              </span>
              <button
                type="button"
                className="miuix-btn miuix-btn-ghost miuix-btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={loadTabData}
                disabled={loading}
                title={lang === 'zh' ? '刷新' : 'Refresh'}
              >
                <RefreshCw size={14} />
              </button>
            </div>

            <div className="miuix-segmented">
              <button
                type="button"
                className={`miuix-segmented-btn ${!unknownOnly ? 'active' : ''}`}
                onClick={() => {
                  setUnknownOnly(false);
                  setSelectedMailId(null);
                }}
              >
                {lang === 'zh' ? '全部' : 'All'}
              </button>
              <button
                type="button"
                className={`miuix-segmented-btn ${unknownOnly ? 'active' : ''}`}
                onClick={() => {
                  setUnknownOnly(true);
                  setSelectedMailId(null);
                }}
              >
                {lang === 'zh' ? '未建地址' : 'Unknown'}
              </button>
            </div>
          </div>

          <div className="mail-list-scroll">
            {mails.length === 0 ? (
              <div style={{ padding: '48px 18px', textAlign: 'center', color: 'var(--miuix-on-surface-summary)', fontSize: 13.5 }}>
                {loading
                  ? lang === 'zh' ? '正在加载邮件...' : 'Loading mails...'
                  : lang === 'zh' ? '暂无邮件' : 'No mails'}
              </div>
            ) : (
              <>
                {mails.map((mail) => (
                  <button
                    key={`${mail.id}-${mail.address}`}
                    type="button"
                    className={`mail-row ${selectedMailId === mail.id ? 'active' : ''}`}
                    onClick={() => setSelectedMailId(mail.id)}
                  >
                    <div className="mail-row-top">
                      <span className="mail-row-sender">
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {mail.source.replace(/\s*<[^>]+>$/, '')}
                        </span>
                      </span>
                      <span className="mail-row-date miuix-tabular">{shortDate(mail.createdAt)}</span>
                    </div>
                    <div className="mail-row-subject">{mail.subject}</div>
                    <div className="mail-row-preview" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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
                  {!mailsExhausted && mailCount > mails.length ? (
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      style={{ width: '100%' }}
                      disabled={loadingMoreMails}
                      onClick={loadMoreAdminMails}
                    >
                      {loadingMoreMails
                        ? lang === 'zh'
                          ? '正在加载更多...'
                          : 'Loading more...'
                        : lang === 'zh'
                        ? `加载更多邮件 (${mails.length} / ${mailCount})`
                        : `Load more (${mails.length} / ${mailCount})`}
                    </button>
                  ) : (
                    <div style={{ fontSize: 12.5, color: 'var(--miuix-on-surface-variant)' }}>
                      {lang === 'zh'
                        ? `已加载全部 ${Math.max(mailCount, mails.length)} 封邮件`
                        : `All ${Math.max(mailCount, mails.length)} mails loaded`}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* PANE 2 (Admin Sendbox): Unified 3-pane list identical to foreground Sent */}
      {tab === 'sendbox' && (
        <section className="mail-list-pane">
          <div className="mail-list-search-bar">
            <div className="mail-search-input-wrap">
              <Search size={14} style={{ color: 'var(--miuix-on-surface-variant)', flexShrink: 0 }} />
              <input
                placeholder={lang === 'zh' ? '搜索发件邮箱、收件人、主题...' : 'Search from, to, subject...'}
                value={sendboxSearch}
                onChange={(e) => setSendboxSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="mail-list-subheader">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 17.5 }}>
                {lang === 'zh' ? '全局发件箱' : 'All Sent'}
              </span>
              <button
                type="button"
                className="miuix-btn miuix-btn-ghost miuix-btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={loadTabData}
                disabled={loading}
                title={lang === 'zh' ? '刷新' : 'Refresh'}
              >
                <RefreshCw size={14} />
              </button>
            </div>
            <span className="mail-nav-badge" style={{ marginLeft: 0 }}>
              {sendboxCount || sendbox.length}
            </span>
          </div>

          <div className="mail-list-scroll">
            {filteredSendbox.length === 0 ? (
              <div style={{ padding: '48px 18px', textAlign: 'center', color: 'var(--miuix-on-surface-summary)', fontSize: 13.5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div>
                  {loading
                    ? lang === 'zh' ? '正在加载发件记录...' : 'Loading...'
                    : sendboxSearch.trim()
                    ? lang === 'zh' ? '当前已加载记录中无匹配项' : 'No matches in loaded sent messages'
                    : lang === 'zh' ? '暂无发件记录' : 'No sent messages'}
                </div>
                {!loading && !sendboxExhausted && sendboxCount > sendbox.length && (
                  <button
                    type="button"
                    className="miuix-btn miuix-btn-outline miuix-btn-sm"
                    disabled={loadingMoreSendbox}
                    onClick={loadMoreAdminSendbox}
                  >
                    {loadingMoreSendbox
                      ? lang === 'zh' ? '正在加载更多...' : 'Loading more...'
                      : lang === 'zh'
                      ? `加载更多发件 (${sendbox.length} / ${sendboxCount})`
                      : `Load more (${sendbox.length} / ${sendboxCount})`}
                  </button>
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
                      <div className="mail-row-subject">{p?.subject || '(No Subject)'}</div>
                      <div className="mail-row-preview" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                          {snippet || (p?.is_html ? '(HTML)' : '')}
                        </span>
                      </div>
                    </button>
                  );
                })}
                <div style={{ textAlign: 'center', padding: '14px 12px' }}>
                  {!sendboxExhausted && sendboxCount > sendbox.length ? (
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      style={{ width: '100%' }}
                      disabled={loadingMoreSendbox}
                      onClick={loadMoreAdminSendbox}
                    >
                      {loadingMoreSendbox
                        ? lang === 'zh'
                          ? '正在加载更多...'
                          : 'Loading more...'
                        : lang === 'zh'
                        ? `加载更多发件 (${sendbox.length} / ${sendboxCount})`
                        : `Load more (${sendbox.length} / ${sendboxCount})`}
                    </button>
                  ) : (
                    <div style={{ fontSize: 12.5, color: 'var(--miuix-on-surface-variant)' }}>
                      {lang === 'zh'
                        ? `已加载全部 ${Math.max(sendboxCount, sendbox.length)} 封已发送邮件`
                        : `All ${Math.max(sendboxCount, sendbox.length)} sent messages loaded`}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Admin Main Stage */}
      <main className="mail-stage" data-is-inbox={tab === 'mails' || tab === 'sendbox' ? 'true' : 'false'}>
        {tab === 'mails' && (
          selectedMail ? (
            <MailReader
              mail={selectedMail}
              lang={lang}
              apiCfg={apiCfg}
              enableDelete
              enableReadStatus={false}
              enableAi={false}
              showReplyActions={false}
              onClose={() => setSelectedMailId(null)}
              onDelete={async (mail) => {
                try {
                  await tempMailApi.adminDeleteMail(apiCfg, mail.id);
                  setMails((prev) => prev.filter((x) => x.id !== mail.id));
                  setMailCount((c) => Math.max(0, c - 1));
                  if (selectedMailId === mail.id) setSelectedMailId(null);
                  onToast(lang === 'zh' ? '已删除邮件' : 'Mail deleted');
                } catch (err: unknown) {
                  onToast(err instanceof Error ? err.message : 'Delete failed');
                }
              }}
              onToast={onToast}
            />
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--miuix-on-surface-summary)' }}>
              <Mail size={40} style={{ opacity: 0.35 }} />
              <div style={{ fontSize: 15, fontWeight: 500 }}>
                {lang === 'zh' ? '从左侧选择一封邮件查看详情' : 'Select a mail to read'}
              </div>
            </div>
          )
        )}

        {tab === 'sendbox' && (
          selectedSendboxItem ? (
            <SendboxView
              item={selectedSendboxItem}
              lang={lang}
              enableDelete
              onClose={() => setSelectedSendboxId(null)}
              onDelete={async (id) => {
                try {
                  await tempMailApi.adminDeleteSendbox(apiCfg, id);
                  setSendbox((prev) => prev.filter((x) => x.id !== id));
                  setSendboxCount((c) => Math.max(0, c - 1));
                  if (selectedSendboxId === id) setSelectedSendboxId(null);
                  onToast(lang === 'zh' ? '已删除发件记录' : 'Deleted');
                } catch (err: unknown) {
                  onToast(err instanceof Error ? err.message : 'Delete failed');
                }
              }}
              onToast={onToast}
            />
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--miuix-on-surface-summary)' }}>
              <Send size={38} style={{ opacity: 0.35 }} />
              <div style={{ fontSize: 15, fontWeight: 500 }}>
                {lang === 'zh' ? '从左侧选择一封已发送邮件查看详情' : 'Select a sent mail to view'}
              </div>
            </div>
          )
        )}

        {tab !== 'mails' && tab !== 'sendbox' && (
        <div className="stage-scroll">
          <div className="stage-container">
            {/* TAB: OVERVIEW */}
            {tab === 'overview' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ fontSize: 22, fontWeight: 700 }}>{lang === 'zh' ? '运行数据概览' : 'System Overview'}</h2>
                  <span className="miuix-badge miuix-badge-primary miuix-tabular">{openSettings?.version || 'v1.15.0'}</span>
                </div>

                <div className="miuix-bento-4">
                  <MiuixCard padded>
                    <div style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)', fontWeight: 600 }}>
                      {lang === 'zh' ? '收件总数' : 'Total Mails'}
                    </div>
                    <div className="miuix-tabular" style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>
                      {stats?.totals?.mailCount ?? '—'}
                    </div>
                  </MiuixCard>
                  <MiuixCard padded>
                    <div style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)', fontWeight: 600 }}>
                      {lang === 'zh' ? '邮箱地址' : 'Addresses'}
                    </div>
                    <div className="miuix-tabular" style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>
                      {stats?.totals?.addressCount ?? '—'}
                    </div>
                    <div className="miuix-tabular" style={{ fontSize: 12, color: 'var(--miuix-on-surface-summary)', marginTop: 4 }}>
                      7d active: {stats?.totals?.activeAddressCount7days ?? 0}
                    </div>
                  </MiuixCard>
                  <MiuixCard padded>
                    <div style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)', fontWeight: 600 }}>
                      {lang === 'zh' ? '累计发件' : 'Sent Mails'}
                    </div>
                    <div className="miuix-tabular" style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>
                      {stats?.totals?.sendMailCount ?? '—'}
                    </div>
                  </MiuixCard>
                  <MiuixCard padded>
                    <div style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)', fontWeight: 600 }}>
                      {lang === 'zh' ? '注册用户' : 'Users'}
                    </div>
                    <div className="miuix-tabular" style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>
                      {stats?.totals?.userCount ?? '—'}
                    </div>
                    <div className="miuix-tabular" style={{ fontSize: 12, color: 'var(--miuix-on-surface-summary)', marginTop: 4 }}>
                      7d active: {stats?.totals?.activeUserCount7days ?? 0}
                    </div>
                  </MiuixCard>
                </div>

                {stats?.trends && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                    <MiniBarChart
                      title={lang === 'zh' ? '近 7 日收件趋势' : '7-Day Incoming Mails'}
                      points={stats.trends.mailCount || []}
                      color="var(--miuix-primary)"
                    />
                    <MiniBarChart
                      title={lang === 'zh' ? '近 7 日新建邮箱' : '7-Day New Addresses'}
                      points={stats.trends.addressCount || []}
                      color="var(--miuix-success)"
                    />
                    <MiniBarChart
                      title={lang === 'zh' ? '近 7 日发件趋势' : '7-Day Sent Mails'}
                      points={stats.trends.sendMailCount || []}
                      color="var(--miuix-warning)"
                    />
                  </div>
                )}
              </>
            )}

            {/* TAB: ADDRESSES */}
            {tab === 'addresses' && (
              <MiuixCard>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '16px 22px', borderBottom: '1px solid var(--miuix-divider)', flexWrap: 'wrap' }}>
                  <div style={{ fontWeight: 700, fontSize: 16.5 }}>
                    {lang === 'zh' ? '邮箱地址管理' : 'Addresses'} ({addressCount})
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                      className="miuix-input"
                      style={{ width: 240, height: 36, minHeight: 36, padding: '0 12px' }}
                      placeholder={lang === 'zh' ? '搜索邮箱地址...' : 'Search address...'}
                      value={addrQuery}
                      onChange={(e) => {
                        setAddrQuery(e.target.value);
                        setAddrPage(0);
                      }}
                    />
                    <button type="button" className="miuix-btn miuix-btn-dark miuix-btn-sm" onClick={() => setCreateAddrOpen(true)}>
                      <Plus size={14} />
                      {lang === 'zh' ? '新建邮箱' : 'New'}
                    </button>
                  </div>
                </div>
                <div className="miuix-table-wrap">
                  <table className="miuix-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>{lang === 'zh' ? '地址' : 'Address'}</th>
                        <th>{lang === 'zh' ? '收 / 发' : 'In / Out'}</th>
                        <th>{lang === 'zh' ? '来源' : 'Source'}</th>
                        <th>{lang === 'zh' ? '创建时间' : 'Created'}</th>
                        <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '操作' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {addresses.map((row) => (
                        <tr key={row.id}>
                          <td className="miuix-tabular">{row.id}</td>
                          <td style={{ fontWeight: 600 }}>{row.name}</td>
                          <td className="miuix-tabular">{row.mail_count} / {row.send_count}</td>
                          <td><span className="miuix-badge miuix-badge-neutral">{row.source_meta || 'web'}</span></td>
                          <td className="miuix-tabular" style={{ color: 'var(--miuix-on-surface-summary)' }}>{row.created_at}</td>
                          <td>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="miuix-btn miuix-btn-tinted miuix-btn-sm"
                                title={lang === 'zh' ? '直接进入该邮箱' : 'Open Mailbox'}
                                onClick={async () => {
                                  const res = await tempMailApi.adminShowAddressJwt(apiCfg, row.id);
                                  onEnterMailbox(res.jwt, row.name);
                                }}
                              >
                                <ExternalLink size={14} />
                                {lang === 'zh' ? '进入' : 'Open'}
                              </button>
                              <button
                                type="button"
                                className="miuix-btn miuix-btn-outline miuix-btn-sm"
                                disabled={loadingCredId === row.id}
                                title={lang === 'zh' ? '查看地址凭证 (JWT)' : 'View Credential'}
                                onClick={() => handleShowCredential(row)}
                              >
                                <KeyRound size={14} />
                                {loadingCredId === row.id ? '...' : lang === 'zh' ? '地址凭证' : 'Credential'}
                              </button>
                              <button
                                type="button"
                                className="miuix-btn miuix-btn-outline miuix-btn-sm"
                                title={lang === 'zh' ? '重置邮箱密码' : 'Reset Password'}
                                onClick={() => {
                                  setResetPassAddr(row);
                                  setResetPassVal('');
                                }}
                              >
                                {lang === 'zh' ? '改密' : 'Pwd'}
                              </button>
                              <button
                                type="button"
                                className="miuix-btn miuix-btn-danger miuix-btn-sm"
                                title={lang === 'zh' ? '删除邮箱' : 'Delete'}
                                onClick={async () => {
                                  if (!window.confirm(`Delete ${row.name}?`)) return;
                                  await tempMailApi.adminDeleteAddress(apiCfg, row.id);
                                  onToast('Deleted');
                                  loadTabData();
                                }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', borderTop: '1px solid var(--miuix-divider)' }}>
                  <span className="miuix-tabular" style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)' }}>
                    {lang === 'zh' ? `第 ${addrPage + 1} / ${Math.max(1, Math.ceil(addressCount / 20))} 页` : `Page ${addrPage + 1} / ${Math.max(1, Math.ceil(addressCount / 20))}`}
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="miuix-btn miuix-btn-outline miuix-btn-sm" disabled={addrPage === 0} onClick={() => setAddrPage((p) => p - 1)}>
                      {lang === 'zh' ? '上一页' : 'Prev'}
                    </button>
                    <button type="button" className="miuix-btn miuix-btn-outline miuix-btn-sm" disabled={(addrPage + 1) * 20 >= addressCount} onClick={() => setAddrPage((p) => p + 1)}>
                      {lang === 'zh' ? '下一页' : 'Next'}
                    </button>
                  </div>
                </div>
              </MiuixCard>
            )}

            {/* TAB: SENDERS / QUOTAS */}
            {tab === 'senders' && (
              <MiuixCard>
                <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--miuix-divider)', fontWeight: 700, fontSize: 16.5 }}>
                  {lang === 'zh' ? '发件权限与额度' : 'Send Quotas'} ({senderCount})
                </div>
                <div className="miuix-table-wrap">
                  <table className="miuix-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>{lang === 'zh' ? '邮箱地址' : 'Address'}</th>
                        <th>{lang === 'zh' ? '状态' : 'Enabled'}</th>
                        <th>{lang === 'zh' ? '剩余额度' : 'Balance'}</th>
                        <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '操作' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {senders.map((s) => (
                        <tr key={s.id}>
                          <td className="miuix-tabular">{s.id}</td>
                          <td style={{ fontWeight: 600 }}>{s.address}</td>
                          <td>
                            <span className={`miuix-badge ${s.enabled ? 'miuix-badge-success' : 'miuix-badge-danger'}`}>
                              {s.enabled ? 'Enabled' : 'Disabled'}
                            </span>
                          </td>
                          <td className="miuix-tabular">{s.balance}</td>
                          <td>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                              <button
                                type="button"
                                className="miuix-btn miuix-btn-outline miuix-btn-sm"
                                disabled={s.review_status === 'revoked'}
                                onClick={() => {
                                  editSenderModalIdRef.current += 1;
                                  setEditSender(s);
                                  setEditSenderBalance(s.balance);
                                  setEditSenderEnabled(Boolean(s.enabled));
                                }}
                              >
                                {lang === 'zh' ? '编辑' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                className="miuix-btn miuix-btn-danger miuix-btn-sm"
                                onClick={async () => {
                                  await tempMailApi.adminDeleteSender(apiCfg, s);
                                  onToast('Deleted');
                                  loadTabData();
                                }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', borderTop: '1px solid var(--miuix-divider)' }}>
                  <span className="miuix-tabular" style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)' }}>
                    {lang === 'zh'
                      ? `第 ${senderPage + 1} / ${Math.max(1, Math.ceil(senderCount / ADMIN_SENDER_PAGE_SIZE))} 页`
                      : `Page ${senderPage + 1} / ${Math.max(1, Math.ceil(senderCount / ADMIN_SENDER_PAGE_SIZE))}`}
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      disabled={senderPage === 0}
                      onClick={() => setSenderPage((p) => p - 1)}
                    >
                      {lang === 'zh' ? '上一页' : 'Prev'}
                    </button>
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      disabled={(senderPage + 1) * ADMIN_SENDER_PAGE_SIZE >= senderCount}
                      onClick={() => setSenderPage((p) => p + 1)}
                    >
                      {lang === 'zh' ? '下一页' : 'Next'}
                    </button>
                  </div>
                </div>
              </MiuixCard>
            )}

            {/* TAB: USERS */}
            {tab === 'users' && (
              <MiuixCard>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '16px 22px', borderBottom: '1px solid var(--miuix-divider)', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, fontSize: 16.5 }}>
                    {lang === 'zh' ? '用户管理' : 'Users'} ({userCount})
                  </span>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      className="miuix-input"
                      style={{ width: 230, height: 36, minHeight: 36, padding: '0 12px' }}
                      placeholder={lang === 'zh' ? '搜索用户邮箱...' : 'Search user...'}
                      value={userQuery}
                      onChange={(e) => {
                        setUserQuery(e.target.value);
                        setUserPage(0);
                      }}
                    />
                    <button type="button" className="miuix-btn miuix-btn-dark miuix-btn-sm" onClick={() => setCreateUserOpen(true)}>
                      <Plus size={14} />
                      {lang === 'zh' ? '新建用户' : 'New User'}
                    </button>
                  </div>
                </div>
                <div className="miuix-table-wrap">
                  <table className="miuix-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>{lang === 'zh' ? '用户邮箱' : 'Email'}</th>
                        <th>{lang === 'zh' ? '角色' : 'Role'}</th>
                        <th>{lang === 'zh' ? '绑定邮箱数' : 'Addresses'}</th>
                        <th>{lang === 'zh' ? '注册时间' : 'Created'}</th>
                        <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '操作' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="miuix-tabular">{u.id}</td>
                          <td style={{ fontWeight: 600 }}>{u.user_email}</td>
                          <td>
                            {roles.length > 0 ? (
                              <select
                                className="miuix-select"
                                style={{ height: 30, padding: '0 8px', width: 130 }}
                                value={u.role_text || ''}
                                onChange={async (e) => {
                                  await tempMailApi.adminUpdateUserRole(apiCfg, u.id, e.target.value);
                                  onToast('Role updated');
                                  loadTabData();
                                }}
                              >
                                <option value="">(None)</option>
                                {roles.map((r) => (
                                  <option key={r.role} value={r.role}>{r.role}</option>
                                ))}
                              </select>
                            ) : (
                              <span className="miuix-badge miuix-badge-neutral">{u.role_text || 'default'}</span>
                            )}
                          </td>
                          <td className="miuix-tabular">{u.address_count}</td>
                          <td style={{ color: 'var(--miuix-on-surface-summary)' }}>{u.created_at}</td>
                          <td>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 5 }}>
                              <button
                                type="button"
                                className="miuix-btn miuix-btn-outline miuix-btn-sm"
                                onClick={() => {
                                  setBindModalUser(u);
                                  setBindAddressInput('');
                                }}
                              >
                                {lang === 'zh' ? '绑地址' : 'Bind'}
                              </button>
                              <button
                                type="button"
                                className="miuix-btn miuix-btn-danger miuix-btn-sm"
                                onClick={async () => {
                                  if (!window.confirm(`Delete user ${u.user_email}?`)) return;
                                  await tempMailApi.adminDeleteUser(apiCfg, u.id);
                                  onToast('User deleted');
                                  loadTabData();
                                }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', borderTop: '1px solid var(--miuix-divider)' }}>
                  <span className="miuix-tabular" style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)' }}>
                    {lang === 'zh'
                      ? `第 ${userPage + 1} / ${Math.max(1, Math.ceil(userCount / ADMIN_USER_PAGE_SIZE))} 页`
                      : `Page ${userPage + 1} / ${Math.max(1, Math.ceil(userCount / ADMIN_USER_PAGE_SIZE))}`}
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      disabled={userPage === 0}
                      onClick={() => setUserPage((p) => p - 1)}
                    >
                      {lang === 'zh' ? '上一页' : 'Prev'}
                    </button>
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline miuix-btn-sm"
                      disabled={(userPage + 1) * ADMIN_USER_PAGE_SIZE >= userCount}
                      onClick={() => setUserPage((p) => p + 1)}
                    >
                      {lang === 'zh' ? '下一页' : 'Next'}
                    </button>
                  </div>
                </div>
              </MiuixCard>
            )}

            {/* TAB: SYSTEM */}
            {tab === 'system' && (
              <>
                <MiuixCard padded>
                  <div style={{ fontWeight: 700, fontSize: 16.5, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Database size={17} />
                    {lang === 'zh' ? '数据清理维护' : 'Data Cleanup'}
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <select className="miuix-select" style={{ width: 200 }} value={cleanType} onChange={(e) => setCleanType(e.target.value)}>
                      <option value="mails">mails ({lang === 'zh' ? '收件箱邮件' : 'Inbox'})</option>
                      <option value="mails_unknow">mails_unknow ({lang === 'zh' ? '未知邮件' : 'Unknown'})</option>
                      <option value="sendbox">sendbox ({lang === 'zh' ? '发件箱' : 'Sent'})</option>
                      <option value="addressCreated">addressCreated ({lang === 'zh' ? '全部旧邮箱' : 'Old Addresses'})</option>
                      <option value="inactiveAddress">inactiveAddress ({lang === 'zh' ? '不活跃邮箱' : 'Inactive'})</option>
                    </select>
                    <input
                      className="miuix-input"
                      type="number"
                      min={1}
                      step={1}
                      style={{ width: 110 }}
                      value={cleanDaysInput}
                      onChange={(e) => setCleanDaysInput(e.target.value)}
                    />
                    <span style={{ fontSize: 13, color: 'var(--miuix-on-surface-summary)' }}>
                      {lang === 'zh' ? '天前数据' : 'days ago'}
                    </span>
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-danger"
                      disabled={!/^[1-9]\d*$/.test(cleanDaysInput.trim())}
                      onClick={async () => {
                        const trimmed = cleanDaysInput.trim();
                        if (!/^[1-9]\d*$/.test(trimmed)) {
                          onToast(lang === 'zh' ? '请输入大于等于 1 的正整数天数' : 'Enter a positive integer number of days (>= 1)');
                          return;
                        }
                        const days = Number(trimmed);
                        if (!Number.isSafeInteger(days) || days < 1) {
                          onToast(lang === 'zh' ? '请输入大于等于 1 的正整数天数' : 'Enter a positive integer number of days (>= 1)');
                          return;
                        }
                        if (!window.confirm(`Cleanup ${cleanType} older than ${days} days?`)) return;
                        try {
                          await tempMailApi.adminCleanup(apiCfgRef.current, cleanType, days);
                          onToast(lang === 'zh' ? '清理完成' : 'Cleanup completed');
                        } catch (e: unknown) {
                          onToast(e instanceof Error ? e.message : 'Cleanup failed');
                        }
                      }}
                    >
                      {lang === 'zh' ? '立即清理' : 'Run Cleanup'}
                    </button>
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline"
                      onClick={async () => {
                        try {
                          const res = await tempMailApi.adminInitTelegramWebhook(apiCfg);
                          onToast(res.message || 'Telegram webhook initialized');
                        } catch (e: unknown) {
                          onToast(e instanceof Error ? e.message : 'Init failed');
                        }
                      }}
                    >
                      {lang === 'zh' ? '初始化 Telegram Webhook' : 'Init Telegram Webhook'}
                    </button>
                  </div>
                </MiuixCard>

                {workerConfig && (
                  <MiuixCard padded>
                    <div style={{ fontWeight: 700, fontSize: 16.5, marginBottom: 12 }}>
                      {lang === 'zh' ? '服务端运行时配置 (/admin/worker/configs)' : 'Server Runtime Config'}
                    </div>
                    <pre
                      className="miuix-mono"
                      style={{
                        fontSize: 12,
                        background: 'var(--miuix-surface)',
                        padding: 14,
                        borderRadius: 10,
                        overflowX: 'auto',
                        maxHeight: 420,
                        border: '1px solid var(--miuix-border)',
                      }}
                    >
                      {JSON.stringify(workerConfig, null, 2)}
                    </pre>
                  </MiuixCard>
                )}
              </>
            )}

            {loading && (
              <div style={{ textAlign: 'center', fontSize: 13.5, color: 'var(--miuix-on-surface-summary)' }}>
                {lang === 'zh' ? '加载中...' : 'Loading...'}
              </div>
            )}
          </div>
        </div>
        )}
      </main>

      {/* Address Credential Modal */}
      <MiuixDialog
        open={Boolean(credentialInfo)}
        title={lang === 'zh' ? '地址凭证 (JWT)' : 'Address Credential (JWT)'}
        subtitle={credentialInfo?.address}
        maxWidth={560}
        onClose={() => setCredentialInfo(null)}
      >
        {credentialInfo && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label className="miuix-label">{lang === 'zh' ? '邮箱 JWT 凭证' : 'Mailbox JWT Token'}</label>
              <textarea
                className="miuix-textarea miuix-mono"
                readOnly
                rows={4}
                style={{ minHeight: 96, fontSize: 12.5, wordBreak: 'break-all' }}
                value={credentialInfo.jwt}
              />
            </div>
            <div>
              <label className="miuix-label">{lang === 'zh' ? '快捷登录链接' : 'Quick Login URL'}</label>
              <input
                className="miuix-input"
                readOnly
                style={{ fontSize: 13 }}
                value={`${window.location.origin}/?jwt=${credentialInfo.jwt}`}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="miuix-btn miuix-btn-outline"
                onClick={async () => {
                  await navigator.clipboard.writeText(`${window.location.origin}/?jwt=${credentialInfo.jwt}`);
                  onToast(lang === 'zh' ? '已复制快捷登录链接' : 'Login link copied');
                }}
              >
                <Link2 size={15} />
                {lang === 'zh' ? '复制链接' : 'Copy Link'}
              </button>
              <button
                type="button"
                className="miuix-btn miuix-btn-primary"
                onClick={async () => {
                  await navigator.clipboard.writeText(credentialInfo.jwt);
                  onToast(lang === 'zh' ? '已复制地址凭证 (JWT)' : 'JWT copied');
                }}
              >
                <Copy size={15} />
                {lang === 'zh' ? '复制凭证' : 'Copy JWT'}
              </button>
              <button
                type="button"
                className="miuix-btn miuix-btn-dark"
                onClick={() => {
                  onEnterMailbox(credentialInfo.jwt, credentialInfo.address);
                  setCredentialInfo(null);
                }}
              >
                <ExternalLink size={15} />
                {lang === 'zh' ? '进入邮箱' : 'Open Mailbox'}
              </button>
            </div>
          </div>
        )}
      </MiuixDialog>

      {/* Create Address Modal */}
      <MiuixDialog open={createAddrOpen} title={lang === 'zh' ? '管理员创建邮箱' : 'Create Address'} onClose={() => setCreateAddrOpen(false)}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const res = await tempMailApi.adminCreateAddress(apiCfg, newAddrName.trim(), newAddrDomain);
              onToast(`Created: ${res.address}`);
              setCreateAddrOpen(false);
              setNewAddrName('');
              loadTabData();
            } catch (err: unknown) {
              onToast(err instanceof Error ? err.message : 'Failed');
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <input className="miuix-input" required placeholder="local-part" value={newAddrName} onChange={(e) => setNewAddrName(e.target.value)} />
          <select className="miuix-select" value={newAddrDomain} onChange={(e) => setNewAddrDomain(e.target.value)}>
            {(openSettings?.domains || []).map((d) => (
              <option key={d} value={d}>@{d}</option>
            ))}
          </select>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setCreateAddrOpen(false)}>Cancel</button>
            <button type="submit" className="miuix-btn miuix-btn-dark">Create</button>
          </div>
        </form>
      </MiuixDialog>

      {/* Reset Address Password Modal */}
      <MiuixDialog open={Boolean(resetPassAddr)} title={lang === 'zh' ? '重置邮箱密码' : 'Reset Address Password'} subtitle={resetPassAddr?.name} onClose={() => setResetPassAddr(null)}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!resetPassAddr || !resetPassVal.trim()) return;
            await tempMailApi.adminResetAddressPassword(apiCfg, resetPassAddr.id, resetPassVal.trim());
            onToast('Password updated');
            setResetPassAddr(null);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <input className="miuix-input" type="password" autoComplete="new-password" required placeholder="New password" value={resetPassVal} onChange={(e) => setResetPassVal(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setResetPassAddr(null)}>Cancel</button>
            <button type="submit" className="miuix-btn miuix-btn-primary">Save</button>
          </div>
        </form>
      </MiuixDialog>

      {/* Admin Send Mail Modal */}
      <MiuixDialog
        open={adminComposeOpen}
        title={lang === 'zh' ? '管理员发信' : 'Admin Send Mail'}
        maxWidth={600}
        onClose={() => {
          adminComposeModalIdRef.current += 1;
          setAdminComposeOpen(false);
        }}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (sendingAdminMail) return;
            const modalId = adminComposeModalIdRef.current;
            const payload = { ...adminSendForm };
            setSendingAdminMail(true);
            try {
              await tempMailApi.adminSendMail(apiCfgRef.current, payload);
              onToast('Sent');
              if (modalId === adminComposeModalIdRef.current) {
                setAdminComposeOpen(false);
              }
              loadTabData();
            } catch (err: unknown) {
              onToast(err instanceof Error ? err.message : 'Failed');
            } finally {
              setSendingAdminMail(false);
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
        >
          <input className="miuix-input" required type="email" placeholder="From email (e.g. bot@example.com)" value={adminSendForm.from_mail} onChange={(e) => setAdminSendForm({ ...adminSendForm, from_mail: e.target.value })} />
          <input className="miuix-input" placeholder="From name (optional)" value={adminSendForm.from_name} onChange={(e) => setAdminSendForm({ ...adminSendForm, from_name: e.target.value })} />
          <input className="miuix-input" required type="email" placeholder="To email" value={adminSendForm.to_mail} onChange={(e) => setAdminSendForm({ ...adminSendForm, to_mail: e.target.value })} />
          <input className="miuix-input" required placeholder="Subject" value={adminSendForm.subject} onChange={(e) => setAdminSendForm({ ...adminSendForm, subject: e.target.value })} />
          <textarea className="miuix-textarea" required rows={7} placeholder="Content" value={adminSendForm.content} onChange={(e) => setAdminSendForm({ ...adminSendForm, content: e.target.value })} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              type="button"
              className="miuix-btn miuix-btn-outline"
              onClick={() => {
                adminComposeModalIdRef.current += 1;
                setAdminComposeOpen(false);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="miuix-btn miuix-btn-dark" disabled={sendingAdminMail}>
              {sendingAdminMail ? (lang === 'zh' ? '发送中...' : 'Sending...') : 'Send'}
            </button>
          </div>
        </form>
      </MiuixDialog>

      {/* Edit Sender Quota Modal */}
      <MiuixDialog
        open={Boolean(editSender)}
        title={lang === 'zh' ? '编辑发件额度' : 'Edit Sender Quota'}
        subtitle={editSender?.address}
        onClose={() => {
          editSenderModalIdRef.current += 1;
          setEditSender(null);
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Enabled</span>
            <MiuixSwitch checked={editSenderEnabled} onChange={setEditSenderEnabled} />
          </div>
          <div>
            <label className="miuix-label">Balance</label>
            <input className="miuix-input" type="number" value={editSenderBalance} onChange={(e) => setEditSenderBalance(Number(e.target.value))} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              type="button"
              className="miuix-btn miuix-btn-outline"
              onClick={() => {
                editSenderModalIdRef.current += 1;
                setEditSender(null);
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="miuix-btn miuix-btn-primary"
              disabled={savingSenderQuota}
              onClick={async () => {
                if (!editSender || savingSenderQuota) return;
                const modalId = editSenderModalIdRef.current;
                const targetSender = editSender;
                const nextBalance = editSenderBalance;
                const nextEnabled = editSenderEnabled;
                setSavingSenderQuota(true);
                try {
                  await tempMailApi.adminUpdateSender(apiCfgRef.current, {
                    address_id: targetSender.id,
                    mailbox_id: targetSender.mailbox_id,
                    address: targetSender.address,
                    balance: nextBalance,
                    enabled: nextEnabled,
                  });
                  onToast('Updated');
                  if (modalId === editSenderModalIdRef.current) {
                    setEditSender(null);
                  }
                  loadTabData();
                } catch (err: unknown) {
                  onToast(err instanceof Error ? err.message : 'Update failed');
                } finally {
                  setSavingSenderQuota(false);
                }
              }}
            >
              {savingSenderQuota ? (lang === 'zh' ? '保存中...' : 'Saving...') : 'Save'}
            </button>
          </div>
        </div>
      </MiuixDialog>

      {/* Create User Modal */}
      <MiuixDialog open={createUserOpen} title={lang === 'zh' ? '创建用户' : 'Create User'} onClose={() => setCreateUserOpen(false)}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await tempMailApi.adminCreateUser(apiCfg, newUserEmail.trim(), newUserPass);
              onToast('User created');
              setCreateUserOpen(false);
              setNewUserEmail('');
              setNewUserPass('');
              loadTabData();
            } catch (err: unknown) {
              onToast(err instanceof Error ? err.message : 'Failed');
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <input className="miuix-input" type="email" required placeholder="user@example.com" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} />
          <input className="miuix-input" type="password" autoComplete="new-password" required placeholder="Password" value={newUserPass} onChange={(e) => setNewUserPass(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setCreateUserOpen(false)}>Cancel</button>
            <button type="submit" className="miuix-btn miuix-btn-dark">Create</button>
          </div>
        </form>
      </MiuixDialog>

      {/* Bind Address to User Modal */}
      <MiuixDialog open={Boolean(bindModalUser)} title={lang === 'zh' ? '为用户绑定邮箱' : 'Bind Address to User'} subtitle={bindModalUser?.user_email} onClose={() => setBindModalUser(null)}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!bindModalUser || !bindAddressInput.trim()) return;
            try {
              await tempMailApi.adminBindAddressToUser(apiCfg, bindModalUser.user_email, bindAddressInput.trim());
              onToast('Bound');
              setBindModalUser(null);
              loadTabData();
            } catch (err: unknown) {
              onToast(err instanceof Error ? err.message : 'Failed');
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <input className="miuix-input" required placeholder="mailbox@domain.com" value={bindAddressInput} onChange={(e) => setBindAddressInput(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setBindModalUser(null)}>Cancel</button>
            <button type="submit" className="miuix-btn miuix-btn-primary">Bind</button>
          </div>
        </form>
      </MiuixDialog>
    </div>
  );
}
