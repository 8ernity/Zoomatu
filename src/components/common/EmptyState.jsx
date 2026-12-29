import React from 'react';

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      {Icon && (
        <div className="empty-state__icon">
          <Icon size={24} aria-hidden="true" />
        </div>
      )}
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>{title}</h2>
      {description && (
        <p className="text-secondary" style={{ fontSize: 14, maxWidth: 280 }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: 4 }}>{action}</div>}
    </div>
  );
}
