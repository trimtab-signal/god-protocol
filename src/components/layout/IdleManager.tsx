'use client';

import { useEffect, useRef } from 'react';
import { useSceneStore } from '@/lib/store/sceneStore';

const IDLE_TIMEOUT_MS = 45000; // 45 seconds

export function IdleManager() {
  const { isIdle, setIdle } = useSceneStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIdle(false);
    timerRef.current = setTimeout(() => {
      setIdle(true);
    }, IDLE_TIMEOUT_MS);
  };

  useEffect(() => {
    resetTimer();
    const handleActivity = () => resetTimer();
    window.addEventListener('pointerdown', handleActivity, { passive: true });
    window.addEventListener('pointermove', handleActivity, { passive: true });
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('touchstart', handleActivity, { passive: true });
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      window.removeEventListener('pointerdown', handleActivity);
      window.removeEventListener('pointermove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When idle, a single pointerdown snaps back immediately
  useEffect(() => {
    if (!isIdle) return;
    const snapBack = () => resetTimer();
    window.addEventListener('pointerdown', snapBack, { once: true });
    return () => window.removeEventListener('pointerdown', snapBack);
  }, [isIdle]);

  return null;
}


