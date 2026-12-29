import React, { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Banknote,
  Phone,
  Headphones,
  AlertCircle,
  CheckCircle2,
  Check,
  PackageCheck,
} from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { formatPaise } from '../../utils/formatters.js';
import PageHeader from '../../components/navigation/PageHeader.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function DeliveryHandoverPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const {
    state,
    setCodConfirmed,
    setHandoverConfirmed,
    verifyDeliveryOtp,
    completeDelivery,
  } = useAppState();

  const order = state.orders.find((o) => o.id === orderId);
  const [otpDigits, setOtpDigits] = useState(() =>
    order?.dropoffOtpVerified ? String(order.dropoffOtpDemo).split('') : ['', '', '', '']
  );
  const [otpError, setOtpError] = useState('');
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inputRefs = useRef([]);

  if (!order) {
    return (
      <main className="page-main" style={{ justifyContent: 'center', minHeight: '100dvh' }}>
        <EmptyState
          icon={PackageCheck}
          title="Order Not Found"
          description="Return to your orders list to check active deliveries."
          action={
            <button type="button" className="btn btn--primary" onClick={() => navigate('/orders')}>
              View Orders
            </button>
          }
        />
      </main>
    );
  }

  const isCod = order.payment?.method === 'COD' && order.payment?.codAmountPaise > 0;
  const otpRequired = Boolean(order.dropoffOtpDemo);

  const handleDigitChange = (idx, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    setOtpError('');

    if (clean && idx < 3) {
      inputRefs.current[idx + 1]?.focus();
    }

    const joined = next.join('');
    if (joined.length === 4) {
      const res = verifyDeliveryOtp(order.id, joined);
      if (!res.ok) {
        setOtpError(res.message);
      }
    }
  };

  const handleFillDemoOtp = () => {
    const demoStr = String(order.dropoffOtpDemo);
    setOtpDigits(demoStr.split(''));
    setOtpError('');
    verifyDeliveryOtp(order.id, demoStr);
  };

  const canComplete =
    (!isCod || order.payment.collectionConfirmed) &&
    order.handoverChecklistVerified &&
    (!otpRequired || order.dropoffOtpVerified);

  const handleComplete = () => {
    if (submitting || !canComplete) return;
    setSubmitting(true);
    const res = completeDelivery(order.id);
    if (res.ok) {
      navigate(`/delivery/${order.id}/success`, { replace: true });
    } else {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Delivery Handover"
        subtitle={`Order #${order.displayId}`}
        showBack
        backTo={`/delivery/${order.id}/dropoff/navigation`}
        right={
          <button
            type="button"
            className="btn--pill row"
            onClick={() => navigate('/help')}
          >
            <Headphones size={15} aria-hidden="true" />
            <span>Help</span>
          </button>
        }
      />

      <main className="page-main page-main--with-footer">
        {/* COD Collection Banner (ONLY shown when order is COD — matches Stitch 06) */}
        {isCod ? (
          <section className="card card--warning" aria-label="Cash on delivery collection amount">
            <div className="row" style={{ gap: 14 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '999px',
                  background: '#F5A623',
                  color: '#1C1C1C',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Banknote size={24} aria-hidden="true" />
              </div>
              <div className="col" style={{ gap: 2 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-on-warning-soft)', letterSpacing: '0.4px' }}>
                  CASH ON DELIVERY
                </span>
                <span className="tabular-nums" style={{ fontSize: 28, fontWeight: 700, lineHeight: '32px' }}>
                  {formatPaise(order.payment.codAmountPaise)}
                </span>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-on-warning-soft)' }}>
                  Collect cash or UPI before handover (demo only — not rider income)
                </span>
              </div>
            </div>
          </section>
        ) : (
          <section className="card card--success" aria-label="Prepaid order">
            <div className="row" style={{ gap: 8 }}>
              <CheckCircle2 size={18} color="var(--color-on-success-soft)" aria-hidden="true" />
              <span className="text-success" style={{ fontSize: 14, fontWeight: 600 }}>
                Prepaid Order — No payment collection required
              </span>
            </div>
          </section>
        )}

        {/* Customer Details & Note */}
        <section className="card" aria-label="Customer details">
          <div className="row--between" style={{ alignItems: 'flex-start', gap: 12 }}>
            <div className="col" style={{ gap: 3 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>Customer</span>
              <h2 style={{ fontSize: 18, fontWeight: 600 }}>{order.customer.displayName}</h2>
              <p className="text-secondary" style={{ fontSize: 14 }}>{order.customer.address}</p>
            </div>
            <button
              type="button"
              className="btn btn--soft-primary btn--sm"
              style={{ minHeight: 38, padding: '6px 14px', flexShrink: 0 }}
              onClick={() => setCallModalOpen(true)}
            >
              <Phone size={15} aria-hidden="true" />
              <span>Call</span>
            </button>
          </div>

          <hr className="divider" />

          <div className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
            <AlertCircle size={17} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <p className="text-secondary" style={{ fontSize: 13 }}>
              <strong style={{ color: 'var(--color-on-surface)' }}>Customer note:</strong>{' '}
              {order.instructions.dropoff}
            </p>
          </div>
        </section>

        {/* Demo Delivery OTP Verification (matches Stitch 06) */}
        {otpRequired && (
          <section className="card" aria-label="Demo delivery OTP verification">
            <div className="row--between">
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>Delivery OTP (Demo)</h2>
              {order.dropoffOtpVerified ? (
                <Badge variant="success">Verified</Badge>
              ) : (
                <button
                  type="button"
                  className="btn--pill"
                  style={{ color: 'var(--color-primary)' }}
                  onClick={handleFillDemoOtp}
                >
                  Use Demo OTP ({order.dropoffOtpDemo})
                </button>
              )}
            </div>
            <p className="text-secondary" style={{ fontSize: 13 }}>
              Ask the customer for their 4-digit fictional demo code to confirm handover.
            </p>

            <div className="row" style={{ gap: 10 }}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  disabled={order.dropoffOtpVerified}
                  aria-label={`OTP digit ${idx + 1}`}
                  className="mono tabular-nums"
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 12,
                    border: `1.5px solid ${
                      order.dropoffOtpVerified
                        ? 'var(--color-success)'
                        : otpError
                          ? 'var(--color-error)'
                          : 'var(--color-border-strong)'
                    }`,
                    background: order.dropoffOtpVerified
                      ? 'var(--color-success-soft)'
                      : 'var(--color-surface-secondary)',
                    textAlign: 'center',
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                />
              ))}
            </div>

            {otpError && (
              <p style={{ color: 'var(--color-error)', fontSize: 13, fontWeight: 500 }} role="alert">
                {otpError}
              </p>
            )}
          </section>
        )}

        {/* Handover Checklist */}
        <section className="card" aria-label="Handover checklist">
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Handover Checklist</h2>

          {isCod && (
            <button
              type="button"
              role="checkbox"
              aria-checked={Boolean(order.payment.collectionConfirmed)}
              onClick={() => setCodConfirmed(order.id, !order.payment.collectionConfirmed)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: 'transparent',
                border: 'none',
                padding: '6px 0',
                textAlign: 'left',
              }}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '999px',
                  background: order.payment.collectionConfirmed ? 'var(--color-primary)' : 'var(--color-surface)',
                  border: `2px solid ${order.payment.collectionConfirmed ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {order.payment.collectionConfirmed && <Check size={13} strokeWidth={3} aria-hidden="true" />}
              </span>
              <span style={{ fontSize: 14, color: 'var(--color-on-surface)' }}>
                Collected {formatPaise(order.payment.codAmountPaise)} Cash on Delivery (demo)
              </span>
            </button>
          )}

          <button
            type="button"
            role="checkbox"
            aria-checked={Boolean(order.handoverChecklistVerified)}
            onClick={() => setHandoverConfirmed(order.id, !order.handoverChecklistVerified)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              background: 'transparent',
              border: 'none',
              padding: '6px 0',
              textAlign: 'left',
            }}
          >
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: '999px',
                background: order.handoverChecklistVerified ? 'var(--color-primary)' : 'var(--color-surface)',
                border: `2px solid ${order.handoverChecklistVerified ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {order.handoverChecklistVerified && <Check size={13} strokeWidth={3} aria-hidden="true" />}
            </span>
            <span style={{ fontSize: 14, color: 'var(--color-on-surface)' }}>
              Handed over sealed parcel to customer
            </span>
          </button>
        </section>
      </main>

      <footer className="sticky-footer">
        <button
          type="button"
          className="btn btn--primary btn--full"
          disabled={!canComplete || submitting}
          onClick={handleComplete}
        >
          <CheckCircle2 size={19} aria-hidden="true" />
          <span>{submitting ? 'Completing…' : 'Complete Delivery'}</span>
        </button>
      </footer>

      <Modal
        open={callModalOpen}
        onClose={() => setCallModalOpen(false)}
        title="Call Customer (Demo)"
        subtitle={`${order.customer.displayName} · ${order.customer.phoneMasked}`}
        variant="dialog"
      >
        <p className="text-secondary" style={{ fontSize: 14 }}>
          Demo call action. No real phone call is made.
        </p>
        <button
          type="button"
          className="btn btn--primary btn--sm btn--full"
          onClick={() => setCallModalOpen(false)}
        >
          Close
        </button>
      </Modal>
    </>
  );
}
