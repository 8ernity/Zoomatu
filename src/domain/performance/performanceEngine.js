/**
 * Performance metrics derivation — all percentages are calculated from numerator / denominator.
 */

import { DEMO_TODAY_KEY, ORDER_STATUS } from '../shared/constants.js';
import { calculateWeeklyTrend } from '../earnings/earningsEngine.js';

export function calculatePerformanceMetrics(state, period = 'week') {
  const todayDelivered = state.orders.filter(
    (o) => o.dateKey === DEMO_TODAY_KEY && o.status === ORDER_STATUS.DELIVERED
  );
  const todayOnTime = todayDelivered.filter((o) => o.onTime !== false).length;
  const todayTotal = todayDelivered.length;

  const { weekDeliveries, weekOnTime } = calculateWeeklyTrend(
    state.ledger,
    state.weeklyHistoryMeta,
    state.orders
  );

  const stats = state.acceptanceStats;

  if (period === 'today') {
    const offeredToday = stats.todayAccepted + stats.todayDeclined + stats.todayExpired;
    const acceptancePct = offeredToday > 0 ? Math.round((stats.todayAccepted / offeredToday) * 100) : 100;
    const onTimePct = todayTotal > 0 ? Math.round((todayOnTime / todayTotal) * 100) : 100;
    const completionDenom = todayTotal + (stats.cancellationsToday || 0);
    const completionPct = completionDenom > 0 ? Math.round((todayTotal / completionDenom) * 100) : 100;

    return {
      period: 'today',
      periodLabel: 'Daily (28 Dec)',
      ratingAverage: state.partner.ratingAverage,
      ratingCount: state.partner.ratingCount,
      completedDeliveries: todayTotal,
      comparisonLabel: 'Active demo shift',
      loginMinutes: state.partner.todayLoginMinutes,
      loginSubLabel: 'Active today',
      onTimeCount: todayOnTime,
      onTimeTotal: todayTotal,
      onTimePct,
      acceptancePct,
      completionPct,
    };
  }

  const offeredWeek = stats.weekAccepted + stats.weekDeclined + stats.weekExpired;
  const acceptancePct = offeredWeek > 0 ? Math.round((stats.weekAccepted / offeredWeek) * 100) : 100;
  const onTimePct = weekDeliveries > 0 ? Math.round((weekOnTime / weekDeliveries) * 100) : 100;
  const completionDenom = weekDeliveries + (stats.cancellationsToday || 0);
  const completionPct = completionDenom > 0 ? Math.round((weekDeliveries / completionDenom) * 100) : 100;

  return {
    period: 'week',
    periodLabel: 'Weekly (22–28 Dec)',
    ratingAverage: state.partner.ratingAverage,
    ratingCount: state.partner.ratingCount,
    completedDeliveries: weekDeliveries,
    comparisonLabel: '+8 vs last week',
    loginMinutes: state.partner.weekLoginMinutes,
    loginSubLabel: 'Avg 6h 20m / day',
    onTimeCount: weekOnTime,
    onTimeTotal: weekDeliveries,
    onTimePct,
    acceptancePct,
    completionPct,
  };
}
