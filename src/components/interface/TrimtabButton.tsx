'use client';

import { useRouter } from 'next/navigation';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { motion } from 'framer-motion';

/**
 * THE TRIMTAB - Universal Navigation
 * 
 * Lightning bolt icon - symbolizes ENERGY FLOW.
 * "A trim tab is a tiny rudder that can turn the largest ship." - Fuller
 * 
 * SEMANTIC DESIGN:
 * - bg-surface → Card background (from tokens)
 * - border-border-base → Subtle border (from tokens)
 * - text-primary → Brand accent (from tokens)
 * 
 * UNIFORM: 40x40 rounded square, matches all corner buttons.
 */
const LightningBoltIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" {...props}>
    <path
      d="M13 3L13 10L19 10L11 21L11 14L5 14L13 3Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface TrimtabButtonProps {
  target?: 'back' | '/' | '/dashboard' | string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function TrimtabButton({ 
  target = 'back', 
  className = '',
  size = 'md'
}: TrimtabButtonProps) {
  const router = useRouter();
  const { trigger } = useHaptics();

  const handleClick = () => {
    trigger('light');
    if (target === 'back') {
      router.back();
    } else {
      router.push(target);
    }
  };

  // Uniform 40x40 corner button
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };
  
  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <motion.button
      onClick={handleClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`
        ${sizeClasses[size]}
        rounded-lg
        bg-glass backdrop-blur-glass-xl border-2 border-primary/50
        hover:bg-glass-heavy hover:border-primary/70
        text-primary
        transition-all duration-normal
        flex items-center justify-center
        ${className}
      `}
      aria-label="Navigate"
      title="Navigate"
    >
      <LightningBoltIcon className={iconSizes[size]} />
    </motion.button>
  );
}




