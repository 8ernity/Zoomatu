import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Timer, Store, MapPin, AlertTriangle } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { OFFER_STATUS } from '../../domain/shared/constants.js';
import { getNextDeliveryRoute } from '../../domain/orders/orderStateMachine.js';
import { formatDistanceKm, formatPaise } from '../../utils/formatters.js';
import MapView from '../../components/maps/MapView.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function NewDeliveryOfferPage() {
  const { offerId } = useParams();
  const navigate = useNavigate();
  const { state, activeOrder, acceptOffer, declineOffer, restoreOfferForDemo } = useAppState();

  const offer = state.offers.find((o) => o.id === offerId) || state.offers[0];
  const totalSeconds = offer?.expiresInSeconds || 30;
  const [remaining, setRemaining] = useState(totalSeconds);
  const [confirmDeclineOpen, setConfirmDeclineOpen] = useState(false);
  const decidedRef = useRef(false);

  const isPending = offer?.status === OFFER_STATUS.PENDING;

  // Countdown timer — cleans up on decision or unmount
  useEffect(() => {
    if (!offer || !isPending) return undefined;
    decidedRef.current = false;
    setRemaining(totalSeconds);

    const interval = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!decidedRef.current) {
            decidedRef.current = true;
            declineOffer(offer.id, 'EXPIRED');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [offer?.id, isPending, totalSeconds, declineOffer]);

  if (!offer) {
    return (
      <main className="page-main" style={{ justifyContent: 'center', minHeight: '100dvh' }}>
        <EmptyState
          icon={AlertTriangle}
          title="Offer Not Found"
          description="This delivery offer is no longer available."
          action={
            <button type="button" className="btn btn--primary" onClick={() => navigate('/')}>
              Back to Home
            </button>
          }
        />
      </main>
    );
  }

  const handleAccept = () => {
    if (decidedRef.current || !isPending) return;
    decidedRef.current = true;
    const res = acceptOffer(offer.id);
    if (res.ok) {
      navigate(getNextDeliveryRoute(res.order), { replace: true });
    } else {
      decidedRef.current = false;
    }
  };

  const handleConfirmDecline = () => {
    if (decidedRef.current || !isPending) return;
    decidedRef.current = true;
    setConfirmDeclineOpen(false);
    declineOffer(offer.id, 'DECLINED');
    navigate('/', { replace: true });
  };

  const progressPct = Math.max(0, Math.min(100, (remaining / totalSeconds) * 100));

  return (
    <>
      <header className="app-header" style={{ paddingBottom: 12 }}>
        <div className="app-header__row">
          <div className="row" style={{ gap: 8 }}>
            <span className="badge__dot badge__dot--red" style={{ width: 10, height: 10 }} aria-hidden="true" />
            <h1 className="app-header__title">New Delivery Offer</h1>
          </div>
          <div className="badge badge--primary tabular-nums" role="timer" aria-live="off">
            <Timer size={14} aria-hidden="true" />
            <span>{isPending ? `${remaining}s` : offer.status}</span>
          </div>
        </div>

        {/* Countdown Progress Bar */}
        <div className="progress-track" style={{ height: 5, border: 'none' }}>
          <div
            className="progress-fill progress-fill--primary"
            style={{ width: `${isPending ? progressPct : 0}%`, transition: 'width 900ms linear' }}
          />
        </div>

        <div className="row--between" style={{ fontSize: 13 }}>
          <span className="text-secondary mono">Order #{offer.displayId}</span>
          <span className="text-primary" style={{ fontWeight: 600 }}>{offer.demandLabel}</span>
        </div>
      </header>

      <main className="page-main page-main--with-footer">
        {!isPending ? (
          <EmptyState
            icon={Timer}
            title={`Offer ${offer.status === OFFER_STATUS.EXPIRED ? 'Expired' : offer.status === OFFER_STATUS.ACCEPTED ? 'Accepted' : 'Declined'}`}
            description={
              offer.status === OFFER_STATUS.ACCEPTED
                ? 'This offer is now active in your deliveries.'
                : 'No active order was created. You can replay this demo offer anytime.'
            }
            action={
              <div className="row" style={{ gap: 10 }}>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => navigate('/')}>
                  Home
                </button>
                {offer.status === OFFER_STATUS.ACCEPTED && activeOrder ? (
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => navigate(getNextDeliveryRoute(activeOrder))}
                  >
                    Open Navigation
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => restoreOfferForDemo(offer.id)}
                  >
                    Receive Offer Again
                  </button>
                )}
              </div>
            }
          />
        ) : (
          <>
            {/* Estimated Earnings Card (matches Stitch 02) */}
            <section className="card" aria-label="Estimated earnings breakdown">
              <div className="row--between" style={{ alignItems: 'flex-start' }}>
                <div className="col" style={{ gap: 4 }}>
                  <span className="text-secondary" style={{ fontSize: 13, fontWeight: 500 }}>
                    Estimated Earnings
                  </span>
                  <span className="tabular-nums" style={{ fontSize: 32, fontWeight: 700, lineHeight: '36px' }}>
                    {formatPaise(offer.earningEstimatePaise)}
                  </span>
                  <span className="text-success" style={{ fontSize: 13, fontWeight: 600 }}>
                    Base {formatPaise(offer.basePaise)} + {formatPaise(offer.surgePaise)} Peak Surge
                  </span>
                </div>
                <div
                  className="stat-tile"
                  style={{ minWidth: 112, textAlign: 'right', alignItems: 'flex-end' }}
                >
                  <span className="stat-tile__label">Expected Time</span>
                  <span className="stat-tile__value" style={{ fontSize: 19 }}>
                    {offer.expectedMinutes} min
                  </span>
                </div>
              </div>

              <div className="grid-2">
                <div className="stat-tile" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Store size={18} color="var(--color-primary)" aria-hidden="true" />
                  <div className="col" style={{ gap: 0 }}>
                    <span className="stat-tile__label">Pickup</span>
                    <span className="stat-tile__value" style={{ fontSize: 15 }}>
                      {formatDistanceKm(offer.distanceMeters.pickup)}
                    </span>
                  </div>
                </div>
                <div className="stat-tile" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <MapPin size={18} color="var(--color-success)" aria-hidden="true" />
                  <div className="col" style={{ gap: 0 }}>
                    <span className="stat-tile__label">Drop-off</span>
                    <span className="stat-tile__value" style={{ fontSize: 15 }}>
                      {formatDistanceKm(offer.distanceMeters.dropoff)}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-secondary" style={{ fontSize: 11 }}>
                Estimate shown for demo purposes. Final earnings are confirmed after delivery completion.
              </p>
            </section>

            {/* Interactive Route Preview Map (Leaflet) */}
            <MapView
              stage="preview"
              preview
              routePoints={offer.routeToPickup}
              secondaryRoutePoints={offer.routeToDropoff}
              distanceMeters={offer.distanceMeters.total}
              etaMinutes={offer.expectedMinutes}
            />

            {/* Pickup & Drop-off Details Card (matches Stitch 02) */}
            <section className="card" aria-label="Pickup and drop-off addresses">
              <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '999px',
                    background: 'var(--color-primary-soft)',
                    color: 'var(--color-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Store size={17} aria-hidden="true" />
                </div>
                <div className="col" style={{ gap: 2, flex: 1 }}>
                  <div className="row--between">
                    <span className="text-primary" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.3px' }}>
                      PICKUP · {formatDistanceKm(offer.distanceMeters.pickup).toUpperCase()}
                    </span>
                    <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                      ~{offer.pickupEtaMinutes} min
                    </span>
                  </div>
                  <h2 style={{ fontSize: 16, fontWeight: 600 }}>{offer.restaurant.name}</h2>
                  <p className="text-secondary" style={{ fontSize: 13 }}>{offer.restaurant.address}</p>
                </div>
              </div>

              <hr className="divider" />

              <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '999px',
                    background: 'var(--color-success-soft)',
                    color: 'var(--color-success)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <MapPin size={17} aria-hidden="true" />
                </div>
                <div className="col" style={{ gap: 2, flex: 1 }}>
                  <div className="row--between">
                    <span className="text-success" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.3px' }}>
                      DROP-OFF · {formatDistanceKm(offer.distanceMeters.dropoff).toUpperCase()}
                    </span>
                    <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                      ~{offer.dropoffEtaMinutes} min
                    </span>
                  </div>
                  <h2 style={{ fontSize: 16, fontWeight: 600 }}>{offer.customer.shortAddress}</h2>
                  <p className="text-secondary" style={{ fontSize: 13 }}>{offer.customer.landmark}</p>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {isPending && (
        <footer className="sticky-footer sticky-footer--row">
          <button
            type="button"
            className="btn btn--secondary"
            style={{ flex: '0 0 34%' }}
            onClick={() => setConfirmDeclineOpen(true)}
          >
            Decline
          </button>
          <button
            type="button"
            className="btn btn--primary"
            style={{ flex: 1 }}
            onClick={handleAccept}
          >
            Accept Order · {formatPaise(offer.earningEstimatePaise)}
          </button>
        </footer>
      )}

      <Modal
        open={confirmDeclineOpen}
        onClose={() => setConfirmDeclineOpen(false)}
        title="Decline this offer?"
        subtitle={`Order #${offer.displayId} · ${offer.restaurant.name}`}
        variant="dialog"
      >
        <p className="text-secondary" style={{ fontSize: 14 }}>
          Declining counts toward your daily incentive denial limit (demo rule). No active order will be created.
        </p>
        <div className="row" style={{ gap: 10 }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            style={{ flex: 1 }}
            onClick={() => setConfirmDeclineOpen(false)}
          >
            Keep Reviewing
          </button>
          <button
            type="button"
            className="btn btn--danger btn--sm"
            style={{ flex: 1 }}
            onClick={handleConfirmDecline}
          >
            Decline Offer
          </button>
        </div>
      </Modal>
    </>
  );
}
