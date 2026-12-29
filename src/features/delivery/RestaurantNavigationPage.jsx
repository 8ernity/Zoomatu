import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, Store, HelpCircle } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { ORDER_STATUS } from '../../domain/shared/constants.js';
import { formatDistanceKm } from '../../utils/formatters.js';
import MapView from '../../components/maps/MapView.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function RestaurantNavigationPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { state, markArrivedAtPickup } = useAppState();
  const [callModalOpen, setCallModalOpen] = useState(false);

  const order = state.orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <main className="page-main" style={{ justifyContent: 'center', minHeight: '100dvh' }}>
        <EmptyState
          icon={Store}
          title="Order Not Found"
          description="Return to your orders list to resume an active delivery."
          action={
            <button type="button" className="btn btn--primary" onClick={() => navigate('/orders')}>
              Go to Orders
            </button>
          }
        />
      </main>
    );
  }

  const handleArrived = () => {
    if (order.status === ORDER_STATUS.HEADING_TO_PICKUP) {
      markArrivedAtPickup(order.id);
    }
    navigate(`/delivery/${order.id}/pickup`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
      {/* Minimal Focused Top Bar */}
      <header
        style={{
          background: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          padding: 'calc(8px + var(--safe-top)) 12px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        <button
          type="button"
          className="icon-btn"
          style={{ width: 36, height: 36 }}
          onClick={() => navigate('/')}
          aria-label="Back to home"
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <span className="mono" style={{ fontSize: 13, fontWeight: 600 }}>
          #{order.displayId}
        </span>
        <button
          type="button"
          className="icon-btn"
          style={{ width: 36, height: 36 }}
          onClick={() => navigate('/help')}
          aria-label="Help and safety"
        >
          <HelpCircle size={18} aria-hidden="true" />
        </button>
      </header>

      {/* Interactive Leaflet Navigation Map */}
      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        <MapView
          stage="pickup"
          routePoints={order.routeToPickup || []}
          destinationLabel={order.restaurant.name}
          distanceMeters={order.distanceMeters.pickup}
          etaMinutes={order.pickupEtaMinutes || 5}
          bannerTitle="Head to Park Street pickup"
        />
      </div>

      {/* Bottom Sheet (matches Stitch 03) */}
      <section
        aria-label="Restaurant destination details"
        style={{
          background: 'var(--color-surface)',
          borderRadius: '20px 20px 0 0',
          padding: '10px 16px calc(16px + var(--safe-bottom))',
          boxShadow: 'var(--shadow-sheet)',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          zIndex: 30,
        }}
      >
        <div className="sheet-handle" aria-hidden="true" />

        <div className="row--between">
          <Badge variant="primary">Go to Restaurant</Badge>
          <span className="tabular-nums" style={{ fontSize: 15, fontWeight: 600 }}>
            {order.pickupEtaMinutes || 5} min ({formatDistanceKm(order.distanceMeters.pickup)})
          </span>
        </div>

        <div className="row--between" style={{ alignItems: 'flex-start', gap: 12 }}>
          <div className="col" style={{ gap: 4 }}>
            <h1 style={{ fontSize: 21, fontWeight: 700, lineHeight: '26px' }}>
              {order.restaurant.name}
            </h1>
            <p className="text-secondary" style={{ fontSize: 14 }}>
              {order.restaurant.shortAddress || order.restaurant.address}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn--danger-soft"
            style={{ width: 44, height: 44 }}
            onClick={() => setCallModalOpen(true)}
            aria-label="Call restaurant (demo action)"
          >
            <Phone size={19} aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className="btn btn--primary btn--full"
          onClick={handleArrived}
        >
          <Store size={19} aria-hidden="true" />
          <span>I&apos;ve Arrived</span>
        </button>
      </section>

      <Modal
        open={callModalOpen}
        onClose={() => setCallModalOpen(false)}
        title="Call Restaurant (Demo)"
        subtitle={order.restaurant.name}
        variant="dialog"
      >
        <p className="text-secondary" style={{ fontSize: 14 }}>
          Simulated call action for Zoomatu demo. No real phone call is placed and restaurant numbers remain masked.
        </p>
        <button
          type="button"
          className="btn btn--primary btn--sm btn--full"
          onClick={() => setCallModalOpen(false)}
        >
          Close Demo Call
        </button>
      </Modal>
    </div>
  );
}
