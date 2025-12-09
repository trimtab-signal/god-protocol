'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { emergencyProtocol } from '@/lib/phenix/emergency';
import { usePhenixStore } from '@/lib/store/phenixStore';
import { useResponsive } from '@/lib/hooks/useResponsive';

/**
 * SOS EMERGENCY BUTTON
 * 
 * Smart positioning to avoid overlaps.
 * Compact on mobile, larger on desktop.
 */
export function SOSButton() {
  const responsive = useResponsive();
  const { isSOSActive, setSOSActive, connectionStatus } = usePhenixStore();
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  // Not connected - don't show
  if (connectionStatus !== 'connected') {
    return null;
  }
  
  const isMobile = responsive.isMobile;
  
  // SMART POSITIONING: Bottom right, above tutorial area (z-50 ensures above all content)
  const positionClass = isMobile 
    ? 'fixed bottom-20 right-2 z-[50]'
    : 'fixed bottom-6 right-6 z-[50]';
  
  const buttonSize = isMobile ? 'w-12 h-12' : 'w-16 h-16';
  const activeSize = isMobile ? 'w-16 h-16' : 'w-20 h-20';
  
  // Start hold
  const handlePointerDown = () => {
    if (isSOSActive) return;
    
    setIsHolding(true);
    setHoldProgress(0);
    
    const interval = setInterval(() => {
      setHoldProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          activateSOS();
          return 100;
        }
        return prev + (100 / 30);
      });
    }, 100);
    
    (window as any).__sosInterval = interval;
  };
  
  // End hold
  const handlePointerUp = () => {
    setIsHolding(false);
    setHoldProgress(0);
    
    if ((window as any).__sosInterval) {
      clearInterval((window as any).__sosInterval);
    }
  };
  
  // Activate SOS
  const activateSOS = async () => {
    console.log('🚨 SOS ACTIVATED');
    setSOSActive(true);
    
    const location = await emergencyProtocol.getLocation();
    await emergencyProtocol.sendSOS(location || undefined);
  };
  
  // Cancel SOS
  const handleCancelSOS = async () => {
    setShowConfirm(false);
    await emergencyProtocol.cancelSOS(true);
    setSOSActive(false);
  };
  
  // ACTIVE STATE
  if (isSOSActive) {
    return (
      <div className={`${positionClass} pointer-events-auto`}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="relative"
        >
          {/* Pulsing background */}
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="absolute inset-0 bg-alert/30 rounded-full blur-xl"
          />
          
          {/* Cancel button */}
          <button
            onClick={() => setShowConfirm(true)}
            className={`
              relative ${activeSize}
              bg-alert rounded-full
              border-4 border-white
              text-white font-black
              flex flex-col items-center justify-center
              shadow-glow-alert
              ${isMobile ? 'text-[8px]' : 'text-xs'}
            `}
          >
            <span className={isMobile ? 'text-lg' : 'text-2xl'}>🚨</span>
            <span>SOS</span>
          </button>
        </motion.div>
        
        {/* Confirm dialog */}
        <AnimatePresence>
          {showConfirm && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className={`
                absolute right-0
                ${isMobile ? 'bottom-20 w-40 p-2' : 'bottom-24 w-48 p-3'}
                bg-glass backdrop-blur-glass-xl border-2 border-alert/50 rounded-xl shadow-lg
              `}
            >
              <p className={`text-text-main mb-2 ${isMobile ? 'text-[10px]' : 'text-sm'}`}>
                Cancel SOS?
              </p>
              <div className="flex gap-1">
                <button
                  onClick={handleCancelSOS}
                  className={`flex-1 py-1 bg-success text-void font-bold rounded ${isMobile ? 'text-[10px]' : 'text-xs'}`}
                >
                  I'm Safe
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className={`flex-1 py-1 bg-glass-light backdrop-blur-glass-md text-text-main rounded ${isMobile ? 'text-[10px]' : 'text-xs'}`}
                >
                  Keep
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
  
  // NORMAL STATE
  return (
    <div className={`${positionClass} pointer-events-auto`}>
      <motion.button
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        whileTap={{ scale: 0.95 }}
        className={`
          relative ${buttonSize}
          bg-glass backdrop-blur-glass-xl border-2 border-alert/50
          rounded-full text-alert
          flex items-center justify-center
          hover:bg-alert/10 hover:border-alert
          transition-colors overflow-hidden
        `}
        title="Hold 3 seconds for SOS"
      >
        {/* Progress ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50" cy="50" r="45"
            fill="none" stroke="currentColor" strokeWidth="8"
            strokeDasharray={`${holdProgress * 2.83} 283`}
            className="text-alert"
          />
        </svg>
        
        <span className={`relative ${isMobile ? 'text-lg' : 'text-2xl'}`}>
          {isHolding ? '⏳' : '🆘'}
        </span>
      </motion.button>
      
      {/* Hold hint */}
      {isHolding && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`
            absolute left-1/2 -translate-x-1/2
            ${isMobile ? '-top-8 text-[10px] px-1.5 py-0.5' : '-top-10 text-xs px-2 py-1'}
            bg-alert text-void font-bold rounded whitespace-nowrap
          `}
        >
          Hold...
        </motion.div>
      )}
    </div>
  );
}




