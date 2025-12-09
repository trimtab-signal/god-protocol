'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { ReactNode } from 'react';

interface HapticLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary';
}

/**
 * HAPTIC LINK - THE CONSTITUTIONAL BUTTON ATOM
 * 
 * Uses Next.js 14 App Router Link component properly.
 * In Next.js 14, Link renders an <a> tag directly.
 * 
 * Constitutional Requirements:
 * 1. Semantics: Uses Next.js Link (renders proper <a> tag)
 * 2. Physicality: Haptic feedback on pointerDown (lower latency than click)
 * 3. Acoustics: Mechanical click sound confirmation
 * 4. Geometry: Contained, bounded unit with proper focus states
 */
export function HapticLink({ href, children, className = '', variant = 'primary' }: HapticLinkProps) {
  const { trigger } = useHaptics();

  const baseStyles = "relative overflow-hidden transition-all select-none cursor-pointer flex items-center justify-center";
  
  const variantStyles = variant === 'primary' 
    ? "bg-cyan-600 text-white font-bold shadow-[0_0_20px_rgba(8,145,178,0.4)] border border-cyan-400/30 hover:shadow-[0_0_30px_rgba(34,211,238,0.6)] hover:border-cyan-400/60"
    : "bg-gray-800 border border-gray-600 text-gray-300 hover:border-cyan-500 hover:text-cyan-400 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]";

  return (
    <Link 
      href={href}
      className={`${baseStyles} ${variantStyles} ${className}`}
      onPointerDown={() => trigger('medium')}
    >
      <motion.span
        className="flex items-center justify-center w-full h-full"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {children}
      </motion.span>
    </Link>
  );
}
