import React, { useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Award, CheckCircle2, Sparkles } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { DEMO_TODAY_KEY, ORDER_STATUS } from '../../domain/shared/constants.js';
import { calculateEarningsSummary } from '../../domain/earnings/earningsEngine.js';
import { evaluateOffer } from '../../domain/incentives/incentiveEngine.js';
import { detectDeliveryAchievements } from '../../domain/achievements/achievementEngine.js';
import { formatDistanceKm, formatPaise, formatTime } from '../../utils/formatters.js';
import AnimatedRupeeCounter from '../../components/common/AnimatedRupeeCounter.jsx';
import Badge from '../../components/common/Badge.jsx';
import './DeliverySuccess.css';

export default function DeliverySuccessPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { state, markAchievementsShown } = useAppState();

  const order = state.orders.find((o) => o.id === orderId) || state.orders[0];
  const todayEarnings = calculateEarningsSummary(state.ledger, 'today');
  const todayDeliveries = state.orders.filter(
    (o) => o.dateKey === DEMO_TODAY_KEY && o.status === ORDER_STATUS.DELIVERED
  ).length;
  const gboOfferDef = state.incentives.find((i) => i.id === 'offer_gbo_daily');
  const gbo = gboOfferDef ? evaluateOffer(gboOfferDef, state) : null;

  const orderEarnedPaise = (order?.basePaise || 0) + (order?.surgePaise || 0);

  // Detect new achievements once for this completed order without re-firing
  const recordedRef = useRef(false);
  const newAchievements = useMemo(
    () => detectDeliveryAchievements(state, order?.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [order?.id]
  );

  useEffect(() => {
    if (recordedRef.current || !newAchievements.length) return;
    recordedRef.current = true;
    markAchievementsShown?.(newAchievements.map((a) => a.id));
  }, [newAchievements, markAchievementsShown]);

  return (
    <div className="achievement-backdrop" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <main className="page-main" style={{ paddingTop: 26, paddingBottom: 148 }}>
        {/* Achievement Celebration Card (matches Stitch 07 + smooth entrance & money counter) */}
        <section className="card achievement-card" aria-label="Delivery completed achievement">
          <div className="achievement-icon-wrap" aria-hidden="true">
            <span className="achievement-sparkle achievement-sparkle--1" />
            <span className="achievement-sparkle achievement-sparkle--2" />
            <span className="achievement-sparkle achievement-sparkle--3" />
            <span className="achievement-sparkle achievement-sparkle--4" />
            <svg className="achievement-check-svg" viewBox="0 0 48 48">
              <circle className="achievement-check-circle" cx="24" cy="24" r="19" />
              <path className="achievement-check-path" d="M15 24.5 L21.5 31 L33.5 18" />
            </svg>
          </div>

          <h1 className="achievement-stagger-1" style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
            Delivery Completed!
          </h1>

          <div className="row achievement-stagger-1" style={{ gap: 10 }}>
            <span className="badge badge--neutral mono">#{order?.displayId || 'ZMT-8492'}</span>
            <span className="text-secondary tabular-nums" style={{ fontSize: 13 }}>
              {order?.deliveredAt ? formatTime(order.deliveredAt) : '12:04 PM'} · {order?.expectedMinutes || 24} min
            </span>
          </div>

          <hr className="divider" style={{ margin: '6px 0' }} />

          <div className="row--between achievement-stagger-2" style={{ width: '100%', alignItems: 'center' }}>
            <div className="col" style={{ alignItems: 'flex-start', gap: 4 }}>
              <span className="text-secondary" style={{ fontSize: 14 }}>Earned for this order</span>
              <span className="achievement-credited-pill">
                <CheckCircle2 size={12} aria-hidden="true" />
                <span>Credited to demo earnings</span>
              </span>
            </div>
            <AnimatedRupeeCounter
              targetPaise={orderEarnedPaise}
              durationMs={950}
              prefix="+"
              className="text-success"
              style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.4px' }}
            />
          </div>

          <div
            className="row--between text-secondary tabular-nums achievement-stagger-2"
            style={{ width: '100%', fontSize: 12 }}
          >
            <span>
              Base {formatPaise(order?.basePaise || 0)}
              {order?.surgePaise > 0 ? ` · Peak Surge ${formatPaise(order.surgePaise)}` : ''}
            </span>
            <span>{formatDistanceKm(order?.distanceMeters?.total || 0)} total</span>
          </div>
        </section>

        {/* Newly Unlocked Milestones (only shown when real conditions are met) */}
        {newAchievements.length > 0 && (
          <section className="card achievement-milestone-card" aria-label="Milestone unlocked">
            {newAchievements.map((ach) => (
              <div key={ach.id} className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: 'var(--color-warning-soft)',
                    color: '#A16800',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Award size={20} aria-hidden="true" />
                </div>
                <div className="col" style={{ gap: 2, flex: 1 }}>
                  <div className="row--between">
                    <strong style={{ fontSize: 14 }}>{ach.title}</strong>
                    <Badge variant="warning" icon={Sparkles}>
                      {ach.badge}
                    </Badge>
                  </div>
                  <span className="text-secondary" style={{ fontSize: 12 }}>
                    {ach.description}
                  </span>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Route Summary Card */}
        <section className="card achievement-stagger-3" aria-label="Pickup and delivery summary">
          <div className="row--between">
            <span className="text-secondary" style={{ fontSize: 13 }}>Picked up from</span>
            <strong style={{ fontSize: 14 }}>{order?.restaurant?.name}</strong>
          </div>
          <hr className="divider" />
          <div className="row--between">
            <span className="text-secondary" style={{ fontSize: 13 }}>Delivered to</span>
            <strong style={{ fontSize: 14 }}>
              {order?.customer?.displayName} · {order?.customer?.shortAddress}
            </strong>
          </div>
        </section>

        {/* Updated Today's Summary */}
        <section className="card achievement-stagger-3" aria-label="Updated daily totals">
          <div className="row--between">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Updated Today&apos;s Summary</h2>
            <span className="text-secondary" style={{ fontSize: 11 }}>Demo ledger</span>
          </div>
          <div className="grid-2">
            <div className="stat-tile">
              <span className="stat-tile__label">Daily Earnings</span>
              <span className="stat-tile__value" style={{ fontSize: 22 }}>
                {formatPaise(todayEarnings.totalPaise)}
              </span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile__label">Deliveries</span>
              <span className="stat-tile__value" style={{ fontSize: 22 }}>
                {todayDeliveries}
              </span>
            </div>
          </div>
        </section>

        {/* Updated Daily Target Incentive Progress */}
        {gbo && (
          <section className="card achievement-stagger-3" aria-label="Daily target progress">
            <div className="row--between">
              <h2 style={{ fontSize: 15, fontWeight: 600 }}>
                Daily Target · Unlock {formatPaise(gbo.primaryRewardPaise)}
              </h2>
              <span className="text-success tabular-nums" style={{ fontSize: 14, fontWeight: 600 }}>
                {gbo.currentCount} / {gbo.primaryTarget}
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${gbo.progressPct}%` }} />
            </div>
            <p className="text-secondary" style={{ fontSize: 13 }}>
              {gbo.remaining > 0
                ? `Great pace! Complete ${gbo.remaining} more orders to unlock ${formatPaise(gbo.primaryRewardPaise)} extra.`
                : 'Daily order target reached! Check Offers for remaining login-slot conditions.'}
            </p>
          </section>
        )}
      </main>

      <footer className="sticky-footer">
        <button
          type="button"
          className="btn btn--primary btn--full"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--full"
          onClick={() => navigate('/earnings')}
        >
          View Earnings
        </button>
      </footer>
    </div>
  );
}
