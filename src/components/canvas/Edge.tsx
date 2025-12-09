'use client';

import { useMemo, useRef } from 'react';
import { Vector3, Quaternion, CatmullRomCurve3, TubeGeometry, BufferGeometry } from 'three';
import { useFrame } from '@react-three/fiber';
import { useNetworkStore } from '@/lib/store/networkStore';
import * as THREE from 'three';

interface EdgeProps {
  start: [number, number, number];
  end: [number, number, number];
  id: string;
  isHighlighted: boolean;
  strength: 'STRONG' | 'MEDIUM' | 'WEAK' | 'BROKEN';
  color?: string;
  isTetrahedronComplete?: boolean;
  isClusterComplete?: boolean;
}

/**
 * EDGE - LIVING TRANSMISSION LINE
 * 
 * ALWAYS VISIBLE with same color - brightness varies:
 * - WEAK (0 connections): Dull but visible
 * - MEDIUM (1 connection): Brighter
 * - STRONG (2 connections): Brightest + glow
 * - Wavy animation, slow pulse
 * - Extra glow when tetrahedron/cluster complete
 */
export function Edge({ 
  start, 
  end, 
  id, 
  isHighlighted, 
  strength, 
  color = '#06b6d4', // Default cyan - ALWAYS this color
  isTetrahedronComplete = false,
  isClusterComplete = false 
}: EdgeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const { connections } = useNetworkStore();
  
  const WIREFRAME_RADIUS = 0.66;

  // Create wavy curve geometry
  const { geometry } = useMemo(() => {
    const startVec = new Vector3(...start);
    const endVec = new Vector3(...end);
    
    const direction = new Vector3().subVectors(endVec, startVec);
    const normalizedDir = direction.clone().normalize();
    const offset = WIREFRAME_RADIUS - 0.05;
    
    const newStart = startVec.clone().add(normalizedDir.clone().multiplyScalar(offset));
    const newEnd = endVec.clone().sub(normalizedDir.clone().multiplyScalar(offset));
    
    // Create wave points along the path
    const numPoints = 20;
    const points: Vector3[] = [];
    
    for (let i = 0; i <= numPoints; i++) {
      const t = i / numPoints;
      const point = new Vector3().lerpVectors(newStart, newEnd, t);
      points.push(point);
    }
    
    // Create a smooth curve through the points
    const curve = new CatmullRomCurve3(points, false, 'catmullrom', 0.5);
    const tubeGeo = new TubeGeometry(curve, 32, 0.04, 8, false);
    
    return { geometry: tubeGeo };
  }, [start, end]);

  // BRIGHTNESS LEVELS - Same color, different intensity
  // WEAK = dull (0.12 opacity, 0.15 emissive)
  // MEDIUM = brighter (0.25 opacity, 0.35 emissive)
  // STRONG = brightest (0.45 opacity, 0.6 emissive)
  const edgeConfig = {
    STRONG: { baseOpacity: 0.45, glowIntensity: 0.6 },
    MEDIUM: { baseOpacity: 0.25, glowIntensity: 0.35 },
    WEAK:   { baseOpacity: 0.12, glowIntensity: 0.15 },
    BROKEN: { baseOpacity: 0.08, glowIntensity: 0.1 },
  };
  
  const config = edgeConfig[strength];
  
  // Animation state
  const waveOffset = useRef(0);
  const pulsePhase = useRef(0);
  const completionGlow = useRef(0);
  
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    
    // Update wave offset (creates flowing effect)
    waveOffset.current = t * 0.5;
    
    // Slow pulse/flash (2 second cycle)
    pulsePhase.current = (Math.sin(t * Math.PI) + 1) / 2; // 0 to 1
    
    // Completion glow animations
    if (isClusterComplete) {
      completionGlow.current = 0.4 + Math.sin(t * 4) * 0.2;
    } else if (isTetrahedronComplete) {
      completionGlow.current = 0.25 + Math.sin(t * 3) * 0.15;
    } else {
      completionGlow.current = Math.max(0, completionGlow.current - delta * 2);
    }
    
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      
      // Base opacity with slow pulse - ALWAYS VISIBLE
      const highlightBoost = isHighlighted ? 0.15 : 0;
      const completionBoost = completionGlow.current;
      
      // Slow flash effect (subtle)
      const flashOpacity = config.baseOpacity + pulsePhase.current * 0.08;
      
      mat.opacity = flashOpacity + highlightBoost + completionBoost;
      mat.emissiveIntensity = config.glowIntensity + pulsePhase.current * 0.15 + completionBoost * 0.4;
      
      // Animate vertex positions for wave effect
      const geo = meshRef.current.geometry as BufferGeometry;
      const posAttr = geo.attributes.position;
      
      if (posAttr) {
        const positions = posAttr.array as Float32Array;
        const originalPositions = geo.userData.originalPositions;
        
        // Store original positions on first frame
        if (!originalPositions) {
          geo.userData.originalPositions = new Float32Array(positions);
        } else {
          // Apply wave displacement
          for (let i = 0; i < positions.length; i += 3) {
            const x = originalPositions[i];
            const y = originalPositions[i + 1];
            const z = originalPositions[i + 2];
            
            // Wave parameters
            const waveFreq = 3;
            const waveAmp = 0.012 + (isTetrahedronComplete ? 0.008 : 0) + (isClusterComplete ? 0.015 : 0);
            const phase = waveOffset.current + y * waveFreq;
            
            // Apply perpendicular wave displacement
            const waveX = Math.sin(phase) * waveAmp;
            const waveZ = Math.cos(phase * 1.3) * waveAmp;
            
            positions[i] = x + waveX;
            positions[i + 2] = z + waveZ;
          }
          posAttr.needsUpdate = true;
        }
      }
    }
    
    // Glow mesh animation
    if (glowRef.current) {
      const glowMat = glowRef.current.material as THREE.MeshBasicMaterial;
      const glowOpacity = 0.06 + pulsePhase.current * 0.04 + completionGlow.current * 0.12;
      glowMat.opacity = glowOpacity;
    }
  });

  // Calculate center position for glow cylinder
  const centerPosition = useMemo(() => {
    const startVec = new Vector3(...start);
    const endVec = new Vector3(...end);
    return new Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
  }, [start, end]);

  const { quaternion, length } = useMemo(() => {
    const startVec = new Vector3(...start);
    const endVec = new Vector3(...end);
    const direction = new Vector3().subVectors(endVec, startVec);
    const normalizedDir = direction.clone().normalize();
    const defaultUp = new Vector3(0, 1, 0);
    const quat = new Quaternion();
    quat.setFromUnitVectors(defaultUp, normalizedDir);
    return { quaternion: quat, length: direction.length() };
  }, [start, end]);

  // ALWAYS use the passed color - no color changes based on state
  const displayColor = color;

  return (
    <group>
      {/* MAIN TRANSMISSION LINE - Wavy tube */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial 
          color={displayColor} 
          transparent 
          opacity={config.baseOpacity}
          depthWrite={false}
          emissive={displayColor}
          emissiveIntensity={config.glowIntensity}
        />
      </mesh>
      
      {/* OUTER GLOW - Larger, more transparent cylinder */}
      <mesh 
        ref={glowRef}
        position={centerPosition}
        quaternion={quaternion}
      >
        <cylinderGeometry args={[0.1, 0.1, length * 0.9, 8]} />
        <meshBasicMaterial 
          color={displayColor}
          transparent
          opacity={0.06}
          depthWrite={false}
        />
      </mesh>
      
      {/* COMPLETION PARTICLES - Only when tetrahedron complete */}
      {(isTetrahedronComplete || isClusterComplete) && (
        <CompletionParticles 
          start={start} 
          end={end} 
          isCluster={isClusterComplete}
          color={displayColor}
        />
      )}
    </group>
  );
}

/**
 * COMPLETION PARTICLES - Energy particles flowing along edge
 */
function CompletionParticles({ 
  start, 
  end, 
  isCluster,
  color 
}: { 
  start: [number, number, number]; 
  end: [number, number, number]; 
  isCluster: boolean;
  color: string;
}) {
  const particlesRef = useRef<THREE.Points>(null);
  const numParticles = isCluster ? 8 : 4;
  
  const positions = useMemo(() => {
    const startVec = new Vector3(...start);
    const endVec = new Vector3(...end);
    const arr = new Float32Array(numParticles * 3);
    
    for (let i = 0; i < numParticles; i++) {
      const t = i / numParticles;
      const point = new Vector3().lerpVectors(startVec, endVec, t);
      arr[i * 3] = point.x;
      arr[i * 3 + 1] = point.y;
      arr[i * 3 + 2] = point.z;
    }
    
    return arr;
  }, [start, end, numParticles]);
  
  useFrame((state) => {
    if (!particlesRef.current) return;
    
    const t = state.clock.elapsedTime;
    const startVec = new Vector3(...start);
    const endVec = new Vector3(...end);
    const posAttr = particlesRef.current.geometry.attributes.position;
    const positions = posAttr.array as Float32Array;
    
    // Move particles along the edge
    for (let i = 0; i < numParticles; i++) {
      const phase = ((t * (isCluster ? 1.5 : 1.0) + i / numParticles) % 1);
      const point = new Vector3().lerpVectors(startVec, endVec, phase);
      
      // Add slight wave to particle position
      const wave = Math.sin(t * 5 + i) * 0.02;
      
      positions[i * 3] = point.x + wave;
      positions[i * 3 + 1] = point.y;
      positions[i * 3 + 2] = point.z + wave;
    }
    
    posAttr.needsUpdate = true;
  });
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={numParticles}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={isCluster ? 0.12 : 0.08}
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  );
}
