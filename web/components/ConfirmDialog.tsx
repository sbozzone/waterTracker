'use client';

/** Small centered confirmation modal, scoped to the phone shell. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      onClick={onCancel}
      role="presentation"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'rgba(6, 22, 48, 0.4)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="card pop-in"
        style={{ width: '100%', maxWidth: 320, background: 'var(--surface-strong)' }}
      >
        <div className="h-sub" style={{ marginBottom: message ? 8 : 20 }}>{title}</div>
        {message && (
          <div className="muted" style={{ fontSize: 14, marginBottom: 20, lineHeight: 1.45 }}>{message}</div>
        )}
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-ghost" style={{ height: 48, fontSize: 15 }} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button className="btn-primary" style={{ height: 48, fontSize: 15 }} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
