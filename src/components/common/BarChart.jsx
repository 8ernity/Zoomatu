import React from 'react';

export default function BarChart({ items, ariaLabel }) {
  const maxVal = Math.max(1, ...items.map((item) => item.value));

  return (
    <div className="bar-chart" role="img" aria-label={ariaLabel}>
      {items.map((item) => {
        const heightPct = Math.max(18, Math.round((item.value / maxVal) * 100));
        return (
          <div className="bar-chart__col" key={item.label}>
            <span
              className={`bar-chart__val${item.active ? ' bar-chart__val--active' : ''}`}
            >
              {item.displayValue}
            </span>
            <div className="bar-chart__bar-wrap">
              <div
                className={`bar-chart__bar${item.active ? ' bar-chart__bar--active' : ''}`}
                style={{ height: `${heightPct}%` }}
                title={`${item.label}: ${item.displayValue}`}
              />
            </div>
            <span
              className={`bar-chart__day${item.active ? ' bar-chart__day--active' : ''}`}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
