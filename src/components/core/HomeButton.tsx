'use client';

import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * THE LIGHTNING BOLT - THE TRIMTAB (Home/Back Button)
 * 
 * Symbolizes Energy Flow across the Delta connection.
 * The Trimtab principle: small energy, massive directional change.
 * 
 * Single click: Navigate back (browser history)
 * Double click: Navigate to home (/)
 */

const LightningBoltIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M13 3L13 10L19 10L11 21L11 14L5 14L13 3Z" />
  </svg>
);

interface HomeButtonProps {
  className?: string;
}

export function HomeButton({ className = '' }: HomeButtonProps) {
  const router = useRouter();
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const clickCountRef = useRef(0);

  const handleClick = () => {
    clickCountRef.current += 1;

    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
    }

    if (clickCountRef.current === 2) {
      // Double click - go home
      clickCountRef.current = 0;
      router.push('/');
    } else {
      clickTimeoutRef.current = setTimeout(() => {
        if (clickCountRef.current === 1) {
          // Single click - go back
          router.back();
        }
        clickCountRef.current = 0;
      }, 300);
    }
  };

  return (
    <motion.button
      onClick={handleClick}
      whileHover={{ scale: 1.1, rotate: 5 }}
      whileTap={{ scale: 0.9 }}
      className={`
        fixed top-4 left-4 z-navigation
        w-11 h-11
        bg-gray-900/90 border border-cyan-500/50
        rounded-full
        flex items-center justify-center
        text-cyan-400
        hover:bg-cyan-900/50 hover:border-cyan-400
        hover:shadow-lg hover:shadow-cyan-500/30
        transition-all
        pointer-events-auto
        select-none
        cursor-pointer
        backdrop-blur-sm
        ${className}
      `}
      title="⚡ Click: Back | Double-click: Home"
      aria-label="Navigation - Click for back, double-click for home"
    >
      <LightningBoltIcon />
    </motion.button>
  );
}

