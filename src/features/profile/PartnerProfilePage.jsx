import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bike,
  TrendingUp,
  Landmark,
  Bell,
  Languages,
  Lock,
  HelpCircle,
  LogOut,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import { calculatePerformanceMetrics } from '../../domain/performance/performanceEngine.js';
import Badge from '../../components/common/Badge.jsx';
import ToggleSwitch from '../../components/common/ToggleSwitch.jsx';
import Modal from '../../components/common/Modal.jsx';
import BottomNav from '../../components/navigation/BottomNav.jsx';
import partnerAvatar from '../../assets/partner-avatar.png';

const LANGUAGE_LABELS = {
  'en-IN': 'English (India)',
  'bn-IN': 'বাংলা (Preview)',
  'hi-IN': 'हिन्दी (Preview)',
};

export default function PartnerProfilePage() {
  const navigate = useNavigate();
  const { state, toggleNotificationPref, setLanguage, resetDemo } = useAppState();
  const perf = calculatePerformanceMetrics(state, 'week');

  const [langModalOpen, setLangModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  return (
    <>
      <header className="app-header">
        <div className="app-header__row">
          <h1 className="app-header__title">Profile</h1>
          <Badge variant="success">{state.partner.accountStatus}</Badge>
        </div>
      </header>

      <main className="page-main page-main--with-nav">
        {/* Partner Identity Card (matches Stitch 16 — fictional masked details only, NO Aadhaar/PAN) */}
        <section className="card" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div className="row" style={{ gap: 14, minWidth: 0 }}>
            <img
              src={state.partner.avatarDataUrl || partnerAvatar}
              alt={`${state.partner.displayName} avatar`}
              style={{
                width: 64,
                height: 64,
                borderRadius: '999px',
                objectFit: 'cover',
                border: '1px solid var(--color-border)',
                flexShrink: 0,
              }}
            />
            <div className="col" style={{ gap: 2, minWidth: 0 }}>
              <h2 style={{ fontSize: 19, fontWeight: 700 }}>{state.partner.displayName}</h2>
              <span className="text-secondary" style={{ fontSize: 13 }}>
                Partner ID: {state.partner.partnerCode} (Demo)
              </span>
              <span className="text-secondary tabular-nums" style={{ fontSize: 13 }}>
                {state.partner.phoneMasked}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn--pill"
            style={{ color: 'var(--color-primary)', flexShrink: 0 }}
            onClick={() => navigate('/onboarding')}
          >
            Edit
          </button>
        </section>

        {/* Vehicle Card */}
        <section className="card card--compact" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: 'var(--color-surface-secondary)',
                border: '1px solid var(--color-border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Bike size={21} aria-hidden="true" />
            </div>
            <div className="col" style={{ gap: 1 }}>
              <strong style={{ fontSize: 15 }}>{state.partner.vehicle.makeModel}</strong>
              <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                Reg: {state.partner.vehicle.registrationMasked}
              </span>
            </div>
          </div>
          <Badge variant="neutral">{state.partner.vehicle.label}</Badge>
        </section>

        {/* Settings Menu Card (matches Stitch 16) */}
        <section className="card" style={{ padding: 0, overflow: 'hidden' }} aria-label="Account settings">
          <button type="button" className="list-item" onClick={() => navigate('/performance')}>
            <div className="row" style={{ gap: 12 }}>
              <TrendingUp size={20} color="var(--color-primary)" aria-hidden="true" />
              <div className="col" style={{ gap: 1 }}>
                <span style={{ fontSize: 15, fontWeight: 500 }}>Performance Analytics</span>
                <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                  {perf.ratingAverage.toFixed(1)} ★ · {perf.onTimePct}% on-time
                </span>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-on-surface-secondary)" aria-hidden="true" />
          </button>

          <button type="button" className="list-item" onClick={() => navigate('/earnings/payouts')}>
            <div className="row" style={{ gap: 12 }}>
              <Landmark size={20} color="var(--color-on-surface-secondary)" aria-hidden="true" />
              <div className="col" style={{ gap: 1 }}>
                <span style={{ fontSize: 15, fontWeight: 500 }}>Bank Payout Settings</span>
                <span className="text-secondary" style={{ fontSize: 12 }}>
                  {state.partner.bankAccount.bankName} · {state.partner.bankAccount.maskedNumber}
                </span>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-on-surface-secondary)" aria-hidden="true" />
          </button>

          <div className="list-item" style={{ cursor: 'default' }}>
            <div className="row" style={{ gap: 12 }}>
              <Bell size={20} color="var(--color-on-surface-secondary)" aria-hidden="true" />
              <span style={{ fontSize: 15, fontWeight: 500 }}>Notification Preferences</span>
            </div>
            <ToggleSwitch
              checked={Boolean(state.partner.notificationsEnabled)}
              onChange={toggleNotificationPref}
              label="Toggle notification preferences"
            />
          </div>

          <button type="button" className="list-item" onClick={() => setLangModalOpen(true)}>
            <div className="row" style={{ gap: 12 }}>
              <Languages size={20} color="var(--color-on-surface-secondary)" aria-hidden="true" />
              <div className="col" style={{ gap: 1 }}>
                <span style={{ fontSize: 15, fontWeight: 500 }}>App Language</span>
                <span className="text-secondary" style={{ fontSize: 12 }}>
                  {LANGUAGE_LABELS[state.partner.language] || 'English (India)'}
                </span>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-on-surface-secondary)" aria-hidden="true" />
          </button>

          <button type="button" className="list-item" onClick={() => setPrivacyModalOpen(true)}>
            <div className="row" style={{ gap: 12 }}>
              <Lock size={20} color="var(--color-on-surface-secondary)" aria-hidden="true" />
              <span style={{ fontSize: 15, fontWeight: 500 }}>Privacy &amp; Security</span>
            </div>
            <ChevronRight size={18} color="var(--color-on-surface-secondary)" aria-hidden="true" />
          </button>

          <button type="button" className="list-item" onClick={() => navigate('/help')}>
            <div className="row" style={{ gap: 12 }}>
              <HelpCircle size={20} color="var(--color-on-surface-secondary)" aria-hidden="true" />
              <span style={{ fontSize: 15, fontWeight: 500 }}>Help &amp; Safety</span>
            </div>
            <ChevronRight size={18} color="var(--color-on-surface-secondary)" aria-hidden="true" />
          </button>
        </section>

        {/* Log Out / Reset Demo */}
        <button
          type="button"
          className="btn btn--secondary btn--full"
          style={{ color: 'var(--color-primary)', borderColor: 'var(--color-border)' }}
          onClick={() => setLogoutModalOpen(true)}
        >
          <LogOut size={18} aria-hidden="true" />
          <span>Log Out</span>
        </button>

        <button
          type="button"
          className="btn btn--ghost btn--full"
          style={{ color: 'var(--color-on-surface-secondary)', fontSize: 13 }}
          onClick={() => {
            resetDemo({ enterDemoGate: false });
            navigate('/');
          }}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset Demo Data to Initial State</span>
        </button>
      </main>

      {/* Language Selector Sheet */}
      <Modal
        open={langModalOpen}
        onClose={() => setLangModalOpen(false)}
        title="App Language"
        subtitle="Demo preference — full localization planned for later release"
      >
        <div className="col" style={{ gap: 8 }}>
          {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
            <button
              key={code}
              type="button"
              className={`btn btn--full${state.partner.language === code ? ' btn--soft-primary' : ' btn--secondary'}`}
              style={{ justifyContent: 'space-between' }}
              onClick={() => {
                setLanguage(code);
                setLangModalOpen(false);
              }}
            >
              <span>{label}</span>
              {state.partner.language === code && <Badge variant="primary">Selected</Badge>}
            </button>
          ))}
        </div>
      </Modal>

      {/* Privacy & Security Info Modal */}
      <Modal
        open={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        title="Privacy & Security (Demo)"
        subtitle="How Zoomatu protects demo users"
      >
        <div className="col" style={{ gap: 10 }}>
          <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
            <ShieldCheck size={19} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <p className="text-secondary" style={{ fontSize: 13 }}>
              <strong>No Aadhaar, PAN, or KYC uploads.</strong> Zoomatu is an interactive demo using fictional partner, order, and bank display data.
            </p>
          </div>
          <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
            <ShieldCheck size={19} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <p className="text-secondary" style={{ fontSize: 13 }}>
              <strong>Foreground-only location.</strong> Browser geolocation is requested only when you tap the map location control. Simulated routes are clearly labelled.
            </p>
          </div>
          <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
            <ShieldCheck size={19} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <p className="text-secondary" style={{ fontSize: 13 }}>
              <strong>Masked demo data only.</strong> No secrets, OTP logs, real phone numbers, or real bank credentials are stored.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn--primary btn--sm btn--full"
          onClick={() => setPrivacyModalOpen(false)}
        >
          Done
        </button>
      </Modal>

      {/* Log Out / Reset Confirmation Dialog */}
      <Modal
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Log out of demo session?"
        variant="dialog"
      >
        <p className="text-secondary" style={{ fontSize: 14 }}>
          Logging out resets your fictional demo data and returns you to the demo welcome screen.
        </p>
        <div className="row" style={{ gap: 10 }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            style={{ flex: 1 }}
            onClick={() => setLogoutModalOpen(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            style={{ flex: 1 }}
            onClick={() => {
              setLogoutModalOpen(false);
              resetDemo({ enterDemoGate: true });
            }}
          >
            Log Out
          </button>
        </div>
      </Modal>

      <BottomNav />
    </>
  );
}
