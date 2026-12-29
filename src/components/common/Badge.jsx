import React from 'react';

export default function Badge({
  variant = 'neutral',
  square = false,
  dot = false,
  dotColor,
  icon: Icon,
  children,
  className = '',
}) {
  return (
    <span
      className={`badge badge--${variant}${square ? ' badge--square' : ''}${className ? ` ${className}` : ''}`}
    >
      {dot && (
        <span
          className={`badge__dot${dotColor ? ` badge__dot--${dotColor}` : ''}`}
          aria-hidden="true"
        />
      )}
      {Icon && <Icon size={13} aria-hidden="true" />}
      {children}
    </span>
  );
}
