import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected portal error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Portal ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border-2 border-[#143628] rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 text-[#C85A32]">
              <AlertTriangle className="w-7 h-7 shrink-0" />
              <h2 className="font-serif-editorial text-xl font-bold text-[#143628]">
                EMRS Shahpur Portal Recovery
              </h2>
            </div>
            <p className="text-sm text-[#4A5550]">
              An unexpected error occurred while syncing portal data. You can reload the page safely without losing cloud-saved records.
            </p>
            <div className="p-3 rounded-lg bg-[#F3EDE2] text-xs font-mono text-[#1A211E] break-all max-h-36 overflow-y-auto">
              {this.state.errorMessage}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-xl bg-[#143628] hover:bg-[#C85A32] text-white text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Portal</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
