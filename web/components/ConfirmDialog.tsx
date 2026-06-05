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
        background: 'rgba(10,42,58,0.35)',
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
        className="card fade-in"
        style={{ width: '100%', maxWidth: 320 }}
      >
        <div className="h-sub" style={{ marginBottom: message ? 8 : 20 }}>{title}</div>
        {message && (
          <div className="muted" style={{ fontSize: 14, marginBottom: 20 }}>{message}</div>
        )}
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-ghost" style={{ height: 48, fontSize: 16 }} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button className="btn-primary" style={{ height: 48, fontSize: 16 }} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
