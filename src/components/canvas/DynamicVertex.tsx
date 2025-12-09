'use client';

import { useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { Vector3 } from 'three';
import { Html, MeshDistortMaterial, Sphere } from '@react-three/drei';
import { useRouter } from 'next/navigation';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { useProgressStore } from '@/lib/store/progressStore';
import { useNavigationStore } from '@/lib/store/navigationStore';
import { VertexConfig } from '@/lib/types/tetrahedron';
import { UnlockInfo } from './UnlockInfo';
import * as THREE from 'three';

interface DynamicVertexProps {
  position: [number, number, number];
  index: 0 | 1 | 2 | 3;
  config: VertexConfig;
  isHovered: boolean;
  onHover: () => void;
  onUnhover: () => void;
}

/**
 * DYNAMIC VERTEX - Clean, Simple Orb Design
 * 
 * ONE design everywhere:
 * - Liquid blob (MeshDistortMaterial)
 * - ONE wireframe (icosahedron)
 * - Dull when locked (opacity 0.3)
 * - Bright when unlocked
 * - Gentle breathing
 * - Slow rotation
 */
export function DynamicVertex({ 
  position, 
  index, 
  config: _config,
  isHovered, 
  onHover,
  onUnhover,
}: DynamicVertexProps) {
  // Ensure config is always defined with safe fallbacks
  // CRITICAL: Validate config is a valid object before using
  const config = (_config && typeof _config === 'object' && _config !== null && 'label' in _config) 
    ? _config 
    : {
        id: `vertex-${index}`,
        label: 'EMPTY',
        icon: '◇',
      };
  
  // Extract label to primitive immediately to avoid nested property access
  const vertexLabel: string = (config.label && typeof config.label === 'string') ? config.label : 'VERTEX';

  
  const meshRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const router = useRouter();
  const { trigger } = useHaptics();
  const { navigate } = useNavigationStore();
  const { isUnlocked, canUnlock, unlockVertex, spendHz, getAvailableHz } = useProgressStore();
  
  const isLocked = config.unlockCost !== undefined && !isUnlocked(config.id);
  const canAfford = config.unlockCost ? canUnlock(config.unlockCost) : true;
  const availableHz = getAvailableHz();
  
  // Visual states - vibrant colors (60% brightness when locked, still colorful)
  const getColor = () => {
    if (isLocked) {
      return '#9999cc'; // Vibrant purple-gray when locked (60% brightness)
    }
    return isHovered ? '#ffffff' : '#06b6d4'; // Cyan/White
  };
  
  const getOpacity = () => {
    return isLocked ? 0.6 : 1.0; // 60% brightness when locked, full when unlocked
  };
  
  // Organic rotation (like Gateway Orb) and Halo spin (planetary feel)
  useFrame((state, delta) => {
    // 1. ORGANIC ROTATION (The Soul) - matching Gateway Orb
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.2;
      meshRef.current.rotation.y += delta * 0.3;
    }
    
    // 2. HALO SPIN (Opposite direction - Planetary feel)
    if (cageRef.current) {
      cageRef.current.rotation.z -= delta * 0.1;
      cageRef.current.rotation.x -= delta * 0.1;
    }
  });
  
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    
    if (isLocked) {
      // Try to unlock
      if (canAfford && config.unlockCost) {
        if (spendHz(config.unlockCost)) {
          unlockVertex(config.id);
          trigger('success');
        } else {
          trigger('error');
        }
      } else {
        trigger('error'); // Can't afford
      }
      return;
    }
    
    // Unlocked - navigate
    trigger('medium');
    
    if (config.route) {
      router.push(config.route);
    } else if (config.childTetrahedronId) {
      navigate(config.childTetrahedronId);
    }
  };

  const handleDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isLocked) {
      handleClick(e);
    }
  };

  return (
    <group 
      position={new Vector3(...position)}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover();
        trigger('light');
        document.body.style.cursor = isLocked ? (canAfford ? 'pointer' : 'not-allowed') : 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onUnhover();
        document.body.style.cursor = 'auto';
      }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {/* THE SOUL (Liquid Orb) - Miniature Gateway Orb with MORE ripples/waves */}
      <Sphere args={[0.35, 64, 64]} ref={meshRef}>
        <MeshDistortMaterial
          color={getColor()}
          emissive={getColor()}
          emissiveIntensity={isHovered ? 2.0 : (isLocked ? 0.6 : 0.8)}
          distort={isLocked ? 0.5 : (isHovered ? 0.8 : 0.6)} // Higher distortion for more ripples (matching Gateway Orb)
          speed={5} // Faster speed = more waves/ripples (consistent with Gateway Orb)
          roughness={0}
          metalness={1}
          transparent
          opacity={getOpacity()}
        />
      </Sphere>

      {/* LARGER WIREFRAME CAGE (Icosahedron) - 1.8× scale for cage effect */}
      <mesh ref={cageRef} scale={[1.8, 1.8, 1.8]}>
        <icosahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial 
          color={getColor()} 
          wireframe 
          transparent 
          opacity={isLocked ? 0.2 : 0.4}
          emissive={getColor()}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* LABEL - Hidden by default, show ONLY on hover */}
      {isHovered && (
        <Html distanceFactor={8} position={[0, 0.6, 0]} center>
          <div className="bg-black border border-cyan-500 rounded px-2 py-1 pointer-events-none select-none">
            <div className="flex items-center gap-1.5">
              <span className="text-xs">⚡</span>
              <p className="text-[10px] font-bold font-mono tracking-widest text-cyan-400">
                {vertexLabel}
              </p>
            </div>
          </div>
        </Html>
      )}

      {/* UNLOCK INFO - Show only if locked AND hovered */}
      {isLocked && isHovered && config.unlockCost && (
        <UnlockInfo 
          unlockCost={config.unlockCost}
          canAfford={canAfford}
          availableHz={availableHz}
        />
      )}

      {/* ALWAYS EMITTING LIGHT */}
      <pointLight 
        distance={5} 
        intensity={isHovered ? 3 : (isLocked ? 0.6 : 1.5)} 
        color={getColor()} 
      />
    </group>
  );
}



