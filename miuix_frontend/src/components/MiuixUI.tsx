import React from 'react';

export function MiuixCard({
  children,
  padded = false,
  pressable = false,
  className = '',
  style,
  onClick,
}: {
  children: React.ReactNode;
  padded?: boolean;
  pressable?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}) {
  return (
    <div
      className={`miuix-card ${padded ? 'miuix-card-padded' : ''} ${pressable ? 'miuix-pressable' : ''} ${className}`}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function MiuixSwitch({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      className="miuix-switch"
      data-checked={checked ? 'true' : 'false'}
      onClick={() => onChange(!checked)}
    />
  );
}

export function MiuixDialog({
  open,
  title,
  subtitle,
  maxWidth = 520,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  maxWidth?: number;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="miuix-dialog-backdrop" onClick={onClose}>
      <div
        className="miuix-dialog-surface"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.28 }}>
              {title}
            </h2>
            {subtitle && (
              <p style={{ fontSize: 13.5, color: 'var(--miuix-on-surface-summary)', marginTop: 4 }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="miuix-btn miuix-btn-secondary miuix-btn-icon"
            style={{ borderRadius: '50%', flexShrink: 0 }}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
