'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Hardpoint, DockingState } from '@/lib/types/docking';
import { DOCKING_RING_STATES } from '@/lib/types/docking';

/**
 * DOCKING RING - VISUAL PORT ON TETRAHEDRON
 * 
 * Renders a glowing ring on a tetrahedron face.
 * States: idle (pulsing cyan), hover (green), docked (white)
 */
interface DockingRingProps {
  hardpoint: Hardpoint;
  state: DockingState;
  onHover?: (hovering: boolean) => void;
  onClick?: () => void;
}

export function DockingRing({ 
  hardpoint, 
  state, 
  onHover,
  onClick 
}: DockingRingProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef(0);
  
  // Get visual state configuration
  const isOccupied = hardpoint.isOccupied && state === 'hover';
  const config = isOccupied 
    ? DOCKING_RING_STATES.hoverOccupied
    : DOCKING_RING_STATES[state];
  
  // Pulse animation for idle/docking states
  useFrame(({ clock }) => {
    if (ringRef.current) {
      const t = clock.getElapsedTime();
      
      if (config.pulse) {
        pulseRef.current = 0.3 + Math.sin(t * 2) * 0.2; // Pulse between 0.3 and 0.5
      } else {
        pulseRef.current = config.intensity;
      }
      
      // Update scale
      const targetScale = config.scale;
      ringRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });
  
  return (
    <group position={hardpoint.position}>
      {/* Outer ring */}
      <mesh
        ref={ringRef}
        {...(onClick ? { onClick } : {})}
        onPointerOver={() => onHover?.(true)}
        onPointerOut={() => onHover?.(false)}
      >
        <torusGeometry args={[0.4, 0.05, 16, 32]} />
        <meshStandardMaterial
          color={config.color}
          emissive={config.color}
          emissiveIntensity={pulseRef.current}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      
      {/* Inner glow */}
      <mesh>
        <torusGeometry args={[0.35, 0.02, 16, 32]} />
        <meshStandardMaterial
          color={config.color}
          emissive={config.color}
          emissiveIntensity={pulseRef.current * 0.5}
          transparent
          opacity={0.6}
        />
      </mesh>
      
      {/* Center indicator (only when docked) */}
      {state === 'docked' && (
        <mesh>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={1.0}
          />
        </mesh>
      )}
    </group>
  );
}

