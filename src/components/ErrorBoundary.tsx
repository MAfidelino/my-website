import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        readable = `${parsed.error}${parsed.path ? ` (${parsed.operationType || 'request'} on ${parsed.path})` : ''}`;
      }
    } catch {
      // plain string error
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error): void {
    console.error('Studio ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050506] text-[#F3F1ED] flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-[#26262C] bg-[#111114] p-8 space-y-5">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase italic tracking-[0.02em] tracking-tight">
              Something went wrong
            </h1>
            <p className="text-sm text-[#A6A39D] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#C81E1E] text-[#F3F1ED] text-sm font-semibold hover:bg-[#DC2626] transition-colors whitespace-nowrap shrink-0"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
