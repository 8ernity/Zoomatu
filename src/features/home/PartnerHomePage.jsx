import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Navigation,
  Star,
  Clock,
  Sparkles,
  WifiOff,
  AlertCircle,
} from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { AVAILABILITY, DEMO_TODAY_KEY, ORDER_STATUS, ORDER_STATUS_LABEL } from '../../domain/shared/constants.js';
import { calculateEarningsSummary } from '../../domain/earnings/earningsEngine.js';
import { evaluateOffer } from '../../domain/incentives/incentiveEngine.js';
import { calculatePerformanceMetrics } from '../../domain/performance/performanceEngine.js';
import { getNextDeliveryRoute } from '../../domain/orders/orderStateMachine.js';
import { formatDistanceKm, formatDurationShort, formatPaise } from '../../utils/formatters.js';
import ToggleSwitch from '../../components/common/ToggleSwitch.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import BottomNav from '../../components/navigation/BottomNav.jsx';
import partnerAvatar from '../../assets/partner-avatar.png';

export default function PartnerHomePage() {
  const navigate = useNavigate();
  const {
    state,
    activeOrder,
    pendingOffer,
    unreadCount,
    toggleAvailability,
    restoreOfferForDemo,
  } = useAppState();
  const [offlineWarnOpen, setOfflineWarnOpen] = useState(false);

  const isOnline = state.partner.availability === AVAILABILITY.ONLINE;
  const todayEarnings = calculateEarningsSummary(state.ledger, 'today');
  const todayDeliveries = state.orders.filter(
    (o) => o.dateKey === DEMO_TODAY_KEY && o.status === ORDER_STATUS.DELIVERED
  ).length;
  const gboOfferDef = state.incentives.find((i) => i.id === 'offer_gbo_daily');
  const gboProgress = gboOfferDef ? evaluateOffer(gboOfferDef, state) : null;
  const perf = calculatePerformanceMetrics(state, 'today');

  const handleToggleOnline = () => {
    const res = toggleAvailability();
    if (!res.ok && res.reason === 'ACTIVE_ORDER_EXISTS') {
      setOfflineWarnOpen(true);
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="app-header__row">
          <div className="app-header__left">
            <img
              src={state.partner.avatarDataUrl || partnerAvatar}
              alt={`${state.partner.displayName} profile photo`}
              style={{
                width: 44,
                height: 44,
                borderRadius: '999px',
                objectFit: 'cover',
                border: '1px solid var(--color-border)',
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <h1 className="app-header__title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Hi, {state.partner.firstName}
              </h1>
              <p className="app-header__subtitle">
                ID: {state.partner.partnerCode} · {state.partner.zoneName}
              </p>
            </div>
          </div>
          <Link
            to="/notifications"
            className="icon-btn icon-btn--white"
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          >
            <Bell size={20} aria-hidden="true" />
            {unreadCount > 0 && <span className="icon-btn__badge">{unreadCount}</span>}
          </Link>
        </div>

        {/* Availability Pill Bar (matches Stitch 01) */}
        <div
          style={{
            background: isOnline ? 'var(--color-success-soft)' : 'var(--color-surface-secondary)',
            border: `1px solid ${isOnline ? '#C5E9D3' : 'var(--color-border)'}`,
            borderRadius: 14,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div className="row" style={{ gap: 10, minWidth: 0 }}>
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '999px',
                background: isOnline ? 'var(--color-success)' : '#8E8E8E',
                flexShrink: 0,
              }}
              aria-hidden="true"
            />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: isOnline ? 'var(--color-on-success-soft)' : 'var(--color-on-surface)',
                }}
              >
                {isOnline ? 'You are Online' : 'You are Offline'}
              </div>
              <div className="text-secondary" style={{ fontSize: 12 }}>
                {isOnline
                  ? 'Receiving demo orders near Park Street'
                  : 'Go online to receive demo delivery offers'}
              </div>
            </div>
          </div>
          <ToggleSwitch
            id="availability-toggle"
            checked={isOnline}
            onChange={handleToggleOnline}
            label={isOnline ? 'Go offline' : 'Go online'}
          />
        </div>
      </header>

      <main className="page-main page-main--with-nav">
        {/* Today's Earnings Summary Card */}
        <section className="card" aria-label="Today's earnings summary">
          <div className="row--between">
            <span className="text-secondary" style={{ fontSize: 14, fontWeight: 500 }}>
              Today&apos;s Earnings
            </span>
            <Badge variant={isOnline ? 'success' : 'neutral'} dot dotColor={isOnline ? 'success' : undefined}>
              {isOnline ? 'Payout Active' : 'Demo Shift'}
            </Badge>
          </div>

          <div className="row--baseline">
            <span className="tabular-nums" style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.5px', lineHeight: '36px' }}>
              {formatPaise(todayEarnings.totalPaise)}
            </span>
            <span className="text-secondary" style={{ fontSize: 12 }}>
              Updated just now
            </span>
          </div>

          <hr className="divider" />

          <div className="grid-3">
            <div className="col" style={{ borderRight: '1px solid var(--color-border)', paddingRight: 8 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>Deliveries</span>
              <span className="tabular-nums" style={{ fontSize: 18, fontWeight: 700 }}>
                {todayDeliveries}
              </span>
            </div>
            <div className="col" style={{ borderRight: '1px solid var(--color-border)', paddingRight: 8, paddingLeft: 4 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>Login Time</span>
              <span className="tabular-nums" style={{ fontSize: 18, fontWeight: 700 }}>
                {formatDurationShort(state.partner.todayLoginMinutes)}
              </span>
            </div>
            <div className="col" style={{ paddingLeft: 4 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>Tips &amp; Surge</span>
              <span className="tabular-nums text-success" style={{ fontSize: 18, fontWeight: 700 }}>
                {formatPaise(todayEarnings.tipsAndSurgePaise)}
              </span>
            </div>
          </div>
        </section>

        {/* Active Delivery Card / Pending Offer Card / Offline Prompt */}
        {activeOrder ? (
          <section className="card" aria-label="Active delivery">
            <div className="row--between">
              <div className="row" style={{ gap: 8 }}>
                <span className="badge__dot badge__dot--red" style={{ width: 9, height: 9 }} aria-hidden="true" />
                <h2 style={{ fontSize: 16, fontWeight: 600 }}>Active Delivery</h2>
              </div>
              <span className="badge badge--neutral mono" style={{ fontSize: 12 }}>
                #{activeOrder.displayId}
              </span>
            </div>

            <div className="row--between" style={{ alignItems: 'flex-start' }}>
              <div className="col" style={{ gap: 3, minWidth: 0 }}>
                <span style={{ fontSize: 16, fontWeight: 600 }}>{activeOrder.restaurant.name}</span>
                <span className="text-secondary" style={{ fontSize: 13 }}>
                  {activeOrder.restaurant.area} · Pickup {formatDistanceKm(activeOrder.distanceMeters.pickup)} away
                </span>
              </div>
              <Badge variant="primary">
                {ORDER_STATUS_LABEL[activeOrder.status]}
              </Badge>
            </div>

            <hr className="divider" />

            <div className="row--between">
              <span className="text-secondary tabular-nums" style={{ fontSize: 14 }}>
                Est. payout: <strong style={{ color: 'var(--color-on-surface)' }}>{formatPaise(activeOrder.earningEstimatePaise)}</strong>
              </span>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => navigate(getNextDeliveryRoute(activeOrder))}
              >
                <Navigation size={15} aria-hidden="true" />
                <span>Navigate</span>
              </button>
            </div>
          </section>
        ) : isOnline && pendingOffer ? (
          <section
            className="card"
            aria-label="New delivery offer available"
            style={{ borderColor: 'var(--color-brand-red)', borderWidth: 1.5 }}
          >
            <div className="row--between">
              <div className="row" style={{ gap: 8 }}>
                <span className="badge__dot badge__dot--red" style={{ width: 9, height: 9 }} aria-hidden="true" />
                <h2 style={{ fontSize: 16, fontWeight: 600 }}>New Delivery Offer</h2>
              </div>
              <Badge variant="primary" icon={Sparkles}>
                #{pendingOffer.displayId}
              </Badge>
            </div>

            <div className="row--between" style={{ alignItems: 'flex-start' }}>
              <div className="col" style={{ gap: 3 }}>
                <span style={{ fontSize: 16, fontWeight: 600 }}>{pendingOffer.restaurant.name}</span>
                <span className="text-secondary" style={{ fontSize: 13 }}>
                  {pendingOffer.restaurant.area} → {pendingOffer.customer.shortAddress} · {formatDistanceKm(pendingOffer.distanceMeters.total)}
                </span>
              </div>
              <span className="tabular-nums text-success" style={{ fontSize: 18, fontWeight: 700 }}>
                {formatPaise(pendingOffer.earningEstimatePaise)}
              </span>
            </div>

            <hr className="divider" />

            <div className="row--between">
              <span className="text-secondary" style={{ fontSize: 13 }}>
                {pendingOffer.demandLabel}
              </span>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => navigate(`/orders/offer/${pendingOffer.id}`)}
              >
                <Clock size={15} aria-hidden="true" />
                <span>Review Offer</span>
              </button>
            </div>
          </section>
        ) : isOnline ? (
          <section className="card" aria-label="Ready for next order">
            <div className="row--between">
              <div className="col" style={{ gap: 3 }}>
                <h2 style={{ fontSize: 16, fontWeight: 600 }}>Waiting for demo offer</h2>
                <p className="text-secondary" style={{ fontSize: 13 }}>
                  You are online in {state.partner.zoneName}. Trigger another sample offer to replay the workflow.
                </p>
              </div>
              <button
                type="button"
                className="btn btn--soft-primary btn--sm"
                onClick={() => {
                  const target = state.offers[0];
                  restoreOfferForDemo(target.id);
                  navigate(`/orders/offer/${target.id}`);
                }}
              >
                New Offer
              </button>
            </div>
          </section>
        ) : (
          <section className="card" aria-label="Offline status">
            <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
              <div className="empty-state__icon" style={{ flexShrink: 0 }}>
                <WifiOff size={20} aria-hidden="true" />
              </div>
              <div className="col" style={{ gap: 4, flex: 1 }}>
                <h2 style={{ fontSize: 16, fontWeight: 600 }}>Go Online to start delivering</h2>
                <p className="text-secondary" style={{ fontSize: 13 }}>
                  Toggle Online above to receive the demo order from Arsalan Restaurant (#ZMT-8492).
                </p>
                <div style={{ marginTop: 6 }}>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={handleToggleOnline}
                  >
                    Go Online Now
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Daily Target Progress Card (matches Stitch 01) */}
        {gboProgress && (
          <Link to={`/offers/${gboProgress.id}`} className="card card--interactive" aria-label="Daily target incentive progress">
            <div className="row--between">
              <div className="row" style={{ gap: 8 }}>
                <Badge variant="primary" square>DAILY TARGET</Badge>
                <span style={{ fontSize: 15, fontWeight: 700 }}>
                  Unlock {formatPaise(gboProgress.primaryRewardPaise)}
                </span>
              </div>
              <span className="tabular-nums" style={{ fontSize: 14, fontWeight: 600 }}>
                {gboProgress.currentCount} / {gboProgress.primaryTarget}
              </span>
            </div>

            <div className="progress-track" role="progressbar" aria-valuenow={gboProgress.currentCount} aria-valuemin={0} aria-valuemax={gboProgress.primaryTarget}>
              <div className="progress-fill" style={{ width: `${gboProgress.progressPct}%` }} />
            </div>

            <div className="row--between" style={{ fontSize: 13 }}>
              <span className="text-secondary">
                {gboProgress.remaining > 0
                  ? `${gboProgress.remaining} more orders by 11:59 PM`
                  : 'Target reached! Check login slot conditions.'}
              </span>
              <span className={gboProgress.denialsUsed > 0 ? 'text-warning' : 'text-success'} style={{ fontWeight: 600 }}>
                {gboProgress.denialsUsed}/{gboProgress.maxDeclines} denials
              </span>
            </div>
          </Link>
        )}

        {/* Today's Performance Summary Card (matches Stitch 01) */}
        <Link to="/performance" className="card card--interactive" aria-label="Today's performance summary">
          <div className="row--between">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Today&apos;s Performance</h2>
            <span className="text-secondary" style={{ fontSize: 12, fontWeight: 500 }}>
              {gboProgress?.eligible ? 'All conditions met' : 'View details'}
            </span>
          </div>

          <div className="grid-3">
            <div className="stat-tile">
              <span className="stat-tile__label">Rating</span>
              <span className="stat-tile__value row" style={{ gap: 4 }}>
                {perf.ratingAverage.toFixed(1)}
                <Star size={14} fill="#F5A623" color="#F5A623" aria-hidden="true" />
              </span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile__label">On-time</span>
              <span className="stat-tile__value">{perf.onTimePct}%</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile__label">Acceptance</span>
              <span className="stat-tile__value">{perf.acceptancePct}%</span>
            </div>
          </div>
        </Link>
      </main>

      <Modal
        open={offlineWarnOpen}
        onClose={() => setOfflineWarnOpen(false)}
        title="Active Delivery in Progress"
        variant="dialog"
      >
        <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
          <AlertCircle size={20} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <p className="text-secondary" style={{ fontSize: 14 }}>
            You cannot go offline while Order #{activeOrder?.displayId} is active. Complete the delivery first so your order stays safe.
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            style={{ flex: 1 }}
            onClick={() => setOfflineWarnOpen(false)}
          >
            Close
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            style={{ flex: 1 }}
            onClick={() => {
              setOfflineWarnOpen(false);
              if (activeOrder) navigate(getNextDeliveryRoute(activeOrder));
            }}
          >
            Resume Order
          </button>
        </div>
      </Modal>

      <BottomNav />
    </>
  );
}
