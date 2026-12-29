import React, { useState } from 'react';
import { Star, Award } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { calculatePerformanceMetrics } from '../../domain/performance/performanceEngine.js';
import { calculateWeeklyTrend } from '../../domain/earnings/earningsEngine.js';
import { formatDurationShort } from '../../utils/formatters.js';
import PageHeader from '../../components/navigation/PageHeader.jsx';
import Badge from '../../components/common/Badge.jsx';
import BarChart from '../../components/common/BarChart.jsx';

export default function PerformancePage() {
  const { state } = useAppState();
  const [period, setPeriod] = useState('week');

  const perf = calculatePerformanceMetrics(state, period);
  const { series, weekDeliveries } = calculateWeeklyTrend(
    state.ledger,
    state.weeklyHistoryMeta,
    state.orders
  );

  const chartItems = series.map((day) => ({
    label: day.label,
    value: day.deliveries,
    displayValue: String(day.deliveries),
    active: day.isToday,
  }));

  return (
    <>
      <PageHeader
        title="Performance"
        showBack
        backTo="/profile"
        right={<Badge variant="warning">Gold Tier (Demo)</Badge>}
      >
        <div className="period-tabs period-tabs--two" role="tablist" aria-label="Select performance period">
          <button
            type="button"
            role="tab"
            aria-selected={period === 'today'}
            className={`period-tab${period === 'today' ? ' period-tab--active' : ''}`}
            onClick={() => setPeriod('today')}
          >
            Daily
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={period === 'week'}
            className={`period-tab${period === 'week' ? ' period-tab--active' : ''}`}
            onClick={() => setPeriod('week')}
          >
            Weekly (22–28 Dec)
          </button>
        </div>
      </PageHeader>

      <main className="page-main">
        {/* Overall Rating Card (matches Stitch 13) */}
        <section className="card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '999px',
                background: 'var(--color-warning-soft)',
                color: '#B87A00',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Star size={24} fill="#D99B16" color="#D99B16" aria-hidden="true" />
            </div>
            <div className="col" style={{ gap: 2 }}>
              <span className="text-secondary" style={{ fontSize: 13 }}>Overall Customer Rating</span>
              <div className="row--baseline" style={{ gap: 8 }}>
                <span className="tabular-nums" style={{ fontSize: 28, fontWeight: 700, lineHeight: '32px' }}>
                  {perf.ratingAverage.toFixed(1)}
                </span>
                <span className="text-success" style={{ fontSize: 13, fontWeight: 600 }}>
                  Demo sample
                </span>
              </div>
            </div>
          </div>
          <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
            {perf.ratingCount} ratings
          </span>
        </section>

        {/* 4 Metric Tiles */}
        <div className="grid-2">
          <div className="card card--compact">
            <span className="text-secondary" style={{ fontSize: 13 }}>Completed Deliveries</span>
            <span className="tabular-nums" style={{ fontSize: 26, fontWeight: 700 }}>
              {perf.completedDeliveries}
            </span>
            <span className="text-success" style={{ fontSize: 12, fontWeight: 600 }}>
              {perf.comparisonLabel}
            </span>
          </div>

          <div className="card card--compact">
            <span className="text-secondary" style={{ fontSize: 13 }}>Login Hours</span>
            <span className="tabular-nums" style={{ fontSize: 24, fontWeight: 700 }}>
              {formatDurationShort(perf.loginMinutes)}
            </span>
            <span className="text-secondary" style={{ fontSize: 12 }}>
              {perf.loginSubLabel}
            </span>
          </div>

          <div className="card card--compact">
            <span className="text-secondary" style={{ fontSize: 13 }}>On-Time Delivery</span>
            <span className="tabular-nums text-success" style={{ fontSize: 26, fontWeight: 700 }}>
              {perf.onTimePct}%
            </span>
            <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
              {perf.onTimeCount} of {perf.onTimeTotal} on time
            </span>
          </div>

          <div className="card card--compact">
            <span className="text-secondary" style={{ fontSize: 13 }}>Acceptance Rate</span>
            <span className="tabular-nums" style={{ fontSize: 26, fontWeight: 700 }}>
              {perf.acceptancePct}%
            </span>
            <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
              Completion: {perf.completionPct}%
            </span>
          </div>
        </div>

        {/* Weekly Activity Chart */}
        <section className="card" aria-label="Weekly deliveries activity chart">
          <div className="row--between">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Weekly Activity</h2>
            <span className="text-secondary tabular-nums" style={{ fontSize: 13 }}>
              {weekDeliveries} deliveries
            </span>
          </div>
          <BarChart
            items={chartItems}
            ariaLabel="Completed deliveries per day from Monday to Sunday"
          />
        </section>

        {/* Gold Tier Demo Card */}
        <section className="card" aria-label="Demo tier milestone">
          <div className="row--between">
            <div className="row" style={{ gap: 8 }}>
              <Award size={19} color="#B87A00" aria-hidden="true" />
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>Gold Tier Milestone (Demo)</h2>
            </div>
            <span className="text-success" style={{ fontSize: 13, fontWeight: 600 }}>Active</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: '82%' }} />
          </div>
          <p className="text-secondary" style={{ fontSize: 13 }}>
            Sample performance summary for demo purposes only. Does not represent official Zomato tier thresholds or ranking policy.
          </p>
        </section>
      </main>
    </>
  );
}
