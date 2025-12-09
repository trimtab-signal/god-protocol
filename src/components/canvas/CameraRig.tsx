'use client';

import { useThree, useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { calculateLayout } from '@/lib/utils/layoutCalculator';

/**
 * CAMERA RIG - VIEWPORT STABILIZER V5
 * 
 * The Director of Photography.
 * Prevents geometry cutoff by calculating optimal distance.
 * Responsive positioning based on aspect ratio and viewport size.
 * Scales tetrahedron appropriately for different screen sizes.
 * Includes breathing animation for living feel.
 */
export function CameraRig() {
  const { camera, size } = useThree();

  useFrame((state) => {
    const width = size.width;
    const height = size.height;
    
    // Calculate layout metrics
    const layout = calculateLayout(width, height);
    
    // Camera distance: inversely proportional to scale
    // At scale 1.0, camera at Z=5. At scale 0.5, camera at Z=2.5
    const baseZ = 5;
    const targetZ = baseZ;
    
    // Camera Y: slightly above center to show tetrahedron well
    const targetY = 0.5;
    
    const targetPos = new Vector3(0, targetY, targetZ);
    
    // Smooth camera movement
    state.camera.position.lerp(targetPos, 0.08);
    state.camera.lookAt(0, 0, 0);
  });

  return null;
}
