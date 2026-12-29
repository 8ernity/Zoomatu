import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';

export default function ToastContainer() {
  const { toasts, dismissToast } = useAppState();
  if (!toasts.length) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'error'
              ? AlertCircle
              : Info;
        return (
          <div
            key={toast.id}
            className={`toast${toast.variant !== 'default' ? ` toast--${toast.variant}` : ''}`}
          >
            <Icon size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span style={{ flex: 1 }}>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#FFFFFF',
                padding: 4,
                display: 'inline-flex',
              }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
