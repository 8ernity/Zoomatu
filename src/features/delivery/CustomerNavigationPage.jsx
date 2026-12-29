import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MessageSquare, MapPin, HelpCircle, Send } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { ORDER_STATUS } from '../../domain/shared/constants.js';
import { formatDistanceKm, formatPaise } from '../../utils/formatters.js';
import MapView from '../../components/maps/MapView.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function CustomerNavigationPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { state, markArrivedAtDropoff, showToast } = useAppState();
  const [contactMode, setContactMode] = useState(null); // 'call' | 'chat' | null
  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState([
    { id: 'c1', sender: 'customer', text: 'Please ring the bell twice at Flat 4B!' },
  ]);

  const order = state.orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <main className="page-main" style={{ justifyContent: 'center', minHeight: '100dvh' }}>
        <EmptyState
          icon={MapPin}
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

  const handleReached = () => {
    if (order.status === ORDER_STATUS.HEADING_TO_DROPOFF || order.status === ORDER_STATUS.PICKED_UP) {
      markArrivedAtDropoff(order.id);
    }
    navigate(`/delivery/${order.id}/handover`);
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    const clean = chatText.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { id: `m_${Date.now()}`, sender: 'rider', text: clean }]);
    setChatText('');
    showToast('Demo message sent');
  };

  const isCod = order.payment?.method === 'COD' && order.payment?.codAmountPaise > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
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

      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        <MapView
          stage="dropoff"
          routePoints={order.routeToDropoff || []}
          destinationLabel={`${order.customer.shortAddress}`}
          distanceMeters={order.distanceMeters.dropoff}
          etaMinutes={order.dropoffEtaMinutes || 14}
          bannerTitle="Head to Ballygunge drop-off"
        />
      </div>

      {/* Bottom Sheet (matches Stitch 05) */}
      <section
        aria-label="Customer delivery details"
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
          <Badge variant="success">Heading to Customer</Badge>
          <span className="tabular-nums" style={{ fontSize: 15, fontWeight: 600 }}>
            {order.dropoffEtaMinutes || 14} min ({formatDistanceKm(order.distanceMeters.dropoff)})
          </span>
        </div>

        <div className="row--between" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="col" style={{ gap: 3, minWidth: 0 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, lineHeight: '25px' }}>
              {order.customer.displayName}
            </h1>
            <p style={{ fontSize: 14, color: 'var(--color-on-surface)', fontWeight: 500 }}>
              {order.customer.address}
            </p>
            <p className="text-secondary" style={{ fontSize: 12 }}>
              {order.customer.landmark}{order.customer.intercom ? ` · ${order.customer.intercom}` : ''}
            </p>
          </div>
          <div className="row" style={{ gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              className="icon-btn icon-btn--white"
              style={{ width: 42, height: 42 }}
              onClick={() => setContactMode('chat')}
              aria-label="Chat with customer (demo)"
            >
              <MessageSquare size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--danger-soft"
              style={{ width: 42, height: 42 }}
              onClick={() => setContactMode('call')}
              aria-label="Call customer (demo)"
            >
              <Phone size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          className="stat-tile"
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 12px',
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 500 }}>
            {order.restaurant.name} · {order.items?.length || 0} items
          </span>
          {isCod ? (
            <Badge variant="warning">COD: {formatPaise(order.payment.codAmountPaise)}</Badge>
          ) : (
            <Badge variant="success">Prepaid</Badge>
          )}
        </div>

        <button
          type="button"
          className="btn btn--primary btn--full"
          onClick={handleReached}
        >
          <MapPin size={19} aria-hidden="true" />
          <span>I&apos;ve Reached</span>
        </button>
      </section>

      {/* Demo Call Modal */}
      <Modal
        open={contactMode === 'call'}
        onClose={() => setContactMode(null)}
        title="Call Customer (Demo)"
        subtitle={`${order.customer.displayName} · ${order.customer.phoneMasked}`}
        variant="dialog"
      >
        <p className="text-secondary" style={{ fontSize: 14 }}>
          Customer numbers are masked in Zoomatu. No real phone call is placed in demo mode.
        </p>
        <button
          type="button"
          className="btn btn--primary btn--sm btn--full"
          onClick={() => setContactMode(null)}
        >
          Close
        </button>
      </Modal>

      {/* Demo Chat Sheet */}
      <Modal
        open={contactMode === 'chat'}
        onClose={() => setContactMode(null)}
        title={`Chat · ${order.customer.displayName}`}
        subtitle="Demo masked chat — fictional order context only"
      >
        <div className="col" style={{ gap: 8, minHeight: 140 }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.sender === 'rider' ? 'flex-end' : 'flex-start',
                background: m.sender === 'rider' ? 'var(--color-primary)' : 'var(--color-surface-secondary)',
                color: m.sender === 'rider' ? '#FFFFFF' : 'var(--color-on-surface)',
                borderRadius: 12,
                padding: '9px 12px',
                fontSize: 14,
                maxWidth: '82%',
              }}
            >
              {m.text}
            </div>
          ))}
        </div>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {['I am arriving in 2 mins', 'At the building gate'].map((quick) => (
            <button
              key={quick}
              type="button"
              className="btn--pill"
              onClick={() => {
                setMessages((prev) => [...prev, { id: `q_${Date.now()}`, sender: 'rider', text: quick }]);
              }}
            >
              {quick}
            </button>
          ))}
        </div>
        <form onSubmit={handleSendChat} className="row" style={{ gap: 8 }}>
          <input
            type="text"
            className="search-box"
            style={{ flex: 1, minHeight: 44, padding: '0 12px', border: '1px solid var(--color-border)' }}
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Type a message (demo)…"
            aria-label="Message customer"
          />
          <button type="submit" className="btn btn--primary btn--sm" aria-label="Send message">
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
      </Modal>
    </div>
  );
}
