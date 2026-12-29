import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Keep error handling safe without logging sensitive state
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="page-main" style={{ justifyContent: 'center', minHeight: '100dvh' }}>
          <div className="empty-state">
            <div className="empty-state__icon" style={{ background: 'var(--color-error-soft)', color: 'var(--color-error)' }}>
              <AlertTriangle size={24} aria-hidden="true" />
            </div>
            <h1 style={{ fontSize: 18, fontWeight: 600 }}>Something went wrong</h1>
            <p className="text-secondary" style={{ fontSize: 14 }}>
              We hit an unexpected issue while displaying this screen. Reloading resets safely to your demo session.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => window.location.assign('/')}
            >
              Return to Home
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
