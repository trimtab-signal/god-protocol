'use client';

import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useWorldStore } from '@/lib/store/worldStore';
import { useSceneStore } from '@/lib/store/sceneStore';

/**
 * WORLD TRANSITION - Controller-only warp
 * 
 * No overlay rendering. Drives camera push/roll to make the
 * entire scene (including the base starfield) feel like it is
 * shifting and morphing during transitions.
 */
export function WorldTransition() {
  const { camera } = useThree();
  const { navigation, completeTransition } = useWorldStore();
  const { isTransitioning, transitionDirection } = navigation;
  const enterMesh = useSceneStore((s) => s.enterMesh);

  // Progress tracking
  const timeRef = useRef(0);
  const speedRef = useRef(0);
  const duration = 2.2; // seconds
  // Gentle drift back to defaults after warp
  const baseFov = 45;
  const basePos = new THREE.Vector3(0, 0, 8);
  const baseRoll = 0;

  // Reset progress when transition starts
  useEffect(() => {
    if (isTransitioning) {
      timeRef.current = 0;
      speedRef.current = 0;
    }
  }, [isTransitioning]);

  useFrame((_, delta) => {
    if (!isTransitioning) {
      // Ease back to default stance when not warping
      camera.position.lerp(basePos, 0.08);
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, baseRoll, 0.08);
      camera.fov = THREE.MathUtils.lerp(camera.fov, baseFov, 0.08);
      camera.updateProjectionMatrix();
      return;
    }

    // Aggressive acceleration but stretched timeline
    speedRef.current = Math.min(speedRef.current + delta * 2.1, 1.35); // overshoot for snap
    timeRef.current += delta;

    const t = Math.min(timeRef.current / duration, 1);
    const ease = t * t * (3 - 2 * t); // smoothstep

    // Camera push/pull + roll to warp the whole scene
    const dirSign = transitionDirection === 'IN' ? 1 : -1;
    const push = 5 + dirSign * (1.6 * ease + 0.4 * Math.sin(t * Math.PI));
    const roll = 0.5 * ease * dirSign; // modest roll
    const shake = 0.14 * ease;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, (Math.random() - 0.5) * shake, 0.4);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, (Math.random() - 0.5) * shake, 0.4);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, push, 0.35);
    camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, roll, 0.25);
    camera.fov = THREE.MathUtils.lerp(camera.fov, 45 + ease * 18, 0.25);
    camera.updateProjectionMatrix();

    // Complete transition after duration
    if (timeRef.current >= duration) {
      completeTransition();
      enterMesh(); // ensure mesh view activates on arrival
    }
  });

  // No visual geometry; we only drive camera motion.
  return null;
}
