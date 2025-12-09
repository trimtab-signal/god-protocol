'use client';

import { useCallback } from 'react';

/**
 * HAPTIC HOOK - THE NERVOUS SYSTEM
 * 
 * Provides physical recoil (vibration) and acoustic confirmation (sound)
 * for all user interactions. This bridges the digital-physical gap.
 * 
 * Mandate: Every action must have consequence. Every click must have recoil.
 */
export function useHaptics() {
  const trigger = useCallback((pattern: 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'medium') => {
    // 1. PHYSICAL RECOIL (Vibration)
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      switch (pattern) {
        case 'light': 
          navigator.vibrate(5); 
          break;
        case 'medium': 
          navigator.vibrate(10); 
          break;
        case 'heavy': 
          navigator.vibrate([20, 50, 20]); // The "Thud"
          break;
        case 'success': 
          navigator.vibrate([10, 30, 10, 30]); // Double tap
          break;
        case 'error': 
          navigator.vibrate([50, 100, 50, 100, 50]); // Shudder
          break;
      }
    }

    // 2. ACOUSTIC CONFIRMATION (Sound)
    // We use a generated beep or a loaded asset if available.
    // Ideally, this plays the 'Kailh Box Navy' click sound.
    // Gracefully degrades if file doesn't exist (no console spam)
    // Emergency Patch: Commented out until click.mp3 is added to public/sounds/
    // Uncomment when sound file is available:
    /*
    try {
      const audio = new Audio('/sounds/click.mp3');
      audio.volume = 0.5;
      audio.play().catch(() => {
        // Silent fail if audio context blocked (autoplay restrictions) or file missing
      });
      audio.addEventListener('error', () => {
        // File doesn't exist - graceful degradation
      }, { once: true });
    } catch (e) {
      // Silent fail if audio context blocked or Audio constructor fails
    }
    */
  }, []);

  return { trigger };
}

