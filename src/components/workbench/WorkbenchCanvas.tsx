'use client';

import { forwardRef, ReactNode } from 'react';

interface WorkbenchCanvasProps {
  children: ReactNode;
}

export const WorkbenchCanvas = forwardRef<HTMLDivElement, WorkbenchCanvasProps>(
  ({ children }, ref) => {
    return (
      <div
        ref={ref}
        className="
          relative
          w-full h-full
          bg-void
          border border-border-base
          rounded-lg
          overflow-hidden
        "
      >
        {/* Background grid (subtle) */}
        <div className="
          absolute inset-0
          bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.03)_1px,transparent_1px)]
          bg-[length:40px_40px]
          pointer-events-none
        " />
        
        {/* K₄ geometry watermark (center) */}
        <div className="
          absolute inset-0
          flex items-center justify-center
          opacity-5
          pointer-events-none
        ">
          <svg width="400" height="400" viewBox="0 0 200 200" className="text-cyan-500">
            {/* Tetrahedron outline */}
            <line x1="100" y1="20" x2="40" y2="150" stroke="currentColor" strokeWidth="1" />
            <line x1="100" y1="20" x2="160" y2="150" stroke="currentColor" strokeWidth="1" />
            <line x1="100" y1="20" x2="100" y2="140" stroke="currentColor" strokeWidth="1" />
            <line x1="40" y1="150" x2="160" y2="150" stroke="currentColor" strokeWidth="1" />
            <line x1="40" y1="150" x2="100" y2="140" stroke="currentColor" strokeWidth="1" />
            <line x1="160" y1="150" x2="100" y2="140" stroke="currentColor" strokeWidth="1" />
            
            {/* Vertices */}
            <circle cx="100" cy="20" r="3" fill="currentColor" />
            <circle cx="40" cy="150" r="3" fill="currentColor" />
            <circle cx="160" cy="150" r="3" fill="currentColor" />
            <circle cx="100" cy="140" r="3" fill="currentColor" />
            <circle cx="100" cy="90" r="3" fill="currentColor" />
          </svg>
        </div>
        
        {/* Content */}
        <div className="relative w-full h-full">
          {children}
        </div>
      </div>
    );
  }
);

WorkbenchCanvas.displayName = 'WorkbenchCanvas';

