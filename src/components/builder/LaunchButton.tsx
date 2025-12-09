'use client';

import { Rocket } from 'lucide-react';

/**
 * LAUNCH BUTTON - DOCKING TRIGGER
 * 
 * Big, child-friendly button to launch the module.
 * Minimum 64px touch target.
 */
interface LaunchButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function LaunchButton({ onClick, disabled }: LaunchButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full
        min-h-[56px]
        px-6 py-3
        bg-cyan-600 text-white
        rounded-lg
        font-bold text-lg
        flex items-center justify-center gap-2
        transition-all
        hover:bg-cyan-500
        active:scale-98
        disabled:opacity-50
        disabled:cursor-not-allowed
        focus:outline-none focus:ring-2 focus:ring-cyan-400/50
      `}
    >
      <Rocket size={20} />
      <span>LAUNCH SYSTEM</span>
    </button>
  );
}

