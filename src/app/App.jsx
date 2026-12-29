import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStateProvider, useAppState } from './providers/AppStateContext.jsx';
import ErrorBoundary from '../components/feedback/ErrorBoundary.jsx';
import ToastContainer from '../components/feedback/ToastContainer.jsx';

import PartnerHomePage from '../features/home/PartnerHomePage.jsx';
import DemoGatePage from '../features/home/DemoGatePage.jsx';
import OnboardingPage from '../features/onboarding/OnboardingPage.jsx';
import MyOrdersPage from '../features/orders/MyOrdersPage.jsx';
import EarningsOverviewPage from '../features/earnings/EarningsOverviewPage.jsx';
import PayoutsLedgerPage from '../features/earnings/PayoutsLedgerPage.jsx';
import IncentivesOffersPage from '../features/incentives/IncentivesOffersPage.jsx';
import IncentiveDetailsPage from '../features/incentives/IncentiveDetailsPage.jsx';
import PerformancePage from '../features/performance/PerformancePage.jsx';
import NotificationsPage from '../features/notifications/NotificationsPage.jsx';
import HelpSafetyPage from '../features/support/HelpSafetyPage.jsx';
import PartnerProfilePage from '../features/profile/PartnerProfilePage.jsx';

// Lazy-load delivery/map routes so Leaflet isn't loaded unnecessarily before delivery
const NewDeliveryOfferPage = lazy(() => import('../features/delivery/NewDeliveryOfferPage.jsx'));
const RestaurantNavigationPage = lazy(() => import('../features/delivery/RestaurantNavigationPage.jsx'));
const RestaurantPickupPage = lazy(() => import('../features/delivery/RestaurantPickupPage.jsx'));
const CustomerNavigationPage = lazy(() => import('../features/delivery/CustomerNavigationPage.jsx'));
const DeliveryHandoverPage = lazy(() => import('../features/delivery/DeliveryHandoverPage.jsx'));
const DeliverySuccessPage = lazy(() => import('../features/delivery/DeliverySuccessPage.jsx'));

function RouteLoader() {
  return (
    <main className="page-main" style={{ justifyContent: 'center', alignItems: 'center', minHeight: '60dvh' }}>
      <p className="text-secondary" style={{ fontSize: 14 }}>Loading screen…</p>
    </main>
  );
}

function AppRoutes() {
  const { state } = useAppState();

  if (!state.isAuthenticatedDemo) {
    return (
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="*" element={<DemoGatePage />} />
      </Routes>
    );
  }

  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path="/" element={<PartnerHomePage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/orders" element={<MyOrdersPage />} />
        <Route path="/orders/offer/:offerId" element={<NewDeliveryOfferPage />} />
        <Route path="/delivery/:orderId/pickup/navigation" element={<RestaurantNavigationPage />} />
        <Route path="/delivery/:orderId/pickup" element={<RestaurantPickupPage />} />
        <Route path="/delivery/:orderId/dropoff/navigation" element={<CustomerNavigationPage />} />
        <Route path="/delivery/:orderId/handover" element={<DeliveryHandoverPage />} />
        <Route path="/delivery/:orderId/success" element={<DeliverySuccessPage />} />
        <Route path="/earnings" element={<EarningsOverviewPage />} />
        <Route path="/earnings/payouts" element={<PayoutsLedgerPage />} />
        <Route path="/offers" element={<IncentivesOffersPage />} />
        <Route path="/offers/:offerId" element={<IncentiveDetailsPage />} />
        <Route path="/performance" element={<PerformancePage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/help" element={<HelpSafetyPage />} />
        <Route path="/profile" element={<PartnerProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppStateProvider>
        <BrowserRouter>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <div className="app-shell" id="main-content">
            <AppRoutes />
            <ToastContainer />
          </div>
        </BrowserRouter>
      </AppStateProvider>
    </ErrorBoundary>
  );
}
