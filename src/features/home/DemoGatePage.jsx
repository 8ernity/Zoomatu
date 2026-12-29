import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bike, ShieldCheck, ArrowRight, UserPlus } from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import partnerAvatar from '../../assets/partner-avatar.png';

export default function DemoGatePage() {
  const navigate = useNavigate();
  const { state, enterDemoSession } = useAppState();

  return (
    <main className="page-main" style={{ justifyContent: 'center', minHeight: '100dvh', gap: 18 }}>
      <div className="col" style={{ alignItems: 'center', textAlign: 'center', gap: 8 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: 'var(--color-primary)',
            color: '#FFFFFF',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Bike size={30} aria-hidden="true" />
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.4px' }}>Zoomatu</h1>
        <p className="text-secondary" style={{ fontSize: 14, maxWidth: 290 }}>
          Interactive delivery-partner operations demo. No Aadhaar, PAN, or real sign-up required.
        </p>
      </div>

      <section className="card" style={{ gap: 14 }}>
        <div className="row" style={{ gap: 12 }}>
          <img
            src={state.partner.avatarDataUrl || partnerAvatar}
            alt="Sample partner avatar"
            style={{
              width: 50,
              height: 50,
              borderRadius: '999px',
              objectFit: 'cover',
              border: '1px solid var(--color-border)',
            }}
          />
          <div className="col" style={{ gap: 1 }}>
            <strong style={{ fontSize: 16 }}>{state.partner.displayName}</strong>
            <span className="text-secondary" style={{ fontSize: 12 }}>
              {state.partner.partnerCode} (Demo) · {state.partner.zoneName}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn--primary btn--full"
          onClick={enterDemoSession}
        >
          <span>Continue as Demo Partner</span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="btn btn--secondary btn--full"
          onClick={() => navigate('/onboarding')}
        >
          <UserPlus size={18} aria-hidden="true" />
          <span>Set Up My Profile (First Time)</span>
        </button>

        <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
          <ShieldCheck size={16} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <p className="text-secondary" style={{ fontSize: 12 }}>
            All names, orders, earnings, routes, and bank details are fictional demo data.
          </p>
        </div>
      </section>
    </main>
  );
}
