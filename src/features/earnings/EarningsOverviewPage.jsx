import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bike,
  Trophy,
  Zap,
  HeartHandshake,
  Landmark,
  ChevronRight,
} from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import {
  calculateEarningsSummary,
  calculatePayoutBalances,
  calculateWeeklyTrend,
} from '../../domain/earnings/earningsEngine.js';
import { DEMO_TODAY_KEY, ORDER_STATUS } from '../../domain/shared/constants.js';
import { formatCompactRupees, formatPaise } from '../../utils/formatters.js';
import Badge from '../../components/common/Badge.jsx';
import BarChart from '../../components/common/BarChart.jsx';
import BottomNav from '../../components/navigation/BottomNav.jsx';

const PERIOD_LABELS = {
  today: "Today's Earnings (28 Dec)",
  week: 'Weekly Earnings (22–28 Dec)',
  month: 'Monthly Earnings (Dec 2026)',
};

export default function EarningsOverviewPage() {
  const { state } = useAppState();
  const [period, setPeriod] = useState('week');

  const todaySummary = calculateEarningsSummary(state.ledger, 'today');
  const weekSummary = calculateEarningsSummary(state.ledger, 'week');
  const monthSummary = calculateEarningsSummary(state.ledger, 'month');
  const activeSummary =
    period === 'today' ? todaySummary : period === 'month' ? monthSummary : weekSummary;

  const { series, avgDailyPaise, weekDeliveries } = calculateWeeklyTrend(
    state.ledger,
    state.weeklyHistoryMeta,
    state.orders
  );
  const { availableBalancePaise } = calculatePayoutBalances(state);

  const todayDeliveries = state.orders.filter(
    (o) => o.dateKey === DEMO_TODAY_KEY && o.status === ORDER_STATUS.DELIVERED
  ).length;
  const periodDeliveriesLabel =
    period === 'today'
      ? `${todayDeliveries} deliveries`
      : period === 'week'
        ? `${weekDeliveries} deliveries`
        : `${268 + weekDeliveries} deliveries`;

  const chartItems = series.map((day) => ({
    label: day.label,
    value: day.amountPaise,
    displayValue: formatCompactRupees(day.amountPaise),
    active: day.isToday,
  }));

  return (
    <>
      <header className="app-header">
        <div className="app-header__row">
          <h1 className="app-header__title">Earnings</h1>
          <Badge variant="success" dot dotColor="success">
            Payout: Wed, 30 Dec
          </Badge>
        </div>

        <div className="period-tabs" role="tablist" aria-label="Select earnings period">
          {[
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={period === item.id}
              className={`period-tab${period === item.id ? ' period-tab--active' : ''}`}
              onClick={() => setPeriod(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="page-main page-main--with-nav">
        {/* Main Period Summary Card (matches Stitch 09) */}
        <section className="card" aria-label="Selected period earnings total">
          <div className="row--between" style={{ alignItems: 'flex-start' }}>
            <div className="col" style={{ gap: 4 }}>
              <span className="text-secondary" style={{ fontSize: 13, fontWeight: 500 }}>
                {PERIOD_LABELS[period]}
              </span>
              <span
                className="tabular-nums"
                style={{ fontSize: 32, fontWeight: 700, lineHeight: '36px', letterSpacing: '-0.5px' }}
              >
                {formatPaise(activeSummary.totalPaise)}
              </span>
            </div>
            <Link to="/earnings/payouts" className="badge badge--primary" style={{ padding: '6px 12px' }}>
              <span>Payouts</span>
              <ChevronRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <hr className="divider" />

          <div className="grid-3">
            <div className="col" style={{ borderRight: '1px solid var(--color-border)', paddingRight: 6 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>Today</span>
              <span className="tabular-nums" style={{ fontSize: 16, fontWeight: 700 }}>
                {formatPaise(todaySummary.totalPaise)}
              </span>
            </div>
            <div className="col" style={{ borderRight: '1px solid var(--color-border)', paddingRight: 6, paddingLeft: 4 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>This Week</span>
              <span className="tabular-nums" style={{ fontSize: 16, fontWeight: 700 }}>
                {formatPaise(weekSummary.totalPaise)}
              </span>
            </div>
            <div className="col" style={{ paddingLeft: 4 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>This Month</span>
              <span className="tabular-nums" style={{ fontSize: 16, fontWeight: 700 }}>
                {formatPaise(monthSummary.totalPaise)}
              </span>
            </div>
          </div>
        </section>

        {/* Daily Trend Bar Chart (matches Stitch 09) */}
        <section className="card" aria-label="Daily earnings trend chart">
          <div className="row--between">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Daily Trend</h2>
            <span className="text-secondary tabular-nums" style={{ fontSize: 13 }}>
              Avg {formatPaise(avgDailyPaise)} / day
            </span>
          </div>

          <BarChart
            items={chartItems}
            ariaLabel="Daily earnings bar chart from Monday to Sunday"
          />
        </section>

        {/* Earnings Breakdown Card (reconciles 100% with active period total) */}
        <section className="card" aria-label="Earnings breakdown">
          <div className="row--between">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Earnings Breakdown</h2>
            <span className="text-secondary tabular-nums" style={{ fontSize: 13 }}>
              {periodDeliveriesLabel}
            </span>
          </div>

          <div className="col" style={{ gap: 2 }}>
            <div className="row--between" style={{ padding: '10px 0' }}>
              <div className="row" style={{ gap: 10 }}>
                <Bike size={18} color="var(--color-on-surface-secondary)" aria-hidden="true" />
                <span style={{ fontSize: 14 }}>Order Earnings</span>
              </div>
              <span className="tabular-nums" style={{ fontSize: 15, fontWeight: 600 }}>
                {formatPaise(activeSummary.orderEarningsPaise)}
              </span>
            </div>
            <hr className="divider" />

            <div className="row--between" style={{ padding: '10px 0' }}>
              <div className="row" style={{ gap: 10 }}>
                <Trophy size={18} color="var(--color-success)" aria-hidden="true" />
                <span style={{ fontSize: 14 }}>Incentives Earned</span>
              </div>
              <span className="tabular-nums text-success" style={{ fontSize: 15, fontWeight: 600 }}>
                {formatPaise(activeSummary.incentivesPaise)}
              </span>
            </div>
            <hr className="divider" />

            <div className="row--between" style={{ padding: '10px 0' }}>
              <div className="row" style={{ gap: 10 }}>
                <Zap size={18} color="var(--color-primary)" aria-hidden="true" />
                <span style={{ fontSize: 14 }}>Peak-Hour Bonuses</span>
              </div>
              <span className="tabular-nums" style={{ fontSize: 15, fontWeight: 600 }}>
                {formatPaise(activeSummary.peakBonusPaise)}
              </span>
            </div>
            <hr className="divider" />

            <div className="row--between" style={{ padding: '10px 0' }}>
              <div className="row" style={{ gap: 10 }}>
                <HeartHandshake size={18} color="var(--color-on-warning-soft)" aria-hidden="true" />
                <span style={{ fontSize: 14 }}>Customer Tips</span>
              </div>
              <span className="tabular-nums" style={{ fontSize: 15, fontWeight: 600 }}>
                {formatPaise(activeSummary.tipsPaise)}
              </span>
            </div>
          </div>
        </section>

        {/* Link to Payouts & Transaction Ledger */}
        <Link
          to="/earnings/payouts"
          className="card card--interactive"
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div className="row" style={{ gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: 'var(--color-primary-soft)',
                color: 'var(--color-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Landmark size={20} aria-hidden="true" />
            </div>
            <div className="col" style={{ gap: 2 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>Payouts &amp; Transaction Ledger</h3>
              <p className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                Available balance {formatPaise(availableBalancePaise)} · View bank details
              </p>
            </div>
          </div>
          <ChevronRight size={19} color="var(--color-on-surface-secondary)" aria-hidden="true" />
        </Link>
      </main>

      <BottomNav />
    </>
  );
}
