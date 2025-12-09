'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/lib/store/gameStore';
import { Fingerprint } from 'lucide-react';

/**
 * MORNING PULSE - DAILY CHECK-IN
 * 
 * Biometric slider for daily stabilization.
 * Triggered 6-10 AM local time.
 */
export function MorningPulse() {
  const { checkIn, missions } = useGameStore();
  const [isSliding, setIsSliding] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  
  const morningMission = missions.find(m => m.type === 'MORNING_PULSE' && m.status === 'AVAILABLE');
  
  if (!morningMission) {
    return null;
  }
  
  const handleSlideStart = () => {
    setIsSliding(true);
  };
  
  const handleSlideMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isSliding) return;
    
    const slider = e.currentTarget as HTMLElement;
    const rect = slider.getBoundingClientRect();
    let clientX: number;
    if ('touches' in e) {
      const touchEvent = e as React.TouchEvent;
      const firstTouch = touchEvent.touches?.[0];
      clientX = firstTouch?.clientX ?? 0;
    } else {
      const mouseEvent = e as React.MouseEvent;
      clientX = mouseEvent.clientX;
    }
    const progress = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    
    setSlideProgress(progress);
    
    if (progress >= 0.95) {
      // Complete
      checkIn();
      setIsSliding(false);
      setSlideProgress(0);
      
      // Play success sound
      playSuccessSound();
    }
  };
  
  const handleSlideEnd = () => {
    setIsSliding(false);
    if (slideProgress < 0.95) {
      setSlideProgress(0);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="
        relative
        w-80
        bg-black/90 border-2 border-cyan-500
        rounded-lg p-6
        backdrop-blur-sm
      "
    >
      <div className="text-center space-y-4">
        <div className="text-4xl mb-2">🌅</div>
        <h2 className="text-2xl font-bold text-cyan-400">
          THE MORNING PULSE
        </h2>
        <p className="text-cyan-500 text-sm">
          Slide to stabilize the system
        </p>
        
        {/* Biometric slider */}
        <div
          className="
            relative
            w-full h-16
            bg-cyan-500/20 border-2 border-cyan-500/50
            rounded-lg
            overflow-hidden
            cursor-grab active:cursor-grabbing
          "
          onMouseDown={handleSlideStart}
          onMouseMove={handleSlideMove}
          onMouseUp={handleSlideEnd}
          onMouseLeave={handleSlideEnd}
          onTouchStart={handleSlideStart}
          onTouchMove={handleSlideMove}
          onTouchEnd={handleSlideEnd}
        >
          {/* Progress fill */}
          <motion.div
            className="absolute inset-y-0 left-0 bg-cyan-500"
            initial={{ width: 0 }}
            animate={{ width: `${slideProgress * 100}%` }}
            transition={{ duration: 0.1 }}
          />
          
          {/* Slider handle */}
          <motion.div
            className="
              absolute top-1/2 -translate-y-1/2
              w-12 h-12
              bg-cyan-400
              rounded-full
              flex items-center justify-center
              shadow-lg
            "
            animate={{
              left: `${slideProgress * 100}%`,
              x: '-50%',
            }}
            transition={{ duration: 0.1 }}
          >
            <Fingerprint size={20} className="text-black" />
          </motion.div>
          
          {/* Instructions */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-cyan-400 font-bold text-sm">
              {slideProgress >= 0.95 ? 'SYSTEM STABILIZED' : 'SLIDE →'}
            </span>
          </div>
        </div>
        
        <p className="text-cyan-500/70 text-xs">
          Reward: +{morningMission.reward} Hz
        </p>
      </div>
    </motion.div>
  );
}

function playSuccessSound() {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.2);
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.3);
}

