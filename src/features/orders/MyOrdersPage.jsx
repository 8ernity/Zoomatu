import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Search, PackageOpen, X } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { ORDER_STATUS, ORDER_STATUS_LABEL } from '../../domain/shared/constants.js';
import { getNextDeliveryRoute, isActiveOrder } from '../../domain/orders/orderStateMachine.js';
import { formatDistanceKm, formatPaise, formatTime } from '../../utils/formatters.js';
import Badge from '../../components/common/Badge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import BottomNav from '../../components/navigation/BottomNav.jsx';
import Modal from '../../components/common/Modal.jsx';

export default function MyOrdersPage() {
  const navigate = useNavigate();
  const { state, pendingOffer } = useAppState();

  const [tab, setTab] = useState('active'); // 'active' | 'completed' | 'cancelled'
  const [query, setQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const activeOrders = useMemo(
    () => state.orders.filter((o) => isActiveOrder(o)),
    [state.orders]
  );
  const completedOrders = useMemo(
    () => state.orders.filter((o) => o.status === ORDER_STATUS.DELIVERED),
    [state.orders]
  );
  const cancelledOrders = useMemo(
    () =>
      state.orders.filter(
        (o) => o.status === ORDER_STATUS.CANCELLED || o.status === ORDER_STATUS.EXPIRED
      ),
    [state.orders]
  );

  const filterByQuery = (list) => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (o) =>
        o.restaurant?.name?.toLowerCase().includes(q) ||
        o.displayId?.toLowerCase().includes(q) ||
        o.customer?.shortAddress?.toLowerCase().includes(q)
    );
  };

  const filteredActive = filterByQuery(activeOrders);
  const filteredCompleted = filterByQuery(completedOrders);
  const filteredCancelled = filterByQuery(cancelledOrders);

  const renderOrderCard = (order) => {
    const isAct = isActiveOrder(order);
    const isDel = order.status === ORDER_STATUS.DELIVERED;
    const displayAmount = isDel
      ? (order.basePaise || 0) + (order.surgePaise || 0) + (order.tipPaise || 0)
      : order.earningEstimatePaise || 0;

    return (
      <article key={order.id} className="card card--compact">
        <div className="row--between" style={{ alignItems: 'flex-start' }}>
          <div className="col" style={{ gap: 2 }}>
            <div className="row" style={{ gap: 6 }}>
              {isAct && <span className="badge__dot badge__dot--red" style={{ width: 8, height: 8 }} aria-hidden="true" />}
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>{order.restaurant?.name}</h2>
            </div>
            <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
              Today{order.deliveredAt ? `, ${formatTime(order.deliveredAt)}` : ''} ·{' '}
              {formatDistanceKm(order.distanceMeters?.total || 0)}
            </span>
          </div>
          <span className="badge badge--neutral mono" style={{ fontSize: 11 }}>
            #{order.displayId}
          </span>
        </div>

        <div className="row--between">
          <Badge variant={isAct ? 'primary' : isDel ? 'success' : 'error'}>
            {ORDER_STATUS_LABEL[order.status] || order.status}
          </Badge>
          <span
            className={`tabular-nums${isDel ? ' text-success' : ''}`}
            style={{ fontSize: 17, fontWeight: 700 }}
          >
            {formatPaise(displayAmount)}
          </span>
        </div>

        <hr className="divider" />

        <div className="row--between">
          <span className="text-secondary" style={{ fontSize: 13 }}>
            {order.restaurant?.area} → {order.customer?.shortAddress}
          </span>
          {isAct ? (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => navigate(getNextDeliveryRoute(order))}
            >
              Resume
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setSelectedOrder(order)}
            >
              Details
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <>
      <header className="app-header" style={{ paddingBottom: 0 }}>
        <div className="app-header__row">
          <h1 className="app-header__title">My Orders</h1>
          <span className="badge badge--neutral" style={{ padding: '6px 12px', fontSize: 12 }}>
            <Calendar size={14} aria-hidden="true" />
            <span>Today, 28 Dec</span>
          </span>
        </div>

        <div className="search-box">
          <Search size={17} color="var(--color-on-surface-secondary)" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search restaurant or order ID"
            aria-label="Search orders by restaurant or order ID"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              style={{ background: 'transparent', border: 'none', padding: 4, display: 'inline-flex' }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="underline-tabs" role="tablist" aria-label="Filter orders by status">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'active'}
            className={`underline-tab${tab === 'active' ? ' underline-tab--active' : ''}`}
            onClick={() => setTab('active')}
          >
            Active ({activeOrders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'completed'}
            className={`underline-tab${tab === 'completed' ? ' underline-tab--active' : ''}`}
            onClick={() => setTab('completed')}
          >
            Completed ({completedOrders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'cancelled'}
            className={`underline-tab${tab === 'cancelled' ? ' underline-tab--active' : ''}`}
            onClick={() => setTab('cancelled')}
          >
            Cancelled ({cancelledOrders.length})
          </button>
        </div>
      </header>

      <main className="page-main page-main--with-nav">
        {tab === 'active' && (
          <>
            {filteredActive.length > 0 ? (
              filteredActive.map(renderOrderCard)
            ) : pendingOffer ? (
              <div className="card card--compact">
                <div className="row--between">
                  <div className="col" style={{ gap: 2 }}>
                    <h2 style={{ fontSize: 16, fontWeight: 600 }}>Pending Offer Ready</h2>
                    <span className="text-secondary" style={{ fontSize: 13 }}>
                      #{pendingOffer.displayId} · {pendingOffer.restaurant.name} ({formatPaise(pendingOffer.earningEstimatePaise)})
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => navigate(`/orders/offer/${pendingOffer.id}`)}
                  >
                    Review
                  </button>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={PackageOpen}
                title="No Active Deliveries"
                description={query ? 'No active orders match your search.' : 'Go online on Home to accept a new demo delivery offer.'}
                action={
                  !query && (
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => navigate('/')}>
                      Go to Home
                    </button>
                  )
                }
              />
            )}

            {/* Recent Today Preview (matches Stitch 08) */}
            {filteredCompleted.length > 0 && (
              <>
                <div className="row--between" style={{ marginTop: 8 }}>
                  <span className="text-secondary" style={{ fontSize: 13, fontWeight: 600 }}>
                    Recent Today
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    style={{ fontSize: 13 }}
                    onClick={() => setTab('completed')}
                  >
                    See all {completedOrders.length}
                  </button>
                </div>
                {renderOrderCard(filteredCompleted[0])}
              </>
            )}
          </>
        )}

        {tab === 'completed' &&
          (filteredCompleted.length > 0 ? (
            filteredCompleted.map(renderOrderCard)
          ) : (
            <EmptyState
              icon={PackageOpen}
              title="No Completed Orders"
              description="No completed orders match your current search filter."
            />
          ))}

        {tab === 'cancelled' &&
          (filteredCancelled.length > 0 ? (
            filteredCancelled.map(renderOrderCard)
          ) : (
            <EmptyState
              icon={PackageOpen}
              title="No Cancelled or Expired Orders"
              description="Declined or expired demo offers will appear here."
            />
          ))}
      </main>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order #${selectedOrder.displayId}` : 'Order Details'}
        subtitle={selectedOrder?.restaurant?.name}
      >
        {selectedOrder && (
          <div className="col" style={{ gap: 10 }}>
            <div className="row--between">
              <span className="text-secondary">Status</span>
              <Badge variant={selectedOrder.status === ORDER_STATUS.DELIVERED ? 'success' : 'error'}>
                {ORDER_STATUS_LABEL[selectedOrder.status]}
              </Badge>
            </div>
            <div className="row--between">
              <span className="text-secondary">Route</span>
              <span style={{ fontWeight: 500 }}>
                {selectedOrder.restaurant?.area} → {selectedOrder.customer?.shortAddress}
              </span>
            </div>
            <div className="row--between">
              <span className="text-secondary">Distance</span>
              <span className="tabular-nums">{formatDistanceKm(selectedOrder.distanceMeters?.total || 0)}</span>
            </div>
            <hr className="divider" />
            <div className="row--between">
              <span className="text-secondary">Base Earning</span>
              <span className="tabular-nums">{formatPaise(selectedOrder.basePaise || 0)}</span>
            </div>
            <div className="row--between">
              <span className="text-secondary">Peak Surge</span>
              <span className="tabular-nums">{formatPaise(selectedOrder.surgePaise || 0)}</span>
            </div>
            {(selectedOrder.tipPaise || 0) > 0 && (
              <div className="row--between">
                <span className="text-secondary">Customer Tip</span>
                <span className="tabular-nums">{formatPaise(selectedOrder.tipPaise)}</span>
              </div>
            )}
            <div className="row--between" style={{ fontWeight: 700, fontSize: 16 }}>
              <span>Total</span>
              <span className="text-success tabular-nums">
                {formatPaise(
                  (selectedOrder.basePaise || 0) +
                    (selectedOrder.surgePaise || 0) +
                    (selectedOrder.tipPaise || 0)
                )}
              </span>
            </div>
            <p className="text-secondary" style={{ fontSize: 11, marginTop: 4 }}>
              Demo order record. Customer contact details are hidden outside active deliveries.
            </p>
          </div>
        )}
      </Modal>

      <BottomNav />
    </>
  );
}
