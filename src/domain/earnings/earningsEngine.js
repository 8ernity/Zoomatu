/**
 * Earnings calculation engine — derives EVERY total, breakdown, trend bar, and
 * payout reconciliation directly from the canonical ledger entries.
 */

import {
  DEMO_MONTH_PREFIX,
  DEMO_TODAY_KEY,
  DEMO_WEEK_END_KEY,
  DEMO_WEEK_START_KEY,
  LEDGER_TYPE,
  ORDER_STATUS,
} from '../shared/constants.js';

function isInWeek(dateKey) {
  return dateKey >= DEMO_WEEK_START_KEY && dateKey <= DEMO_WEEK_END_KEY;
}

function isInMonth(dateKey) {
  return Boolean(dateKey && dateKey.startsWith(DEMO_MONTH_PREFIX));
}

export function filterLedgerByPeriod(ledger, period) {
  if (period === 'today') return ledger.filter((e) => e.dateKey === DEMO_TODAY_KEY);
  if (period === 'week') return ledger.filter((e) => isInWeek(e.dateKey));
  if (period === 'month') return ledger.filter((e) => isInMonth(e.dateKey));
  return ledger;
}

export function calculateEarningsSummary(ledger, period = 'week') {
  const rows = filterLedgerByPeriod(ledger, period);

  let orderEarningsPaise = 0;
  let incentivesPaise = 0;
  let peakBonusPaise = 0;
  let tipsPaise = 0;
  let adjustmentPaise = 0;

  for (const row of rows) {
    const amt = Number.isFinite(row.amountPaise) ? row.amountPaise : 0;
    switch (row.type) {
      case LEDGER_TYPE.ORDER_EARNING:
        orderEarningsPaise += amt;
        break;
      case LEDGER_TYPE.INCENTIVE:
        incentivesPaise += amt;
        break;
      case LEDGER_TYPE.PEAK_BONUS:
        peakBonusPaise += amt;
        break;
      case LEDGER_TYPE.TIP:
        tipsPaise += amt;
        break;
      case LEDGER_TYPE.ADJUSTMENT:
        adjustmentPaise += amt;
        break;
      default:
        break;
    }
  }

  const totalPaise =
    orderEarningsPaise + incentivesPaise + peakBonusPaise + tipsPaise + adjustmentPaise;

  return {
    period,
    totalPaise,
    orderEarningsPaise,
    incentivesPaise,
    peakBonusPaise,
    tipsPaise,
    adjustmentPaise,
    tipsAndSurgePaise: tipsPaise + peakBonusPaise,
    entries: rows,
  };
}

export function calculateWeeklyTrend(ledger, weeklyHistoryMeta, orders) {
  const todayOrdersCount = orders.filter(
    (o) => o.dateKey === DEMO_TODAY_KEY && o.status === ORDER_STATUS.DELIVERED
  ).length;

  const days = [
    ...weeklyHistoryMeta.map((d) => ({
      dateKey: d.dateKey,
      label: d.label,
      deliveries: d.deliveries,
      onTimeCount: d.onTimeCount,
      isToday: false,
    })),
    {
      dateKey: DEMO_TODAY_KEY,
      label: 'Sun',
      deliveries: todayOrdersCount,
      onTimeCount: orders.filter(
        (o) => o.dateKey === DEMO_TODAY_KEY && o.status === ORDER_STATUS.DELIVERED && o.onTime !== false
      ).length,
      isToday: true,
    },
  ];

  const series = days.map((d) => {
    const dayAmountPaise = ledger
      .filter((e) => e.dateKey === d.dateKey)
      .reduce((sum, e) => sum + e.amountPaise, 0);
    return {
      ...d,
      amountPaise: dayAmountPaise,
    };
  });

  const weekTotalPaise = series.reduce((s, d) => s + d.amountPaise, 0);
  const weekDeliveries = series.reduce((s, d) => s + d.deliveries, 0);
  const weekOnTime = series.reduce((s, d) => s + d.onTimeCount, 0);

  return {
    series,
    weekTotalPaise,
    avgDailyPaise: Math.round(weekTotalPaise / Math.max(1, series.length)),
    weekDeliveries,
    weekOnTime,
  };
}

export function calculatePayoutBalances(state) {
  const weeklySummary = calculateEarningsSummary(state.ledger, 'week');
  const settledWeekly = state.settledWeeklyAmountPaise || 0;
  const availableBalancePaise = Math.max(0, weeklySummary.totalPaise - settledWeekly);
  return {
    weeklyTotalPaise: weeklySummary.totalPaise,
    settledWeeklyPaise: settledWeekly,
    availableBalancePaise,
    lastPayout: state.payouts[0] || null,
  };
}
