'use client';

import React from 'react';

interface ErrorState {
  hasError: boolean;
}

/**
 * CANVAS ERROR BOUNDARY - THE SAFETY NET
 * 
 * Catches WebGL context loss and other Canvas failures before they kill the entire app.
 * Prevents full page reloads by containing the graphics pipeline crash.
 */
export class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    console.error('WEBGL CRITICAL FAILURE DETECTED:', error);
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    // Optionally log the error to an error reporting service
    console.error('Canvas context crash caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-error pointer-events-none">
          <p className="text-red-400 font-bold text-center p-8 border border-red-700 rounded-lg bg-black/90">
            🔴 WEBGL CONTEXT LOST. <br /> (G.O.D. Geometry is offline. Check GPU memory.)
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

