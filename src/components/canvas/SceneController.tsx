'use client';

import { useThree, useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { usePathname } from 'next/navigation';
import { useSceneStore } from '@/lib/store/sceneStore';
import { VERTEX_POSITIONS } from '@/lib/math/constants';

export function SceneController() {
  const { camera } = useThree();
  const { isInside, zoomLevel, controlMode, currentLevel } = useSceneStore();
  const pathname = usePathname();

  // POSITIONS - Camera distances for each view
  // Camera targets per level (pulled back, but not extreme on lobby)
  const ORBIT_POS = new Vector3(0, 0, 70);
  const HOME_LEVEL1 = new Vector3(0, 0, 45);  // Lobby
  const HOME_LEVEL2 = new Vector3(0, 0, 75);  // Cluster
  const HOME_LEVEL3 = new Vector3(0, 0, 110); // Super cluster

  const getHomePos = () => {
    if (currentLevel >= 3) return HOME_LEVEL3;
    if (currentLevel === 2) return HOME_LEVEL2;
    return HOME_LEVEL1;
  };

  // TARGET MAPPING
  const getTarget = () => {
    // 1. If we are OUTSIDE (Attunement phase), stay in Orbit
    if (!isInside) return ORBIT_POS;
    
    // 2. If we are HOME (Root), float at the Bridge based on current level
    if (pathname === '/') return getHomePos();

    // 3. If we are navigating to a specific node page, zoom to that vertex
    let nodeIndex = -1;
    if (pathname.includes('dashboard')) nodeIndex = 0;
    if (pathname.includes('workbench')) nodeIndex = 1;
    if (pathname.includes('docs')) nodeIndex = 2;
    if (pathname.includes('governance')) nodeIndex = 3;

    if (nodeIndex !== -1) {
      // Get vertex position and offset slightly in front, scaled by current level
      const vPos = new Vector3(...VERTEX_POSITIONS[nodeIndex]);
      const baseOffset = currentLevel >= 3 ? 24 : currentLevel === 2 ? 20 : 16;
      return vPos.clone().multiplyScalar(1.2).add(new Vector3(0, 0, baseOffset));
    }

    return getHomePos();
  };

  useFrame(() => {
    if (controlMode === 'SCENE') return;

    const target = getTarget();
    const zoomedTarget = target.clone().multiplyScalar(zoomLevel);

    // Distance-aware smoothing: farther targets lerp slightly faster to feel fluid
    const distance = camera.position.distanceTo(zoomedTarget);
    const baseFactor = 0.04;
    const extra = distance > 20 ? 0.02 : distance > 10 ? 0.01 : 0;
    const factor = baseFactor + extra;

    camera.position.lerp(zoomedTarget, factor);
    
    // Always look at the center of the universe (0,0,0)
    // This keeps the mesh centered as we fly around it
    camera.lookAt(0, 0, 0);
  });

  return null;
}


