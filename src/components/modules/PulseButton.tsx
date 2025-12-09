'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSignalStore } from '@/lib/store/signalStore';
import { useHaptics } from '@/lib/hooks/useHaptics';

export function PulseButton() {
  const { sendPulse, incomingPulse } = useSignalStore();
  const { trigger } = useHaptics();
  const [isPressing, setIsPressing] = useState(false);
  const [pressStartTime, setPressStartTime] = useState<number | null>(null);
  const [rippleKey, setRippleKey] = useState(0);

  // Continuous pulse while holding (every 100ms)
  useEffect(() => {
    if (!isPressing || !pressStartTime) return;

    const interval = setInterval(() => {
      // Intensity increases with hold duration (up to 1.0 after 1 second)
      const holdDuration = Date.now() - pressStartTime;
      const intensity = Math.min(1.0, 0.3 + (holdDuration / 1000) * 0.7);
      sendPulse(intensity);
      setRippleKey((k) => k + 1);
      trigger('light');
    }, 100);

    return () => clearInterval(interval);
  }, [isPressing, pressStartTime, sendPulse, trigger]);

  const handlePointerDown = () => {
    setIsPressing(true);
    setPressStartTime(Date.now());
    sendPulse(1.0);
    setRippleKey((k) => k + 1);
    trigger('medium');
  };

  const handlePointerUp = () => {
    setIsPressing(false);
    setPressStartTime(null);
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full p-6">
      {/* INCOMING PULSE VISUALIZER (Receiving) */}
      <AnimatePresence>
        {incomingPulse > 0 && (
          <motion.div
            key="incoming"
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 2.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute w-32 h-32 rounded-full border-4 border-cyan-400 pointer-events-none"
            style={{ boxShadow: `0 0 40px rgba(6, 182, 212, ${incomingPulse * 0.8})` }}
          />
        )}
      </AnimatePresence>

      {/* OUTGOING RIPPLES (While pressing) */}
      <AnimatePresence>
        {isPressing && (
          <motion.div
            key={`outgoing-${rippleKey}`}
            initial={{ scale: 1, opacity: 0.6 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="absolute w-24 h-24 rounded-full border-2 border-cyan-300 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* THE BUTTON (Sending) */}
      <button
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className={`
          relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-100
          focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:ring-offset-2 focus:ring-offset-black
          ${isPressing
            ? 'bg-cyan-400 shadow-[0_0_50px_rgba(6,182,212,0.8)] scale-95'
            : 'bg-cyan-900/30 border-2 border-cyan-500/50 hover:bg-cyan-800/50 hover:border-cyan-400 hover:scale-105'}
        `}
        aria-label="Hold to send haptic pulse to mesh peers"
      >
        {/* Core indicator */}
        <div
          className={`
          w-4 h-4 rounded-full transition-colors duration-100
          ${isPressing ? 'bg-black' : 'bg-cyan-500 animate-pulse'}
        `}
        />

        {/* Static ripples (visual flair) */}
        <div className="absolute inset-0 rounded-full border border-cyan-500/20 scale-125 pointer-events-none" />
        <div className="absolute inset-0 rounded-full border border-cyan-500/10 scale-150 pointer-events-none" />
      </button>

      {/* Label */}
      <span className="absolute -bottom-6 text-[9px] text-cyan-600 font-mono tracking-widest uppercase mt-2">
        {isPressing ? 'TRANSMITTING...' : 'HOLD TO TRANSMIT'}
      </span>
    </div>
  );
}
