'use client';

import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

/**
 * ERROR BOUNDARY
 * 
 * Gracefully handles all errors in the component tree.
 * Prevents entire app from crashing.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Log to error tracking service (Sentry, etc)
    if (typeof window !== 'undefined') {
      // @ts-ignore
      window.reportError?.(error);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-md w-full p-6 bg-red-900/20 border border-red-500/30 rounded-lg">
            <div className="text-center mb-4">
              <div className="text-6xl mb-4">⚠️</div>
              <h1 className="text-2xl font-bold text-red-400 mb-2">
                Something went wrong
              </h1>
              <p className="text-gray-400 text-sm mb-4">
                {this.state.error?.message || 'An unexpected error occurred'}
              </p>
            </div>
            
            <div className="space-y-2">
              <button
                onClick={() => window.location.reload()}
                className="
                  w-full px-4 py-3
                  bg-red-600 hover:bg-red-500
                  rounded text-white font-bold
                  transition-all duration-200
                "
              >
                Reload App
              </button>
              <button
                onClick={() => this.setState({ hasError: false })}
                className="
                  w-full px-4 py-3
                  bg-gray-700 hover:bg-gray-600
                  rounded text-white
                  transition-all duration-200
                "
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

