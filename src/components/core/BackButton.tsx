'use client';

import { useRouter } from 'next/navigation';

/**
 * BACK BUTTON - RETURN TO WYE
 * 
 * Navigates back to the home page (WYE view).
 * Fixed position, high contrast, accessible.
 */
export function BackButton() {
  const router = useRouter();
  
  return (
    <button
      onClick={() => router.push('/')}
      className="
        fixed top-6 left-6 z-navigation
        w-12 h-12
        bg-black/80 backdrop-blur-sm
        border border-cyan-500/30
        rounded-full
        flex items-center justify-center
        text-cyan-400
        hover:border-cyan-500
        hover:bg-cyan-500/10
        transition-all
        group
        focus:outline-none focus:ring-2 focus:ring-cyan-500
      "
      aria-label="Back to tetrahedron"
    >
      <svg 
        className="w-6 h-6 transform group-hover:-translate-x-0.5 transition-transform" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor"
        aria-hidden="true"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2} 
          d="M15 19l-7-7 7-7" 
        />
      </svg>
    </button>
  );
}

