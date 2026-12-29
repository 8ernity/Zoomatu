import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PhoneCall,
  ReceiptText,
  Store,
  UserX,
  Banknote,
  MapPinOff,
  ChevronRight,
  ShieldCheck,
  MessageSquare,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { getNextDeliveryRoute } from '../../domain/orders/orderStateMachine.js';
import PageHeader from '../../components/navigation/PageHeader.jsx';
import Modal from '../../components/common/Modal.jsx';

const ISSUE_CATEGORIES = [
  { id: 'order', label: 'Order-related problems', icon: ReceiptText },
  { id: 'restaurant', label: 'Restaurant pickup problems', icon: Store },
  { id: 'customer', label: 'Customer-related problems', icon: UserX },
  { id: 'payment', label: 'Payment & earnings issues', icon: Banknote },
  { id: 'map', label: 'Report incorrect map location', icon: MapPinOff },
];

export default function HelpSafetyPage() {
  const navigate = useNavigate();
  const { state, activeOrder, createSupportTicket, sendSupportMessage } = useAppState();

  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [issueNote, setIssueNote] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');

  const handleSubmitTicket = (e) => {
    e.preventDefault();
    if (!selectedIssue) return;
    createSupportTicket({
      category: selectedIssue.label,
      orderDisplayId: activeOrder?.displayId || null,
      summary: issueNote.trim() || `Demo report submitted for ${selectedIssue.label}.`,
    });
    setIssueNote('');
    setSelectedIssue(null);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendSupportMessage(chatInput);
    setChatInput('');
  };

  return (
    <>
      <PageHeader title="Help & Safety" showBack backTo="/profile" />

      <main className="page-main page-main--with-footer">
        {/* Emergency SOS Card (matches Stitch 15 — explicitly mock demo action) */}
        <section className="card card--danger-outline" aria-label="Emergency safety section">
          <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '999px',
                background: 'var(--color-error)',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                fontWeight: 700,
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              *
            </div>
            <div className="col" style={{ gap: 3 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-on-error-soft)' }}>
                Emergency SOS · 24×7 (Demo)
              </h2>
              <p className="text-secondary" style={{ fontSize: 13 }}>
                Immediate help info for road accidents, medical emergencies, or safety threats.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn--danger btn--full"
            onClick={() => setSosModalOpen(true)}
          >
            <PhoneCall size={18} aria-hidden="true" />
            <span>SOS Call Emergency Helpline (Demo)</span>
          </button>
        </section>

        {/* Active Order Context Card */}
        <section className="card card--compact" aria-label="Active order help context">
          <div className="row--between">
            <div className="col" style={{ gap: 2 }}>
              <span className="text-primary" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.3px' }}>
                {activeOrder ? `ACTIVE ORDER · #${activeOrder.displayId}` : 'ORDER SUPPORT'}
              </span>
              <strong style={{ fontSize: 15 }}>
                {activeOrder ? `${activeOrder.restaurant.name}, ${activeOrder.restaurant.area}` : 'No active delivery'}
              </strong>
              <span className="text-secondary" style={{ fontSize: 12 }}>
                {activeOrder
                  ? 'Get instant help with this delivery'
                  : 'Select an issue category below to open a demo ticket'}
              </span>
            </div>
            {activeOrder && (
              <button
                type="button"
                className="btn btn--soft-primary btn--sm"
                onClick={() => navigate(getNextDeliveryRoute(activeOrder))}
              >
                Order Help
              </button>
            )}
          </div>
        </section>

        {/* Report an Issue Categories */}
        <section className="card" style={{ padding: 0, overflow: 'hidden' }} aria-label="Report an issue">
          <div style={{ padding: '14px 16px 8px' }}>
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Report an Issue</h2>
          </div>
          {ISSUE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                className="list-item"
                onClick={() => setSelectedIssue(cat)}
              >
                <div className="row" style={{ gap: 12 }}>
                  <Icon size={19} color="var(--color-on-surface-secondary)" aria-hidden="true" />
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{cat.label}</span>
                </div>
                <ChevronRight size={18} color="var(--color-on-surface-secondary)" aria-hidden="true" />
              </button>
            );
          })}
        </section>

        {/* Recent Demo Tickets */}
        {state.supportTickets.length > 0 && (
          <section className="card" aria-label="Recent support tickets">
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Your Support Tickets (Demo)</h2>
            {state.supportTickets.slice(0, 3).map((t, idx) => (
              <React.Fragment key={t.id}>
                {idx > 0 && <hr className="divider" />}
                <div className="row--between" style={{ alignItems: 'flex-start' }}>
                  <div className="col" style={{ gap: 2 }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>
                      #{t.id} · {t.category}
                    </span>
                    <span className="text-secondary" style={{ fontSize: 12 }}>{t.summary}</span>
                  </div>
                  <span className="badge badge--neutral" style={{ fontSize: 11 }}>{t.status}</span>
                </div>
              </React.Fragment>
            ))}
          </section>
        )}

        {/* Safety & FAQs */}
        <section className="card" aria-label="Safety and FAQs">
          <div className="row" style={{ gap: 8 }}>
            <ShieldCheck size={19} color="var(--color-on-success-soft)" aria-hidden="true" />
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Safety &amp; Frequently Asked</h2>
          </div>

          <div className="stat-tile" style={{ padding: 12, gap: 4 }}>
            <strong style={{ fontSize: 14 }}>When are weekly payouts settled?</strong>
            <p className="text-secondary" style={{ fontSize: 13 }}>
              Every Wednesday to your verified primary bank account (sample schedule for demo).
            </p>
          </div>

          <div className="stat-tile" style={{ padding: 12, gap: 4 }}>
            <strong style={{ fontSize: 14 }}>Rider safety gear reminder</strong>
            <p className="text-secondary" style={{ fontSize: 13 }}>
              Always wear a certified helmet and keep reflective strips visible at night.
            </p>
          </div>
        </section>
      </main>

      <footer className="sticky-footer">
        <button
          type="button"
          className="btn btn--secondary btn--full"
          onClick={() => setChatOpen(true)}
        >
          <MessageSquare size={18} aria-hidden="true" />
          <span>Chat with Rider Support</span>
        </button>
      </footer>

      {/* SOS Demo Modal — explicitly states NO real call is placed */}
      <Modal
        open={sosModalOpen}
        onClose={() => setSosModalOpen(false)}
        title="Emergency Helpline (Demo Action)"
        variant="dialog"
      >
        <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
          <AlertTriangle size={20} color="var(--color-error)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <p className="text-secondary" style={{ fontSize: 14 }}>
            This is a simulated demo button. <strong>No real emergency call is placed.</strong> In a real emergency in India, dial <strong>112</strong> directly from your phone.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--primary btn--sm btn--full"
          onClick={() => setSosModalOpen(false)}
        >
          Understood
        </button>
      </Modal>

      {/* Report Issue Ticket Sheet */}
      <Modal
        open={Boolean(selectedIssue)}
        onClose={() => setSelectedIssue(null)}
        title={selectedIssue?.label || 'Report an Issue'}
        subtitle="Creates a fictional demo ticket in your session"
      >
        <form onSubmit={handleSubmitTicket} className="col" style={{ gap: 12 }}>
          <label className="col" style={{ gap: 6, fontSize: 13, fontWeight: 600 }}>
            Describe the issue (no real personal info)
            <textarea
              rows={3}
              value={issueNote}
              onChange={(e) => setIssueNote(e.target.value)}
              placeholder="e.g., Restaurant wait time exceeded 10 minutes…"
              style={{
                borderRadius: 12,
                border: '1px solid var(--color-border-strong)',
                padding: 12,
                fontSize: 14,
                fontWeight: 400,
                resize: 'vertical',
              }}
            />
          </label>
          <button type="submit" className="btn btn--primary btn--full">
            Submit Demo Ticket
          </button>
        </form>
      </Modal>

      {/* Rider Support Chat Sheet */}
      <Modal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title="Rider Support Chat (Demo)"
        subtitle="Automated fictional responses for preview"
      >
        <div className="col" style={{ gap: 8, maxHeight: 260, overflowY: 'auto' }}>
          {state.supportMessages.map((msg) => (
            <div
              key={msg.id}
              style={{
                alignSelf: msg.sender === 'rider' ? 'flex-end' : 'flex-start',
                background: msg.sender === 'rider' ? 'var(--color-primary)' : 'var(--color-surface-secondary)',
                color: msg.sender === 'rider' ? '#FFFFFF' : 'var(--color-on-surface)',
                borderRadius: 12,
                padding: '9px 12px',
                fontSize: 14,
                maxWidth: '85%',
              }}
            >
              <div>{msg.text}</div>
              <div style={{ fontSize: 10, opacity: 0.72, marginTop: 3 }}>{msg.time}</div>
            </div>
          ))}
        </div>

        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {['Payout schedule?', 'Map GPS fallback', 'COD rule'].map((chip) => (
            <button
              key={chip}
              type="button"
              className="btn--pill"
              onClick={() => sendSupportMessage(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        <form onSubmit={handleChatSubmit} className="row" style={{ gap: 8 }}>
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask support (demo)…"
            aria-label="Message rider support"
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 12,
              border: '1px solid var(--color-border-strong)',
              padding: '0 12px',
              fontSize: 14,
            }}
          />
          <button type="submit" className="btn btn--primary btn--sm" aria-label="Send message">
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
      </Modal>
    </>
  );
}
