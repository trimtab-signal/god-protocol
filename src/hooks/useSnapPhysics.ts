/**
 * SNAP PHYSICS HOOK - MAGNETIC ATTRACTION
 * 
 * Handles "Near Field" detection and smooth snapping.
 * When a module is dragged near a hardpoint, it magnetically attracts.
 */

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Vector3 } from 'three';
import { SNAP_THRESHOLD } from '@/lib/types/docking';
import { useDockingStore } from '@/lib/store/dockingStore';

/**
 * Hook for magnetic snap physics
 * Returns the current snap target and whether snapping is active
 */
export function useSnapPhysics(
  modulePosition: Vector3,
  isDragging: boolean
): {
  snapTarget: Vector3 | null;
  isSnapping: boolean;
  snapHardpointId: string | null;
} {
  const { hardpoints } = useDockingStore();
  const [snapTarget, setSnapTarget] = useState<Vector3 | null>(null);
  const [snapHardpointId, setSnapHardpointId] = useState<string | null>(null);
  const snapTargetRef = useRef<Vector3 | null>(null);
  
  useFrame(() => {
    if (!isDragging) {
      setSnapTarget(null);
      setSnapHardpointId(null);
      snapTargetRef.current = null;
      return;
    }
    
    // Check distance to each hardpoint
    let closestDistance = Infinity;
    let closestHardpoint: { id: string; position: Vector3 } | null = null;
    
    for (const [id, hardpoint] of Object.entries(hardpoints)) {
      const distance = modulePosition.distanceTo(hardpoint.position);
      
      if (distance < closestDistance && !hardpoint.isOccupied) {
        closestDistance = distance;
        closestHardpoint = { id, position: hardpoint.position };
      }
    }
    
    // If within snap threshold, activate magnetic attraction
    if (closestHardpoint && closestDistance < SNAP_THRESHOLD) {
      if (!snapTargetRef.current || snapTargetRef.current !== closestHardpoint.position) {
        snapTargetRef.current = closestHardpoint.position.clone();
        setSnapTarget(closestHardpoint.position.clone());
        setSnapHardpointId(closestHardpoint.id);
      }
    } else {
      setSnapTarget(null);
      setSnapHardpointId(null);
      snapTargetRef.current = null;
    }
  });
  
  return {
    snapTarget,
    isSnapping: snapTarget !== null,
    snapHardpointId,
  };
}

/**
 * Lerp position toward snap target
 * Smoothly moves the module toward the hardpoint
 */
export function lerpToSnapTarget(
  currentPosition: Vector3,
  snapTarget: Vector3,
  lerpFactor: number = 0.15
): Vector3 {
  return currentPosition.lerp(snapTarget, lerpFactor);
}

