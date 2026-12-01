import React from 'react'

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Application render error:', error);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0A] text-[#F4F2EE] flex flex-col items-center justify-center px-4 text-center space-y-4">
          <h1 className="font-display text-3xl sm:text-4xl text-[#E8A03A] uppercase tracking-wider">
            Something went wrong
          </h1>
          <p className="text-sm text-[#A09FA8] max-w-md">
            An unexpected error interrupted rendering. Reload the page to restore your session.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-[6px] bg-[#E8A03A] text-[#0A0A0A] text-sm font-semibold cursor-pointer"
          >
            Reload page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
