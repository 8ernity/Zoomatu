import React, { useEffect, useState } from 'react';
import { formatPaise } from '../../utils/formatters.js';

/**
 * Smoothly counts upward from ₹0 to targetPaise (integer paise).
 * Respects prefers-reduced-motion by jumping immediately to final value.
 * Never delays actual state/earnings updates.
 */
export default function AnimatedRupeeCounter({
  targetPaise = 0,
  durationMs = 950,
  prefix = '+',
  className = '',
  style,
}) {
  const safeTarget = Number.isFinite(targetPaise) ? Math.max(0, Math.round(targetPaise)) : 0;

  const [displayPaise, setDisplayPaise] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return safeTarget;
    }
    return 0;
  });

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduced || durationMs <= 0 || safeTarget === 0) {
      setDisplayPaise(safeTarget);
      return undefined;
    }

    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Cubic ease-out for crisp, satisfying deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      // Round to nearest ₹1 (100 paise) during animation, exact paise at end
      const next =
        progress >= 1
          ? safeTarget
          : Math.round((safeTarget * eased) / 100) * 100;
      setDisplayPaise(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [safeTarget, durationMs]);

  return (
    <span className={`tabular-nums ${className}`} style={style} aria-label={`${prefix}${formatPaise(safeTarget)}`}>
      {prefix}
      {formatPaise(displayPaise)}
    </span>
  );
}
