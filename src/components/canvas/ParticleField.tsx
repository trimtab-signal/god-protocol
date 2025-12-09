'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import { Vector3 } from 'three';
import * as THREE from 'three';

interface ParticleFieldProps {
  start: [number, number, number];
  end: [number, number, number];
  count?: number;
  speed?: number;
}

/**
 * PARTICLE FIELD - Energy Flow Along Edges
 * 
 * Creates flowing particles that move along an edge from start to end.
 * Simulates energy flow in the mesh.
 */
export function ParticleField({ 
  start, 
  end, 
  count = 20,
  speed = 0.5 
}: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const startVec = useMemo(() => new Vector3(...start), [start]);
  const endVec = useMemo(() => new Vector3(...end), [end]);
  const direction = useMemo(() => new Vector3().subVectors(endVec, startVec), [startVec, endVec]);
  const length = direction.length();
  
  // Generate particles distributed along the edge
  const positions = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Distribute along edge with slight random offset
      const t = i / count;
      const offset = new Vector3()
        .copy(direction)
        .multiplyScalar(t)
        .add(startVec);
      
      // Add small random perpendicular offset for visual interest
      const perpendicular = new Vector3()
        .crossVectors(direction, new Vector3(0, 1, 0))
        .normalize()
        .multiplyScalar((Math.random() - 0.5) * 0.1);
      
      offset.add(perpendicular);
      
      positions[i * 3] = offset.x;
      positions[i * 3 + 1] = offset.y;
      positions[i * 3 + 2] = offset.z;
    }
    return positions;
  }, [startVec, direction, count]);
  
  // Animate particles flowing along edge
  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const elapsed = state.clock.getElapsedTime();
    
    for (let i = 0; i < count; i++) {
      // Calculate position along edge (looping)
      const t = ((elapsed * speed) + (i / count)) % 1;
      const offset = new Vector3()
        .copy(direction)
        .multiplyScalar(t)
        .add(startVec);
      
      // Small perpendicular offset
      const perpendicular = new Vector3()
        .crossVectors(direction, new Vector3(0, 1, 0))
        .normalize()
        .multiplyScalar(Math.sin(elapsed * 2 + i) * 0.05);
      
      offset.add(perpendicular);
      
      positions[i * 3] = offset.x;
      positions[i * 3 + 1] = offset.y;
      positions[i * 3 + 2] = offset.z;
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#06b6d4"
        size={0.05}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}


