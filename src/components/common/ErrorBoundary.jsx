import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('NagarSetu UI ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans">
          <div className="max-w-lg w-full bg-slate-900 border border-rose-500/40 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="inline-block px-2.5 py-1 rounded bg-rose-500/10 text-rose-400 text-xs font-mono font-bold border border-rose-500/30">
              NAGARSETU AI RUNTIME RECOVERY
            </div>
            <h1 className="text-xl font-bold text-slate-100">Something went wrong rendering this view</h1>
            <p className="text-xs font-mono text-rose-300 bg-slate-950 p-3 rounded-lg border border-slate-800 overflow-auto">
              {this.state.error?.message || 'Unexpected rendering error'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
