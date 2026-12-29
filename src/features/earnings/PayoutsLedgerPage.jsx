import React, { useState } from 'react';
import { Calendar, Landmark } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { calculatePayoutBalances } from '../../domain/earnings/earningsEngine.js';
import { DEMO_TODAY_KEY } from '../../domain/shared/constants.js';
import { formatFullDate, formatPaise, formatShortDate, formatTime } from '../../utils/formatters.js';
import PageHeader from '../../components/navigation/PageHeader.jsx';
import Badge from '../../components/common/Badge.jsx';

export default function PayoutsLedgerPage() {
  const { state } = useAppState();
  const [filter, setFilter] = useState('today'); // 'today' | 'week'

  const { weeklyTotalPaise, availableBalancePaise, lastPayout } =
    calculatePayoutBalances(state);

  const ledgerEntries = state.ledger
    .filter((e) => (filter === 'today' ? e.dateKey === DEMO_TODAY_KEY : e.dateKey >= '2026-12-22'))
    .slice(0, 12);

  return (
    <>
      <PageHeader
        title="Payouts & Ledger"
        showBack
        backTo="/earnings"
        right={
          <span className="badge badge--neutral" style={{ padding: '6px 10px' }}>
            <Calendar size={14} aria-hidden="true" />
            <span>Dec 2026</span>
          </span>
        }
      />

      <main className="page-main">
        {/* Available Balance Card (matches Stitch 10) */}
        <section className="card" aria-label="Available balance and payout schedule">
          <div className="row--between" style={{ alignItems: 'flex-start' }}>
            <div className="col" style={{ gap: 2 }}>
              <span className="text-secondary" style={{ fontSize: 13 }}>Available Balance</span>
              <span className="tabular-nums" style={{ fontSize: 30, fontWeight: 700, lineHeight: '34px' }}>
                {formatPaise(availableBalancePaise)}
              </span>
            </div>
            <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>Weekly Total</span>
              <span className="tabular-nums" style={{ fontSize: 16, fontWeight: 700 }}>
                {formatPaise(weeklyTotalPaise)}
              </span>
            </div>
          </div>

          <hr className="divider" />

          <div className="grid-2">
            <div className="stat-tile">
              <span className="stat-tile__label">Upcoming Payout</span>
              <span className="stat-tile__value" style={{ fontSize: 15 }}>Wed, 30 Dec</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile__label">Last Payout</span>
              <span className="stat-tile__value text-success" style={{ fontSize: 15 }}>
                {lastPayout
                  ? `${formatShortDate(lastPayout.paidAt)} · ${formatPaise(lastPayout.amountPaise)}`
                  : '—'}
              </span>
            </div>
          </div>
        </section>

        {/* Masked Bank Details Card */}
        <section className="card" aria-label="Masked payout bank account">
          <div className="row--between" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'var(--color-primary-soft)',
                  color: 'var(--color-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Landmark size={19} aria-hidden="true" />
              </div>
              <div className="col" style={{ gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>
                  {state.partner.bankAccount.bankName} · {state.partner.bankAccount.maskedNumber}
                </span>
                <span className="text-secondary" style={{ fontSize: 12 }}>
                  IFSC: {state.partner.bankAccount.ifsc} · {state.partner.bankAccount.label}
                </span>
              </div>
            </div>
            <Badge variant="success">{state.partner.bankAccount.status}</Badge>
          </div>
          <p className="text-secondary" style={{ fontSize: 12 }}>
            Weekly balances are settled every Wednesday via NEFT/IMPS (sample schedule). Demo data shown for preview — real bank transfers are disabled.
          </p>
        </section>

        {/* Payout History */}
        <section className="card" aria-label="Payout history">
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Payout History</h2>
          {state.payouts.map((p, idx) => (
            <React.Fragment key={p.id}>
              {idx > 0 && <hr className="divider" />}
              <div className="row--between">
                <div className="col" style={{ gap: 2 }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{p.title}</span>
                  <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                    {formatFullDate(p.paidAt)} · Ref {p.referenceMasked}
                  </span>
                </div>
                <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
                  <span className="tabular-nums" style={{ fontSize: 15, fontWeight: 700 }}>
                    {formatPaise(p.amountPaise)}
                  </span>
                  <span className="text-success" style={{ fontSize: 12, fontWeight: 600 }}>
                    {p.status}
                  </span>
                </div>
              </div>
            </React.Fragment>
          ))}
        </section>

        {/* Recent Earning Ledger Entries */}
        <section className="card" aria-label="Recent earning entries">
          <div className="row--between">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Recent Earning Entries</h2>
            <div className="row" style={{ gap: 4 }}>
              <button
                type="button"
                className="btn--pill"
                style={{
                  background: filter === 'today' ? 'var(--color-primary-soft)' : 'var(--color-surface-secondary)',
                  color: filter === 'today' ? 'var(--color-on-primary-soft)' : 'var(--color-on-surface-secondary)',
                  borderColor: filter === 'today' ? 'var(--color-primary)' : 'var(--color-border)',
                }}
                onClick={() => setFilter('today')}
              >
                Today
              </button>
              <button
                type="button"
                className="btn--pill"
                style={{
                  background: filter === 'week' ? 'var(--color-primary-soft)' : 'var(--color-surface-secondary)',
                  color: filter === 'week' ? 'var(--color-on-primary-soft)' : 'var(--color-on-surface-secondary)',
                  borderColor: filter === 'week' ? 'var(--color-primary)' : 'var(--color-border)',
                }}
                onClick={() => setFilter('week')}
              >
                Week
              </button>
            </div>
          </div>

          {ledgerEntries.map((entry, idx) => (
            <React.Fragment key={entry.id}>
              {idx > 0 && <hr className="divider" />}
              <div className="row--between">
                <div className="col" style={{ gap: 2 }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{entry.title}</span>
                  <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                    {entry.subtitle} · {formatTime(entry.occurredAt)}
                  </span>
                </div>
                <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
                  <span className="text-success tabular-nums" style={{ fontSize: 15, fontWeight: 700 }}>
                    +{formatPaise(entry.amountPaise)}
                  </span>
                  <span className="text-secondary" style={{ fontSize: 12 }}>
                    {entry.settled ? 'Settled' : 'Credited'}
                  </span>
                </div>
              </div>
            </React.Fragment>
          ))}
        </section>
      </main>
    </>
  );
}
