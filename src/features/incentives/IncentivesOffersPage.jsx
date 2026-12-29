import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Lock } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import {
  calculateTodayUnlockedIncentives,
  evaluateAllOffers,
} from '../../domain/incentives/incentiveEngine.js';
import { INCENTIVE_TYPE } from '../../domain/shared/constants.js';
import { formatDurationShort, formatPaise } from '../../utils/formatters.js';
import Badge from '../../components/common/Badge.jsx';
import BottomNav from '../../components/navigation/BottomNav.jsx';

export default function IncentivesOffersPage() {
  const navigate = useNavigate();
  const { state } = useAppState();
  const offers = evaluateAllOffers(state);
  const unlockedTodayPaise = calculateTodayUnlockedIncentives(state);

  const gbo = offers.find((o) => o.type === INCENTIVE_TYPE.GBO);
  const ebo = offers.find((o) => o.type === INCENTIVE_TYPE.EBO);
  const di = offers.find((o) => o.type === INCENTIVE_TYPE.DI);
  const weekly = offers.find((o) => o.type === INCENTIVE_TYPE.WEEKLY_SPECIAL);

  return (
    <>
      <header className="app-header">
        <div className="app-header__row">
          <h1 className="app-header__title">Incentives &amp; Offers</h1>
          <Badge variant="success" className="tabular-nums">
            {formatPaise(unlockedTodayPaise)} Unlocked
          </Badge>
        </div>
        <p className="app-header__subtitle">
          Sorted by active priority · {state.partner.zoneName} (Demo terms)
        </p>
      </header>

      <main className="page-main page-main--with-nav">
        {/* 1. GBO Card (matches Stitch 11) */}
        {gbo && (
          <article className="card">
            <div className="row--between">
              <div className="row" style={{ gap: 6 }}>
                <Badge variant="primary" square>GBO</Badge>
                <Badge variant={gbo.eligible ? 'success' : 'error'}>{gbo.statusLabel}</Badge>
              </div>
              <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                {gbo.windowLabel}
              </span>
            </div>

            <div className="row--baseline">
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>{gbo.title}</h2>
              <span className="tabular-nums" style={{ fontSize: 22, fontWeight: 700 }}>
                {formatPaise(gbo.primaryRewardPaise)}
              </span>
            </div>

            <div className="row--between" style={{ fontSize: 13 }}>
              <span style={{ fontWeight: 600 }} className="tabular-nums">
                {gbo.currentCount} of {gbo.primaryTarget} orders done
              </span>
              <span className="text-secondary tabular-nums">
                {formatDurationShort(gbo.loginMinutes)} / {Math.round(gbo.requiredLoginMinutes / 60)}h login
              </span>
            </div>

            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${gbo.progressPct}%` }} />
            </div>

            <div className="grid-3">
              {gbo.loginSlots
                .filter((s) => !s.optional)
                .map((slot) => (
                  <div
                    key={slot.id}
                    className={`badge${slot.status === 'COMPLETED' ? ' badge--success' : ' badge--neutral'}`}
                    style={{ justifyContent: 'center', fontSize: 11, padding: '5px 6px' }}
                  >
                    {slot.shortLabel} {slot.status === 'COMPLETED' ? '✓' : '0/2h'}
                  </div>
                ))}
            </div>

            <div
              className="stat-tile stat-tile--warning"
              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}
            >
              <AlertTriangle size={16} color="var(--color-on-warning-soft)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span style={{ fontSize: 12, color: 'var(--color-on-warning-soft)', fontWeight: 500 }}>
                {gbo.denialsUsed}/{gbo.maxDeclines} denials used —{' '}
                {gbo.denialsExceeded
                  ? 'denial limit exceeded for this demo offer.'
                  : 'avoid denials to keep offer active.'}
              </span>
            </div>

            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() => navigate(`/offers/${gbo.id}`)}
            >
              {gbo.remaining > 0
                ? `Do ${gbo.remaining} more orders to unlock ${formatPaise(gbo.primaryRewardPaise)}`
                : `View Milestone Details`}
            </button>
          </article>
        )}

        {/* 2. EBO Card (matches Stitch 11) */}
        {ebo && (
          <article className="card">
            <div className="row--between">
              <div className="row" style={{ gap: 6 }}>
                <Badge variant="primary" square>EBO</Badge>
                <Badge variant={ebo.unlockedPaise > 0 ? 'success' : 'neutral'}>
                  {ebo.statusLabel}
                </Badge>
              </div>
              <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                {ebo.windowLabel}
              </span>
            </div>

            <div className="row--baseline">
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>{ebo.title}</h2>
              <span className="tabular-nums" style={{ fontSize: 22, fontWeight: 700 }}>
                {formatPaise(ebo.headlineRewardPaise)}
              </span>
            </div>

            <div className="grid-2">
              {ebo.slabs.map((slab) => (
                <div
                  key={slab.id}
                  className={`stat-tile${slab.unlocked ? ' stat-tile--success' : ''}`}
                  style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <div className="col" style={{ gap: 1 }}>
                    <span className={slab.unlocked ? 'text-success' : 'text-secondary'} style={{ fontSize: 12 }}>
                      {slab.label}
                    </span>
                    <span className={`tabular-nums${slab.unlocked ? ' text-success' : ''}`} style={{ fontSize: 15, fontWeight: 700 }}>
                      {formatPaise(slab.rewardPaise)}
                    </span>
                  </div>
                  {slab.unlocked ? (
                    <CheckCircle2 size={18} color="var(--color-on-success-soft)" aria-hidden="true" />
                  ) : (
                    <Lock size={16} color="var(--color-on-surface-secondary)" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>

            <div className="row--between" style={{ fontSize: 12 }}>
              <span className="text-secondary tabular-nums">
                Current: {formatPaise(ebo.currentEarningsPaise)} / {formatPaise(ebo.maxTargetPaise)} order earnings
              </span>
              <Link to={`/offers/${ebo.id}`} className="text-primary" style={{ fontWeight: 600, fontSize: 13 }}>
                Details
              </Link>
            </div>
          </article>
        )}

        {/* 3. DI Card (matches Stitch 11) */}
        {di && (
          <article className="card">
            <div className="row--between">
              <div className="row" style={{ gap: 6 }}>
                <Badge variant="primary" square>DI</Badge>
                <Badge variant="success">{di.statusLabel}</Badge>
              </div>
              <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                {di.windowLabel}
              </span>
            </div>

            <div className="row--baseline">
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>{di.title}</h2>
              <span className="text-success tabular-nums" style={{ fontSize: 18, fontWeight: 700 }}>
                +{formatPaise(di.perOrderRewardPaise)} / order
              </span>
            </div>

            <p className="text-secondary" style={{ fontSize: 14 }}>
              {di.description}
            </p>
          </article>
        )}

        {/* 4. Weekly Special Card (matches Stitch 11) */}
        {weekly && (
          <article className="card">
            <div className="row--between">
              <Badge variant="neutral" square>WEEKLY SPECIAL</Badge>
              <span className="text-secondary" style={{ fontSize: 12 }}>{weekly.windowLabel}</span>
            </div>

            <div className="row--baseline">
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>{weekly.title}</h2>
              <span className="tabular-nums" style={{ fontSize: 18, fontWeight: 700 }}>
                {formatPaise(weekly.headlineRewardPaise)}
              </span>
            </div>

            <div className="progress-track">
              <div className="progress-fill progress-fill--primary" style={{ width: `${weekly.progressPct}%` }} />
            </div>

            <div className="row--between" style={{ fontSize: 12 }}>
              <span className="text-secondary tabular-nums">
                {weekly.currentCount} / {weekly.deliveryTarget} deliveries completed
              </span>
              <Link to={`/offers/${weekly.id}`} className="text-primary" style={{ fontWeight: 600, fontSize: 13 }}>
                View Rules
              </Link>
            </div>
          </article>
        )}
      </main>

      <BottomNav />
    </>
  );
}
