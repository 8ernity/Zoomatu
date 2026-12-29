import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function PageHeader({
  title,
  subtitle,
  showBack = false,
  backTo,
  right,
  children,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="app-header">
      <div className="app-header__row">
        <div className="app-header__left">
          {showBack && (
            <button
              type="button"
              className="icon-btn"
              onClick={handleBack}
              aria-label="Go back"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
          )}
          <div style={{ minWidth: 0 }}>
            <h1 className="app-header__title">{title}</h1>
            {subtitle && <p className="app-header__subtitle">{subtitle}</p>}
          </div>
        </div>
        {right && <div style={{ flexShrink: 0 }}>{right}</div>}
      </div>
      {children}
    </header>
  );
}
