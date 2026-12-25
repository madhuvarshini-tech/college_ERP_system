import React from 'react';
import Button from './Button';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            backgroundColor: 'var(--bg-canvas)',
          }}
        >
          <div className="card" style={{ maxWidth: 460, width: '100%' }}>
            <div className="card-body" style={{ textAlign: 'center', padding: 32 }}>
              <h1 style={{ fontSize: 18, marginBottom: 8 }}>Something went wrong</h1>
              <p className="text-muted" style={{ marginBottom: 20 }}>
                {this.state.error?.message || 'An unexpected rendering error occurred.'}
              </p>
              <Button variant="primary" onClick={() => window.location.reload()}>
                Reload Application
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
