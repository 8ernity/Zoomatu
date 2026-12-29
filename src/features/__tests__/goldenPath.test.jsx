import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppStateProvider } from '../../app/providers/AppStateContext.jsx';
import { createSeedState } from '../../data/seed/seedData.js';
import PartnerHomePage from '../home/PartnerHomePage.jsx';
import EarningsOverviewPage from '../earnings/EarningsOverviewPage.jsx';
import PartnerProfilePage from '../profile/PartnerProfilePage.jsx';
import DeliveryHandoverPage from '../delivery/DeliveryHandoverPage.jsx';
import DeliverySuccessPage from '../delivery/DeliverySuccessPage.jsx';
import OnboardingPage from '../onboarding/OnboardingPage.jsx';
import { acceptOfferTransition } from '../../domain/orders/orderStateMachine.js';
import { ORDER_STATUS } from '../../domain/shared/constants.js';

function renderWithState(ui, { initialState = createSeedState(), route = '/' } = {}) {
  return render(
    <AppStateProvider initialState={initialState}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </AppStateProvider>
  );
}

describe('Zoomatu UI integration tests', () => {
  it('shows offline state initially on Home and reveals pending offer when toggled online', () => {
    renderWithState(<PartnerHomePage />);

    expect(screen.getByText('You are Offline')).toBeInTheDocument();
    expect(screen.getByText('₹1,240')).toBeInTheDocument();
    expect(screen.getByText('14 / 20')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('switch', { name: /go online/i }));

    expect(screen.getByText('You are Online')).toBeInTheDocument();
    expect(screen.getByText('New Delivery Offer')).toBeInTheDocument();
    expect(screen.getByText('Arsalan Restaurant')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /review offer/i })).toBeInTheDocument();
  });

  it('switches period tabs on Earnings Overview and displays reconciled values', () => {
    renderWithState(<EarningsOverviewPage />, { route: '/earnings' });

    expect(screen.getByText('Weekly Earnings (22–28 Dec)')).toBeInTheDocument();
    expect(screen.getAllByText('₹8,325').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('tab', { name: 'Today' }));
    expect(screen.getByText("Today's Earnings (28 Dec)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'This Month' }));
    expect(screen.getByText('Monthly Earnings (Dec 2026)')).toBeInTheDocument();
    expect(screen.getAllByText('₹34,585').length).toBeGreaterThan(0);
  });

  it('enforces COD, OTP, and handover checklist on Delivery Handover before enabling Complete Delivery', () => {
    const seed = createSeedState();
    const offer = seed.offers[0];
    const accepted = acceptOfferTransition(seed, offer.id, '2026-12-28T11:40:00+05:30');
    const activeState = {
      ...accepted.state,
      orders: accepted.state.orders.map((o) =>
        o.id === offer.orderId
          ? {
              ...o,
              status: ORDER_STATUS.ARRIVED_AT_DROPOFF,
              payment: { ...o.payment, collectionConfirmed: false },
              dropoffOtpVerified: false,
              handoverChecklistVerified: false,
            }
          : o
      ),
    };

    renderWithState(
      <Routes>
        <Route path="/delivery/:orderId/handover" element={<DeliveryHandoverPage />} />
        <Route path="/delivery/:orderId/success" element={<DeliverySuccessPage />} />
      </Routes>,
      {
        initialState: activeState,
        route: `/delivery/${offer.orderId}/handover`,
      }
    );

    const completeBtn = screen.getByRole('button', { name: /complete delivery/i });
    expect(completeBtn).toBeDisabled();

    // Complete demo OTP, COD confirmation, and parcel handover
    fireEvent.click(screen.getByRole('button', { name: /use demo otp/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /collected ₹485/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /handed over sealed parcel/i }));

    expect(completeBtn).toBeEnabled();

    // Complete delivery and confirm success screen displays reconciled post-completion values
    fireEvent.click(completeBtn);
    expect(screen.getByText('Delivery Completed!')).toBeInTheDocument();
    expect(screen.getByText('₹1,335')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('15 / 20')).toBeInTheDocument();
  });

  it('does not include Aadhaar, PAN, or document upload controls in Partner Profile', () => {
    renderWithState(<PartnerProfilePage />, { route: '/profile' });

    expect(screen.getByText('Sourav Mondal')).toBeInTheDocument();
    expect(screen.queryByText(/aadhaar/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\bpan card\b/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/upload document/i)).not.toBeInTheDocument();
  });

  it('completes 3-step first-time onboarding and masks phone number without Aadhaar/PAN fields', () => {
    renderWithState(
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/" element={<PartnerHomePage />} />
      </Routes>,
      { route: '/onboarding' }
    );

    expect(screen.getByText('Welcome to Zoomatu')).toBeInTheDocument();
    const nameInput = screen.getByLabelText(/full name/i);
    fireEvent.change(nameInput, { target: { value: 'Arpan Biswas' } });
    fireEvent.change(screen.getByLabelText(/phone number/i), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    expect(screen.getByText('Zone & Vehicle')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /e-bike/i }));
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    expect(screen.getByText('You’re All Set!')).toBeInTheDocument();
    expect(screen.getByText('Arpan Biswas')).toBeInTheDocument();
    expect(screen.getByText('+91 ••••• ••210')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /start delivering/i }));
    expect(screen.getByText('Hi, Arpan')).toBeInTheDocument();
  });
});
