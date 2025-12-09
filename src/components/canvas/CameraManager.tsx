'use client';

import { OrbitControls } from '@react-three/drei';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

/**
 * CameraManager
 * Wraps OrbitControls and disables interaction on homepage and Genesis routes.
 */
export function CameraManager() {
  const pathname = usePathname();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  // Lock camera on homepage and Genesis flows to avoid UI click conflicts.
  const isLocked = pathname === '/' || pathname?.startsWith('/genesis');

  useEffect(() => {
    if (!controlsRef.current) return;
    if (isLocked) {
      controlsRef.current.reset();
    }
  }, [isLocked]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isLocked}
      enableZoom={!isLocked}
      enableRotate={!isLocked}
      enablePan={!isLocked}
      dampingFactor={0.05}
      rotateSpeed={0.5}
    />
  );
}


