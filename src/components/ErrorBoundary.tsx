import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyText = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed.error) {
          friendlyText = parsed.error;
        }
      } catch {
        // Use original message
      }

      return (
        <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#DCE4F0] rounded-xl p-8 text-center">
            <h2 className="text-2xl font-bold text-[#0F172A] mb-3">
              কিছু একটা সমস্যা হয়েছে / Something went wrong
            </h2>
            <p className="text-sm text-[#475569] mb-6 leading-relaxed break-words">
              {friendlyText}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap"
            >
              পুনরায় লোড করুন / Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
