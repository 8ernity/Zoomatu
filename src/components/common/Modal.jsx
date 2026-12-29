import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  variant = 'sheet',
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isDialog = variant === 'dialog';

  return (
    <div
      className={`overlay-backdrop${isDialog ? ' overlay-backdrop--center' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className={isDialog ? 'modal-dialog' : 'modal-sheet'}>
        {!isDialog && <div className="sheet-handle" aria-hidden="true" />}
        <div className="row--between" style={{ alignItems: 'flex-start' }}>
          <div className="col" style={{ gap: 2 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600 }}>{title}</h2>
            {subtitle && (
              <p className="text-secondary" style={{ fontSize: 13 }}>
                {subtitle}
              </p>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close modal"
              style={{ width: 36, height: 36 }}
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
