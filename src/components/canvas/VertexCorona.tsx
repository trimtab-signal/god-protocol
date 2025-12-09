'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface VertexCoronaProps {
  position: [number, number, number];
  count?: number;
  radius?: number;
  color?: string;
}

/**
 * VERTEX CORONA - Particle Field Around Vertex
 * 
 * Creates a spherical particle field around a vertex.
 * Particles orbit slowly, creating a living energy field.
 */
export function VertexCorona({ 
  position, 
  count = 100,
  radius = 0.6,
  color = '#06b6d4'
}: VertexCoronaProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const posVec = useMemo(() => new THREE.Vector3(...position), [position]);
  
  // Generate particles in a sphere around the vertex
  const positions = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Spherical distribution
      const r = radius * Math.cbrt(Math.random());
      const theta = Math.random() * 2 * Math.PI;
      const phi = Math.acos(2 * Math.random() - 1);
      
      const x = posVec.x + r * Math.sin(phi) * Math.cos(theta);
      const y = posVec.y + r * Math.sin(phi) * Math.sin(theta);
      const z = posVec.z + r * Math.cos(phi);
      
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }
    return positions;
  }, [posVec, radius, count]);
  
  // Slow orbital rotation
  useFrame((state, delta) => {
    if (pointsRef.current) {
      // Rotate around the vertex position
      pointsRef.current.rotation.y += delta * 0.1;
      pointsRef.current.rotation.x += delta * 0.05;
    }
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={color}
        size={0.02}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}




