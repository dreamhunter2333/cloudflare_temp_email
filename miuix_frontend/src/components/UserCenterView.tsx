import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  Copy,
  ExternalLink,
  KeyRound,
  Link2,
  LogOut,
  Mail,
  Shield,
  Unlink,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type { ApiClientConfig } from '../lib/api';
import { tempMailApi } from '../lib/api';
import type { BoundAddress, Lang, OpenSettings, UserOpenSettings, UserSettings } from '../lib/types';
import { MiuixCard, MiuixDialog } from './MiuixUI';
import { TurnstileWidget } from './TurnstileWidget';

export function UserCenterView({
  lang,
  apiCfg,
  openSettings,
  userSettings,
  userOpenSettings,
  currentAddress,
  accountSessionKey,
  isDark = false,
  onLoggedIn,
  onLogout,
  onSwitchToMailbox,
  onBoundAddressesChanged,
  onOpenAdmin,
  onToast,
}: {
  lang: Lang;
  apiCfg: ApiClientConfig;
  openSettings: OpenSettings | null;
  userSettings: UserSettings | null;
  userOpenSettings: UserOpenSettings | null;
  currentAddress: string;
  accountSessionKey: string;
  isDark?: boolean;
  onLoggedIn: (userJwt: string) => void;
  onLogout: () => void;
  onSwitchToMailbox: (jwt: string, address: string) => void;
  onBoundAddressesChanged?: () => void;
  onOpenAdmin: () => void;
  onToast: (msg: string) => void;
}) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [cfToken, setCfToken] = useState('');
  const [cfResetKey, setCfResetKey] = useState(0);

  const [boundAddresses, setBoundAddresses] = useState<BoundAddress[]>([]);
  const [loadingBound, setLoadingBound] = useState(false);
  const [search, setSearch] = useState('');

  const [transferTarget, setTransferTarget] = useState<BoundAddress | null>(null);
  const [transferEmail, setTransferEmail] = useState('');
  const [credentialInfo, setCredentialInfo] = useState<{ address: string; jwt: string } | null>(null);
  const [loadingCredId, setLoadingCredId] = useState<number | null>(null);

  const apiCfgRef = useRef(apiCfg);
  apiCfgRef.current = apiCfg;
  const sessionKeyRef = useRef(accountSessionKey);
  const accountGenRef = useRef(0);
  const mountedRef = useRef(true);

  // Synchronously invalidate in-flight requests as soon as accountSessionKey changes
  if (sessionKeyRef.current !== accountSessionKey) {
    sessionKeyRef.current = accountSessionKey;
    accountGenRef.current += 1;
  }

  const isSessionCurrent = (gen: number, sess: string) =>
    mountedRef.current && gen === accountGenRef.current && sess === sessionKeyRef.current;

  // Invalidate all in-flight requests when component unmounts
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      accountGenRef.current += 1;
    };
  }, []);

  // Clear sensitive account-scoped state whenever account/backend changes
  useEffect(() => {
    setCredentialInfo(null);
    setLoadingCredId(null);
    setTransferTarget(null);
    setTransferEmail('');
    setBoundAddresses([]);
    setLoadingBound(false);
    setBusy(false);
    return () => {
      accountGenRef.current += 1;
    };
  }, [accountSessionKey]);

  const handleShowCredential = async (row: BoundAddress) => {
    const gen = accountGenRef.current;
    const sess = sessionKeyRef.current;
    setLoadingCredId(row.id);
    try {
      const res = await tempMailApi.getBoundAddressJwt(apiCfgRef.current, row.id);
      if (!isSessionCurrent(gen, sess)) return;
      setCredentialInfo({ address: row.name, jwt: res.jwt });
    } catch (err: unknown) {
      if (!isSessionCurrent(gen, sess)) return;
      onToast(err instanceof Error ? err.message : 'Failed to fetch credential');
    } finally {
      if (isSessionCurrent(gen, sess)) setLoadingCredId(null);
    }
  };

  const loadBound = useCallback(async () => {
    if (!apiCfgRef.current.userJwt) return;
    const gen = accountGenRef.current;
    const sess = sessionKeyRef.current;
    setLoadingBound(true);
    try {
      const res = await tempMailApi.listBoundAddresses(apiCfgRef.current, 50, 0, search.trim());
      if (!mountedRef.current || gen !== accountGenRef.current || sess !== sessionKeyRef.current) return;
      setBoundAddresses(res.results || []);
    } catch (e: unknown) {
      if (!mountedRef.current || gen !== accountGenRef.current || sess !== sessionKeyRef.current) return;
      onToast(e instanceof Error ? e.message : 'Load failed');
    } finally {
      if (mountedRef.current && gen === accountGenRef.current && sess === sessionKeyRef.current) {
        setLoadingBound(false);
      }
    }
  }, [accountSessionKey, search, onToast]);

  useEffect(() => {
    if (userSettings?.user_email) loadBound();
  }, [userSettings?.user_email, loadBound]);

  const loginNeedsTurnstile = Boolean(
    openSettings?.enableGlobalTurnstileCheck && openSettings?.cfTurnstileSiteKey,
  );
  const verifyCodeNeedsTurnstile = Boolean(openSettings?.cfTurnstileSiteKey);
  const registerNeedsTurnstile = Boolean(
    openSettings?.cfTurnstileSiteKey && !userOpenSettings?.enableMailVerify,
  );
  const showAuthTurnstile =
    authMode === 'login'
      ? loginNeedsTurnstile
      : userOpenSettings?.enableMailVerify
      ? verifyCodeNeedsTurnstile
      : registerNeedsTurnstile;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (authMode === 'login' && loginNeedsTurnstile && !cfToken) {
      onToast(lang === 'zh' ? '请先完成人机验证' : 'Please complete the Turnstile challenge');
      return;
    }
    if (authMode === 'register' && registerNeedsTurnstile && !cfToken) {
      onToast(lang === 'zh' ? '请先完成人机验证' : 'Please complete the Turnstile challenge');
      return;
    }
    const gen = accountGenRef.current;
    const sess = sessionKeyRef.current;
    setBusy(true);
    try {
      if (authMode === 'login') {
        const res = await tempMailApi.loginUser(
          apiCfgRef.current,
          email.trim(),
          password,
          loginNeedsTurnstile ? cfToken : undefined,
        );
        if (!isSessionCurrent(gen, sess)) return;
        onLoggedIn(res.jwt);
        setPassword('');
        setCfToken('');
        setCfResetKey((k) => k + 1);
        onToast(lang === 'zh' ? '用户登录成功' : 'Signed in');
      } else {
        await tempMailApi.registerUser(
          apiCfgRef.current,
          email.trim(),
          password,
          code.trim() || undefined,
          registerNeedsTurnstile ? cfToken : undefined,
        );
        if (!isSessionCurrent(gen, sess)) return;
        onToast(lang === 'zh' ? '注册成功，请登录' : 'Registered, please sign in');
        setCfToken('');
        setCfResetKey((k) => k + 1);
        setAuthMode('login');
      }
    } catch (err: unknown) {
      if (!isSessionCurrent(gen, sess)) return;
      setCfToken('');
      setCfResetKey((k) => k + 1);
      onToast(err instanceof Error ? err.message : 'Auth failed');
    } finally {
      if (isSessionCurrent(gen, sess)) setBusy(false);
    }
  };

  const handleSendCode = async () => {
    if (!email.trim()) {
      onToast(lang === 'zh' ? '请先填写邮箱' : 'Enter email first');
      return;
    }
    if (verifyCodeNeedsTurnstile && !cfToken) {
      onToast(lang === 'zh' ? '请先完成人机验证再发送验证码' : 'Complete Turnstile before sending code');
      return;
    }
    const gen = accountGenRef.current;
    const sess = sessionKeyRef.current;
    try {
      await tempMailApi.sendUserVerifyCode(
        apiCfgRef.current,
        email.trim(),
        verifyCodeNeedsTurnstile ? cfToken : undefined,
      );
      if (!isSessionCurrent(gen, sess)) return;
      setCfToken('');
      setCfResetKey((k) => k + 1);
      onToast(lang === 'zh' ? '验证码已发送' : 'Verification code sent');
    } catch (err: unknown) {
      if (!isSessionCurrent(gen, sess)) return;
      setCfToken('');
      setCfResetKey((k) => k + 1);
      onToast(err instanceof Error ? err.message : 'Failed to send code');
    }
  };

  const handleBindCurrent = async () => {
    const gen = accountGenRef.current;
    const sess = sessionKeyRef.current;
    try {
      await tempMailApi.bindCurrentAddress(apiCfgRef.current);
      if (!isSessionCurrent(gen, sess)) return;
      onToast(lang === 'zh' ? '已绑定当前邮箱到账户' : 'Mailbox bound to account');
      loadBound();
      onBoundAddressesChanged?.();
    } catch (err: unknown) {
      if (!isSessionCurrent(gen, sess)) return;
      onToast(err instanceof Error ? err.message : 'Bind failed');
    }
  };

  const handleOpenBound = async (row: BoundAddress) => {
    const gen = accountGenRef.current;
    const sess = sessionKeyRef.current;
    try {
      const res = await tempMailApi.getBoundAddressJwt(apiCfgRef.current, row.id);
      if (!isSessionCurrent(gen, sess)) return;
      onSwitchToMailbox(res.jwt, row.name);
      onToast(`${lang === 'zh' ? '已切换至' : 'Switched to'} ${row.name}`);
    } catch (err: unknown) {
      if (!isSessionCurrent(gen, sess)) return;
      onToast(err instanceof Error ? err.message : 'Switch failed');
    }
  };

  const handleUnbind = async (row: BoundAddress) => {
    if (!window.confirm(lang === 'zh' ? `解除绑定 ${row.name}？` : `Unbind ${row.name}?`)) return;
    const gen = accountGenRef.current;
    const sess = sessionKeyRef.current;
    try {
      await tempMailApi.unbindAddress(apiCfgRef.current, row.id);
      if (!isSessionCurrent(gen, sess)) return;
      onToast(lang === 'zh' ? '已解绑' : 'Unbound');
      loadBound();
      onBoundAddressesChanged?.();
    } catch (err: unknown) {
      if (!isSessionCurrent(gen, sess)) return;
      onToast(err instanceof Error ? err.message : 'Unbind failed');
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferTarget || !transferEmail.trim()) return;
    const gen = accountGenRef.current;
    const sess = sessionKeyRef.current;
    try {
      await tempMailApi.transferAddress(apiCfgRef.current, transferTarget.id, transferEmail.trim());
      if (!isSessionCurrent(gen, sess)) return;
      onToast(lang === 'zh' ? '邮箱转移成功' : 'Address transferred');
      setTransferTarget(null);
      setTransferEmail('');
      loadBound();
      onBoundAddressesChanged?.();
    } catch (err: unknown) {
      if (!isSessionCurrent(gen, sess)) return;
      onToast(err instanceof Error ? err.message : 'Transfer failed');
    }
  };

  // Logged-out view
  if (!userSettings?.user_email) {
    return (
      <div className="stage-scroll">
        <div className="stage-container" style={{ maxWidth: 460, marginTop: 28 }}>
          <MiuixCard padded>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div>
                <h2 style={{ fontSize: 19, fontWeight: 700 }}>
                  {authMode === 'login'
                    ? lang === 'zh' ? '用户账号登录' : 'User Sign In'
                    : lang === 'zh' ? '注册用户账号' : 'Create User Account'}
                </h2>
                <p style={{ fontSize: 12.5, color: 'var(--miuix-on-surface-summary)', marginTop: 3 }}>
                  {lang === 'zh'
                    ? '登录后可跨设备同步和管理你绑定的多个临时邮箱'
                    : 'Sync and manage all your bound mailboxes across devices'}
                </p>
              </div>
              <div className="miuix-segmented">
                <button
                  type="button"
                  className={`miuix-segmented-btn ${authMode === 'login' ? 'active' : ''}`}
                  onClick={() => {
                    setAuthMode('login');
                    setCfToken('');
                    setCfResetKey((k) => k + 1);
                  }}
                >
                  {lang === 'zh' ? '登录' : 'Login'}
                </button>
                <button
                  type="button"
                  className={`miuix-segmented-btn ${authMode === 'register' ? 'active' : ''}`}
                  onClick={() => {
                    setAuthMode('register');
                    setCfToken('');
                    setCfResetKey((k) => k + 1);
                  }}
                  disabled={userOpenSettings?.enable === false}
                >
                  {lang === 'zh' ? '注册' : 'Register'}
                </button>
              </div>
            </div>

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="miuix-label">{lang === 'zh' ? '用户邮箱' : 'User Email'}</label>
                <input
                  className="miuix-input"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="miuix-label">{lang === 'zh' ? '密码' : 'Password'}</label>
                <input
                  className="miuix-input"
                  type="password"
                  autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {authMode === 'register' && userOpenSettings?.enableMailVerify && (
                <div>
                  <label className="miuix-label">{lang === 'zh' ? '邮箱验证码' : 'Verification Code'}</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="miuix-input"
                      required
                      placeholder="6-digit code"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                    />
                    <button
                      type="button"
                      className="miuix-btn miuix-btn-outline"
                      disabled={verifyCodeNeedsTurnstile && !cfToken}
                      onClick={handleSendCode}
                    >
                      {lang === 'zh' ? '发送验证码' : 'Send Code'}
                    </button>
                  </div>
                </div>
              )}

              {showAuthTurnstile && (
                <TurnstileWidget
                  siteKey={openSettings?.cfTurnstileSiteKey}
                  theme={isDark ? 'dark' : 'light'}
                  resetKey={cfResetKey}
                  onToken={setCfToken}
                />
              )}

              <button
                type="submit"
                className="miuix-btn miuix-btn-dark"
                disabled={
                  busy ||
                  (authMode === 'login' && loginNeedsTurnstile && !cfToken) ||
                  (authMode === 'register' && registerNeedsTurnstile && !cfToken)
                }
                style={{ marginTop: 4 }}
              >
                {authMode === 'login' ? <UserCheck size={15} /> : <UserPlus size={15} />}
                {busy
                  ? lang === 'zh' ? '处理中...' : 'Working...'
                  : authMode === 'login'
                  ? lang === 'zh' ? '登录账户' : 'Sign In'
                  : lang === 'zh' ? '立即注册' : 'Register'}
              </button>
            </form>
          </MiuixCard>
        </div>
      </div>
    );
  }

  // Logged-in view
  return (
    <div className="stage-scroll">
      <div className="stage-container">
        {/* Profile Card */}
        <MiuixCard padded>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div className="mail-avatar mail-avatar-lg">
                {(userSettings.user_email[0] || 'U').toUpperCase()}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 19, fontWeight: 700 }}>{userSettings.user_email}</span>
                  {userSettings.user_role?.role && (
                    <span className="miuix-badge miuix-badge-primary">{userSettings.user_role.role}</span>
                  )}
                  {userSettings.is_admin && (
                    <span className="miuix-badge miuix-badge-success">Admin</span>
                  )}
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--miuix-on-surface-summary)', marginTop: 4 }}>
                  {lang === 'zh'
                    ? `已绑定 ${boundAddresses.length} 个邮箱地址`
                    : `${boundAddresses.length} bound mailboxes`}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {currentAddress && (
                <button type="button" className="miuix-btn miuix-btn-tinted" onClick={handleBindCurrent}>
                  <Link2 size={14} />
                  {lang === 'zh' ? '绑定当前邮箱' : 'Bind Current Mailbox'}
                </button>
              )}
              {userSettings.is_admin && (
                <button type="button" className="miuix-btn miuix-btn-outline" onClick={onOpenAdmin}>
                  <Shield size={14} />
                  {lang === 'zh' ? '进入管理后台' : 'Open Admin'}
                </button>
              )}
              <button type="button" className="miuix-btn miuix-btn-danger" onClick={onLogout}>
                <LogOut size={14} />
                {lang === 'zh' ? '退出登录' : 'Sign Out'}
              </button>
            </div>
          </div>
        </MiuixCard>

        {/* Bound Addresses List */}
        <MiuixCard>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '16px 22px',
              borderBottom: '1px solid var(--miuix-divider)',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 16.5 }}>
              {lang === 'zh' ? '我绑定的邮箱地址' : 'My Bound Mailboxes'}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                className="miuix-input"
                style={{ width: 240, height: 36, minHeight: 36, padding: '0 12px' }}
                placeholder={lang === 'zh' ? '筛选邮箱...' : 'Filter...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="button" className="miuix-btn miuix-btn-outline miuix-btn-sm" onClick={loadBound} disabled={loadingBound}>
                {lang === 'zh' ? '刷新' : 'Refresh'}
              </button>
            </div>
          </div>

          <div className="miuix-table-wrap">
            <table className="miuix-table">
              <thead>
                <tr>
                  <th>{lang === 'zh' ? '邮箱地址' : 'Address'}</th>
                  <th>{lang === 'zh' ? '收件 / 发件' : 'Inbox / Sent'}</th>
                  <th>{lang === 'zh' ? '创建时间' : 'Created'}</th>
                  <th style={{ textAlign: 'right' }}>{lang === 'zh' ? '操作' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody>
                {boundAddresses.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: 36, color: 'var(--miuix-on-surface-summary)' }}>
                      <Mail size={24} style={{ marginBottom: 6, opacity: 0.5 }} />
                      <div>{lang === 'zh' ? '暂无已绑定邮箱' : 'No bound mailboxes yet'}</div>
                    </td>
                  </tr>
                ) : (
                  boundAddresses.map((row) => (
                    <tr key={row.id}>
                      <td style={{ fontWeight: 600 }}>
                        {row.name}
                        {row.name === currentAddress && (
                          <span className="miuix-badge miuix-badge-success" style={{ marginLeft: 8 }}>
                            {lang === 'zh' ? '当前' : 'Active'}
                          </span>
                        )}
                      </td>
                      <td className="miuix-tabular">
                        {row.mail_count} / {row.send_count}
                      </td>
                      <td className="miuix-tabular" style={{ color: 'var(--miuix-on-surface-summary)' }}>{row.created_at}</td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="miuix-btn miuix-btn-tinted miuix-btn-sm"
                            onClick={() => handleOpenBound(row)}
                          >
                            <ExternalLink size={14} />
                            {lang === 'zh' ? '进入' : 'Open'}
                          </button>
                          <button
                            type="button"
                            className="miuix-btn miuix-btn-outline miuix-btn-sm"
                            disabled={loadingCredId === row.id}
                            onClick={() => handleShowCredential(row)}
                            title={lang === 'zh' ? '查看地址凭证 (JWT)' : 'View Address Credential'}
                          >
                            <KeyRound size={14} />
                            {loadingCredId === row.id ? '...' : lang === 'zh' ? '地址凭证' : 'Credential'}
                          </button>
                          <button
                            type="button"
                            className="miuix-btn miuix-btn-outline miuix-btn-sm"
                            onClick={() => setTransferTarget(row)}
                            title={lang === 'zh' ? '转移给其他用户' : 'Transfer'}
                          >
                            <ArrowRightLeft size={14} />
                          </button>
                          <button
                            type="button"
                            className="miuix-btn miuix-btn-danger miuix-btn-sm"
                            onClick={() => handleUnbind(row)}
                            title={lang === 'zh' ? '解绑' : 'Unbind'}
                          >
                            <Unlink size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </MiuixCard>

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
                    onSwitchToMailbox(credentialInfo.jwt, credentialInfo.address);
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

        <MiuixDialog
          open={Boolean(transferTarget)}
          title={lang === 'zh' ? '转移邮箱所有权' : 'Transfer Mailbox'}
          subtitle={transferTarget?.name}
          onClose={() => setTransferTarget(null)}
        >
          <form onSubmit={handleTransfer} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="miuix-label">{lang === 'zh' ? '目标用户邮箱' : 'Target User Email'}</label>
              <input
                className="miuix-input"
                type="email"
                required
                placeholder="target@example.com"
                value={transferEmail}
                onChange={(e) => setTransferEmail(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="miuix-btn miuix-btn-outline" onClick={() => setTransferTarget(null)}>
                {lang === 'zh' ? '取消' : 'Cancel'}
              </button>
              <button type="submit" className="miuix-btn miuix-btn-primary">
                {lang === 'zh' ? '确认转移' : 'Transfer'}
              </button>
            </div>
          </form>
        </MiuixDialog>
      </div>
    </div>
  );
}
