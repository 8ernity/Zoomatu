import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Phone,
  Headphones,
  ClipboardList,
  Receipt,
  Check,
  Store,
} from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { ORDER_STATUS } from '../../domain/shared/constants.js';
import { getNextDeliveryRoute } from '../../domain/orders/orderStateMachine.js';
import { formatTime } from '../../utils/formatters.js';
import PageHeader from '../../components/navigation/PageHeader.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function RestaurantPickupPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { state, togglePickupChecklist, confirmPickup } = useAppState();
  const [callModalOpen, setCallModalOpen] = useState(false);

  const order = state.orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <main className="page-main" style={{ justifyContent: 'center', minHeight: '100dvh' }}>
        <EmptyState
          icon={Store}
          title="Order Not Found"
          description="Could not load pickup details for this order."
          action={
            <button type="button" className="btn btn--primary" onClick={() => navigate('/orders')}>
              View Orders
            </button>
          }
        />
      </main>
    );
  }

  const itemSummary = (order.items || [])
    .map((item) => `${item.quantity}x ${item.name}`)
    .join(' · ');

  const alreadyPickedUp =
    order.status === ORDER_STATUS.PICKED_UP ||
    order.status === ORDER_STATUS.HEADING_TO_DROPOFF ||
    order.status === ORDER_STATUS.ARRIVED_AT_DROPOFF;

  const handleConfirmPickup = () => {
    if (alreadyPickedUp) {
      navigate(getNextDeliveryRoute(order));
      return;
    }
    const res = confirmPickup(order.id);
    if (res.ok) {
      navigate(
        res.alreadyPickedUp ? getNextDeliveryRoute(order) : `/delivery/${order.id}/dropoff/navigation`
      );
    }
  };

  return (
    <>
      <PageHeader
        title="Pickup Details"
        subtitle={`Order #${order.displayId}`}
        showBack
        backTo={`/delivery/${order.id}/pickup/navigation`}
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
        {/* Arrived Status Banner (matches Stitch 04) */}
        <div
          className="card card--compact card--success"
          role="status"
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div className="row" style={{ gap: 8 }}>
            <CheckCircle2 size={18} color="var(--color-on-success-soft)" aria-hidden="true" />
            <span className="text-success" style={{ fontSize: 14, fontWeight: 600 }}>
              Arrived at Restaurant
            </span>
          </div>
          <span className="text-success tabular-nums" style={{ fontSize: 13, fontWeight: 500 }}>
            {order.arrivedAtPickupAt ? formatTime(order.arrivedAtPickupAt) : '11:46 AM'}
          </span>
        </div>

        {/* Restaurant Info + Prep Status */}
        <section className="card" aria-label="Restaurant information">
          <div className="row--between" style={{ alignItems: 'flex-start', gap: 12 }}>
            <div className="col" style={{ gap: 4 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600 }}>{order.restaurant.name}</h2>
              <p className="text-secondary" style={{ fontSize: 14 }}>{order.restaurant.address}</p>
            </div>
            <button
              type="button"
              className="icon-btn icon-btn--danger-soft"
              style={{ width: 42, height: 42 }}
              onClick={() => setCallModalOpen(true)}
              aria-label="Call restaurant (demo)"
            >
              <Phone size={18} aria-hidden="true" />
            </button>
          </div>

          <hr className="divider" />

          <div className="row--between">
            <div className="col" style={{ gap: 2 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>Order Preparation</span>
              <span className="text-success" style={{ fontSize: 15, fontWeight: 700 }}>
                Order Ready
              </span>
            </div>
            <Badge variant="warning" icon={Clock}>
              Est. 4 min
            </Badge>
          </div>
        </section>

        {/* Customer Reference & Demo Pickup OTP */}
        <section className="card" aria-label="Order reference and items">
          <div className="row--between" style={{ alignItems: 'flex-start' }}>
            <div className="col" style={{ gap: 2 }}>
              <span className="text-secondary" style={{ fontSize: 12 }}>Customer Reference</span>
              <span style={{ fontSize: 16, fontWeight: 600 }}>{order.customer.displayName}</span>
            </div>
            <div className="stat-tile" style={{ alignItems: 'center', minWidth: 96, padding: '8px 12px' }}>
              <span className="stat-tile__label" style={{ fontSize: 11 }}>Pickup OTP</span>
              <span className="stat-tile__value mono" style={{ fontSize: 18, letterSpacing: '0.1em' }}>
                {order.pickupOtpDemo}
              </span>
            </div>
          </div>

          <div className="stat-tile" style={{ gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>
              {order.items?.length || 0} Items in Order
            </span>
            <span className="text-secondary" style={{ fontSize: 13 }}>{itemSummary}</span>
          </div>
        </section>

        {/* Pickup Instructions */}
        <section className="card" aria-label="Pickup instructions">
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>Pickup Instructions</h2>

          <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
            <ClipboardList size={18} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <p className="text-secondary" style={{ fontSize: 14 }}>{order.instructions.pickup}</p>
          </div>

          <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
            <Receipt size={18} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <p className="text-secondary" style={{ fontSize: 14 }}>
              Match order ID #{order.displayId} and demo OTP {order.pickupOtpDemo} on the takeaway receipt.
            </p>
          </div>
        </section>

        {/* Parcel Verification Checkbox Card */}
        <button
          type="button"
          className="card card--interactive"
          onClick={() => togglePickupChecklist(order.id, !order.pickupChecklistVerified)}
          role="checkbox"
          aria-checked={Boolean(order.pickupChecklistVerified)}
          style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: '999px',
              background: order.pickupChecklistVerified ? 'var(--color-primary)' : 'var(--color-surface)',
              border: `2px solid ${order.pickupChecklistVerified ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: 2,
            }}
          >
            {order.pickupChecklistVerified && <Check size={14} strokeWidth={3} aria-hidden="true" />}
          </span>
          <div className="col" style={{ gap: 2 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>Parcel collected &amp; verified</span>
            <span className="text-secondary" style={{ fontSize: 13 }}>
              Confirm tamper-evident seal is intact before leaving the restaurant.
            </span>
          </div>
        </button>
      </main>

      <footer className="sticky-footer">
        <button
          type="button"
          className="btn btn--primary btn--full"
          disabled={!alreadyPickedUp && !order.pickupChecklistVerified}
          onClick={handleConfirmPickup}
        >
          <CheckCircle2 size={19} aria-hidden="true" />
          <span>{alreadyPickedUp ? 'Continue to Customer' : 'Picked Up'}</span>
        </button>
      </footer>

      <Modal
        open={callModalOpen}
        onClose={() => setCallModalOpen(false)}
        title="Call Restaurant (Demo)"
        subtitle={order.restaurant.name}
        variant="dialog"
      >
        <p className="text-secondary" style={{ fontSize: 14 }}>
          Mock call dialog for Zoomatu demo. No real call is placed.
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
