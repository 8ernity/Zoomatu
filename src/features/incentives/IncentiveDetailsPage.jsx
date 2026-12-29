import React from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Lock, AlertTriangle, Info, Clock } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { evaluateOffer } from '../../domain/incentives/incentiveEngine.js';
import { INCENTIVE_TYPE } from '../../domain/shared/constants.js';
import { formatDurationShort, formatPaise } from '../../utils/formatters.js';
import PageHeader from '../../components/navigation/PageHeader.jsx';
import Badge from '../../components/common/Badge.jsx';

export default function IncentiveDetailsPage() {
  const { offerId } = useParams();
  const { state } = useAppState();
  const rawOffer = state.incentives.find((i) => i.id === offerId) || state.incentives[0];
  const offer = evaluateOffer(rawOffer, state);

  return (
    <>
      <PageHeader
        title="Offer Details"
        subtitle={offer.typeLabel}
        showBack
        backTo="/offers"
        right={<Badge variant={offer.eligible ? 'success' : 'error'}>{offer.statusLabel}</Badge>}
      />

      <main className="page-main">
        {/* Summary Card (matches Stitch 12) */}
        <section className="card">
          <div className="row--between" style={{ alignItems: 'flex-start' }}>
            <div className="col" style={{ gap: 4 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>{offer.title}</h2>
              <span className="text-secondary" style={{ fontSize: 12 }}>
                {offer.validityDetail}
              </span>
            </div>
            <span className="tabular-nums" style={{ fontSize: 26, fontWeight: 700 }}>
              {formatPaise(offer.primaryRewardPaise || offer.headlineRewardPaise || offer.perOrderRewardPaise)}
            </span>
          </div>

          {offer.type === INCENTIVE_TYPE.GBO && (
            <>
              <div className="row--between" style={{ fontSize: 13, fontWeight: 600 }}>
                <span className="tabular-nums">
                  {offer.currentCount} / {offer.primaryTarget} deliveries ({offer.remaining} remaining)
                </span>
                <span className="text-success tabular-nums">{offer.progressPct}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${offer.progressPct}%` }} />
              </div>

              {/* 3-Step State Pills */}
              <div className="grid-3">
                <div
                  className="stat-tile"
                  style={{
                    alignItems: 'center',
                    padding: '6px 8px',
                    background: offer.remaining > 0 ? 'var(--color-primary-soft)' : 'var(--color-surface-secondary)',
                    borderColor: offer.remaining > 0 ? 'var(--color-primary)' : 'var(--color-border)',
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 600, color: offer.remaining > 0 ? 'var(--color-on-primary-soft)' : 'var(--color-on-surface-secondary)' }}>
                    1. In Progress
                  </span>
                </div>
                <div
                  className="stat-tile"
                  style={{
                    alignItems: 'center',
                    padding: '6px 8px',
                    background: offer.remaining === 0 && !offer.loginMet ? 'var(--color-warning-soft)' : 'var(--color-surface-secondary)',
                  }}
                >
                  <span className="text-secondary" style={{ fontSize: 12, fontWeight: 600 }}>
                    2. Unlocked
                  </span>
                </div>
                <div
                  className="stat-tile"
                  style={{
                    alignItems: 'center',
                    padding: '6px 8px',
                    background: offer.remaining === 0 && offer.loginMet && offer.eligible ? 'var(--color-success-soft)' : 'var(--color-surface-secondary)',
                  }}
                >
                  <span className="text-secondary" style={{ fontSize: 12, fontWeight: 600 }}>
                    3. Earned
                  </span>
                </div>
              </div>
            </>
          )}

          {offer.type === INCENTIVE_TYPE.WEEKLY_SPECIAL && (
            <>
              <div className="row--between" style={{ fontSize: 13, fontWeight: 600 }}>
                <span className="tabular-nums">
                  {offer.currentCount} / {offer.deliveryTarget} deliveries ({offer.remaining} remaining)
                </span>
                <span className="text-primary tabular-nums">{offer.progressPct}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill progress-fill--primary" style={{ width: `${offer.progressPct}%` }} />
              </div>
            </>
          )}
        </section>

        {/* Delivery Milestones (GBO) */}
        {offer.milestones && (
          <section className="card" aria-label="Delivery milestones">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Delivery Milestones</h2>
            {offer.milestones.map((m) => {
              const isDone = m.status === 'EARNED' || m.status === 'UNLOCKED';
              const isActive = m.status === 'IN_PROGRESS';
              return (
                <div
                  key={m.id}
                  className={`stat-tile${isDone ? ' stat-tile--success' : isActive ? ' stat-tile--warning' : ''}`}
                  style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px' }}
                >
                  <div className="row" style={{ gap: 10 }}>
                    {isDone ? (
                      <CheckCircle2 size={20} color="var(--color-on-success-soft)" aria-hidden="true" />
                    ) : isActive ? (
                      <Clock size={19} color="var(--color-on-warning-soft)" aria-hidden="true" />
                    ) : (
                      <Lock size={18} color="var(--color-on-surface-secondary)" aria-hidden="true" />
                    )}
                    <div className="col" style={{ gap: 1 }}>
                      <span
                        className={isDone ? 'text-success' : ''}
                        style={{ fontSize: 15, fontWeight: 700 }}
                      >
                        {m.label}
                      </span>
                      <span className={isDone ? 'text-success' : 'text-secondary'} style={{ fontSize: 12 }}>
                        {isDone
                          ? `Completed · ${formatPaise(m.rewardPaise)} Unlocked`
                          : isActive
                            ? `Pending · ${m.remaining} more orders needed`
                            : m.status === 'INELIGIBLE'
                              ? 'Ineligible — condition breached'
                              : `Locked · Complete previous target first`}
                      </span>
                    </div>
                  </div>
                  <span className={`tabular-nums${isDone ? ' text-success' : ''}`} style={{ fontSize: 16, fontWeight: 700 }}>
                    {formatPaise(m.rewardPaise)}
                  </span>
                </div>
              );
            })}
          </section>
        )}

        {/* EBO Slabs */}
        {offer.slabs && (
          <section className="card" aria-label="Earnings slabs">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Earnings Slabs</h2>
            {offer.slabs.map((slab) => (
              <div
                key={slab.id}
                className={`stat-tile${slab.unlocked ? ' stat-tile--success' : ''}`}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px' }}
              >
                <div className="col" style={{ gap: 2 }}>
                  <span style={{ fontSize: 15, fontWeight: 700 }}>{slab.label}</span>
                  <span className="text-secondary" style={{ fontSize: 12 }}>
                    {slab.unlocked
                      ? 'Condition met · Demo bonus unlocked'
                      : `${formatPaise(slab.remainingPaise)} more eligible order earnings needed`}
                  </span>
                </div>
                <span className={`tabular-nums${slab.unlocked ? ' text-success' : ''}`} style={{ fontSize: 16, fontWeight: 700 }}>
                  {formatPaise(slab.rewardPaise)}
                </span>
              </div>
            ))}
          </section>
        )}

        {/* Required Login Slots (GBO) */}
        {offer.loginSlots && (
          <section className="card" aria-label="Required login slots">
            <div className="row--between">
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>Required Login Slots</h2>
              <span className="text-secondary tabular-nums" style={{ fontSize: 13 }}>
                {formatDurationShort(offer.loginMinutes)} / {Math.round(offer.requiredLoginMinutes / 60)}h
              </span>
            </div>

            {offer.loginSlots.map((slot, idx) => (
              <React.Fragment key={slot.id}>
                {idx > 0 && <hr className="divider" />}
                <div className="row--between">
                  <div className="col" style={{ gap: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{slot.name}</span>
                    <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                      {slot.optional
                        ? 'Optional bonus slot'
                        : `${formatDurationShort(slot.loggedMinutes)} / ${Math.round(slot.requiredMinutes / 60)}h ${slot.status === 'COMPLETED' ? 'logged' : 'required'}`}
                    </span>
                  </div>
                  <Badge
                    variant={
                      slot.status === 'COMPLETED'
                        ? 'success'
                        : slot.status === 'PENDING'
                          ? 'warning'
                          : 'error'
                    }
                  >
                    {slot.status === 'COMPLETED'
                      ? 'Completed'
                      : slot.status === 'PENDING'
                        ? 'Pending'
                        : 'Missed'}
                  </Badge>
                </div>
              </React.Fragment>
            ))}
          </section>
        )}

        {/* Conditions & Exclusions */}
        <section className="card" aria-label="Conditions and exclusions">
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Conditions &amp; Exclusions</h2>

          {offer.maxDeclines !== undefined && (
            <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
              <AlertTriangle size={17} color="var(--color-on-warning-soft)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <p className="text-secondary" style={{ fontSize: 14 }}>
                Maximum {offer.maxDeclines} order denials allowed ({offer.denialsUsed} of {offer.maxDeclines} used).
              </p>
            </div>
          )}

          {offer.maxCancellations !== undefined && (
            <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
              <CheckCircle2 size={17} color="var(--color-on-success-soft)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <p className="text-secondary" style={{ fontSize: 14 }}>
                {offer.maxCancellations} order cancellations allowed during offer window.
              </p>
            </div>
          )}

          <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
            <Info size={17} color="var(--color-on-surface-secondary)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <p className="text-secondary" style={{ fontSize: 14 }}>
              {offer.zoneLabel} All incentive terms shown here are fictional demo rules, not official Zomato policies.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
