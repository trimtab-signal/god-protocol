'use client';

/**
 * LOADING STATES - SKELETON LOADERS
 * 
 * Provides consistent loading feedback throughout the app.
 */

export function SkeletonCard() {
  return (
    <div className="
      bg-black/80 backdrop-blur-sm 
      border border-cyan-500/30 
      rounded-lg p-6
      animate-pulse
    ">
      <div className="space-y-4">
        <div className="h-6 bg-gray-800 rounded w-3/4" />
        <div className="h-4 bg-gray-800 rounded w-1/2" />
        <div className="h-20 bg-gray-800 rounded" />
      </div>
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center p-6">
      <div className="
        w-8 h-8
        border-4 border-cyan-500/30
        border-t-cyan-500
        rounded-full
        animate-spin
      " />
    </div>
  );
}

export function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
      <div 
        className="h-full bg-cyan-500 transition-all duration-300"
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      />
    </div>
  );
}

