'use client';

import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { usePathname } from 'next/navigation';
import * as THREE from 'three';

export function CameraLock() {
  const { controls, camera } = useThree();
  const pathname = usePathname();

  const isLocked = pathname?.startsWith('/genesis') || pathname === '/';

  useEffect(() => {
    // @ts-ignore OrbitControls presence
    if (controls) {
      // @ts-ignore
      controls.enabled = !isLocked;
      // @ts-ignore
      controls.enableZoom = !isLocked;
      // @ts-ignore
      controls.enableRotate = !isLocked;
      // @ts-ignore
      controls.enablePan = !isLocked;
    }
  }, [controls, isLocked]);

  useFrame((state, delta) => {
    if (isLocked) {
      state.camera.position.lerp(new THREE.Vector3(0, 0, 5), 2 * delta);
      state.camera.lookAt(0, 0, 0);
    }
  });

  return null;
}


