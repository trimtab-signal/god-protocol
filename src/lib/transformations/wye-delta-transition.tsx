'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { canTransitionWyeToDelta } from '@/lib/types/core';
import { useTetrahedronStore } from '@/lib/store/tetrahedronStore';
import { TIMING } from '@/lib/math/constants';

/**
 * WYE-DELTA TRANSITION COMPONENT
 * 
 * Handles the 3-phase transition animation:
 * 1. Open star (200ms) - fade 4th vertex
 * 2. Close delta (300ms) - form triangle
 * 3. Transfer power (100ms) - show module
 */
interface WyeDeltaTransitionProps {
  selectedVertexIndex: 0 | 1 | 2 | 3;
  targetRoute: string;
  onComplete: () => void;
  onCancel: () => void;
}

export function WyeDeltaTransition({
  selectedVertexIndex,
  targetRoute,
  onComplete,
  onCancel,
}: WyeDeltaTransitionProps) {
  const [phase, setPhase] = useState<'opening' | 'closing' | 'transferring' | 'complete'>('opening');
  const router = useRouter();
  const { currentPod } = useTetrahedronStore();
  
  // Check if transition is valid
  const isValid = currentPod 
    ? canTransitionWyeToDelta(currentPod, selectedVertexIndex)
    : true; // Allow if no pod data yet
  
  useEffect(() => {
    if (!isValid) {
      // Show warning and cancel
      alert('System not balanced. Cannot transition to DELTA.');
      onCancel();
      return;
    }
    
    // Phase 1: Open star (200ms)
    const timer1 = setTimeout(() => {
      setPhase('closing');
    }, TIMING.WYE_DELTA_TRANSITION * (200 / 600));
    
    // Phase 2: Close delta (300ms)
    const timer2 = setTimeout(() => {
      setPhase('transferring');
    }, TIMING.WYE_DELTA_TRANSITION * (500 / 600));
    
    // Phase 3: Transfer power (100ms)
    const timer3 = setTimeout(() => {
      setPhase('complete');
      router.push(targetRoute);
      onComplete();
    }, TIMING.WYE_DELTA_TRANSITION);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isValid, selectedVertexIndex, targetRoute, router, onComplete, onCancel]);
  
  if (!isValid) {
    return null;
  }
  
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-backdrop bg-black pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase !== 'complete' ? 0.5 : 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.1 }}
      >
        {/* Transition overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            className="text-cyan-400 text-2xl font-bold"
            animate={{
              opacity: phase === 'opening' ? 1 : phase === 'closing' ? 0.5 : 0,
            }}
          >
            {phase === 'opening' && 'Opening Star...'}
            {phase === 'closing' && 'Closing Delta...'}
            {phase === 'transferring' && 'Transferring Power...'}
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

