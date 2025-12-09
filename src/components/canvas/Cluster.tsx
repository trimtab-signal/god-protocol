'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Html, MeshDistortMaterial, Sphere } from '@react-three/drei';
import { TetrahedronUnit } from './TetrahedronUnit';
import { TrackballControlsRig } from './TrackballControlsRig';
import { VERTEX_POSITIONS } from '@/lib/math/constants';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useAppStore } from '@/lib/store/appStore';
import { useHaptics } from '@/lib/hooks/useHaptics';
import * as THREE from 'three';

/**
 * CLUSTER ROOM DEFINITIONS
 * Each room in the cluster represents a different domain.
 * These are VISUAL ONLY - worlds are created on-click in ResonanceHub.
 */
const CLUSTER_ROOMS = [
  { 
    id: 'room-productivity', 
    name: 'PRODUCTIVITY', 
    icon: '📊', 
    color: '#3b82f6',
    description: 'Work & Focus'
  },
  { 
    id: 'room-family', 
    name: 'FAMILY', 
    icon: '👨‍👩‍👧‍👦', 
    color: '#f472b6',
    description: 'Home & Loved Ones'
  },
  { 
    id: 'room-health', 
    name: 'HEALTH', 
    icon: '❤️', 
    color: '#22c55e',
    description: 'Wellness & Energy'
  },
  { 
    id: 'room-community', 
    name: 'COMMUNITY', 
    icon: '🌐', 
    color: '#a855f7',
    description: 'Network & Friends'
  },
];

/**
 * CENTRAL RETURN HUB - Back to Main Tetrahedron
 * 
 * Large ELECTRIFIED hub in the center of the cluster that returns to Pod view.
 * Cyan colored to match the main theme.
 */
function CentralHub() {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const { setFractalLevel } = useSceneStore();
  const { showHoverCards } = useAppStore();
  const { trigger } = useHaptics();
  
  // Cyan - matches main theme
  const hubColor = '#06b6d4';
  
  // Heartbeat animation - like a living heart
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    
    // Heartbeat: lub-dub pattern
    // Each cycle ~1.2 seconds (50 BPM - calm, meditative)
    const heartCycle = (t * 0.85) % 1.0;
    
    let scale: number;
    if (heartCycle < 0.1) {
      // LUB - first beat (quick expansion)
      scale = 1.0 + Math.sin(heartCycle * Math.PI / 0.1) * 0.12;
    } else if (heartCycle < 0.2) {
      // Settle after first beat
      scale = 1.0 + (0.2 - heartCycle) * 0.6;
    } else if (heartCycle < 0.3) {
      // DUB - second beat (smaller)
      scale = 1.0 + Math.sin((heartCycle - 0.2) * Math.PI / 0.1) * 0.08;
    } else {
      // Rest phase - gentle breathing
      scale = 1.0 + Math.sin((heartCycle - 0.3) * Math.PI / 0.7) * 0.03;
    }
    
    meshRef.current.scale.setScalar(scale);
  });
  
  const handleClick = (e: any) => {
    if (e.stopPropagation) e.stopPropagation();
    trigger('heavy');
    console.log('🔮 Zooming to Super Cluster (16 Tetrahedrons)');
    // Zoom OUT to super cluster view (Level 3)
    useSceneStore.getState().goToLevel(3 as 1 | 2 | 3, 'COMMUNITY');
  };
  
  return (
    <group position={[0, 0, 0]}>
      {/* THE RETURN ORB - Heartbeat Core */}
      <Sphere 
        args={[1.5, 64, 64]} 
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={(e) => { e.stopPropagation(); setIsHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={(e) => { e.stopPropagation(); setIsHovered(false); document.body.style.cursor = 'auto'; }}
      >
        <MeshDistortMaterial
          color={isHovered ? '#ffffff' : hubColor}
          emissive={hubColor}
          emissiveIntensity={isHovered ? 3.5 : 2.0}
          roughness={0}
          metalness={1}
          distort={isHovered ? 0.45 : 0.3}
          speed={isHovered ? 2.0 : 1.2}
          transparent
          opacity={0.95}
        />
      </Sphere>
      
      {/* INNER GLOW */}
      <Sphere args={[1.1, 32, 32]}>
        <meshBasicMaterial
          color={hubColor}
          transparent
          opacity={isHovered ? 0.4 : 0.25}
        />
      </Sphere>

      {/* HOVER LABEL (respect hover toggle) */}
      {isHovered && showHoverCards && (
        <Html position={[0, 3, 0]} center className="pointer-events-none select-none">
          <div 
            className="px-4 py-2 rounded-xl backdrop-blur-xl whitespace-nowrap transition-all duration-200"
            style={{
              background: 'linear-gradient(135deg, rgba(0,0,0,0.9) 0%, rgba(6,182,212,0.25) 100%)',
              border: '1px solid rgba(6,182,212,0.7)',
              boxShadow: '0 0 32px rgba(6,182,212,0.5), 0 4px 24px rgba(0,0,0,0.6)',
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">🔮</span>
              <span className="text-cyan-400 font-black tracking-[0.2em] uppercase">ZOOM OUT</span>
            </div>
            <p className="text-[10px] text-white/70 mt-1 leading-relaxed">⚡ View 16 Tetrahedrons</p>
          </div>
        </Html>
      )}

      {/* ELECTRIFIED GLOW LIGHTS */}
      <pointLight distance={12} intensity={isHovered ? 8 : 5} color={hubColor} />
      <pointLight distance={5} intensity={isHovered ? 4 : 2} color="#ffffff" />
    </group>
  );
}

/**
 * CLUSTER - Level 2 Fractal
 * 
 * 4 Pods linked together. Each pod is a different "room" (world).
 * Click the center orb of any room to dive into that world.
 * Click the CENTRAL HUB to return to the main Lobby tetrahedron.
 * 
 * NOTE: Worlds are NOT created here. They are created on-demand
 * when the user clicks a room's ResonanceHub.
 */
export function Cluster() {
  const groupRef = useRef<Group>(null);

  // Rotate the whole cluster slowly
  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += 0.0005;
  });

  return (
    <>
      {/* Manual controls with reasonable zoom range for cluster */}
      <TrackballControlsRig minDistance={12} maxDistance={120} allowZoom />
      
      {/* CENTRAL RETURN HUB - Always at origin, not rotating */}
      <CentralHub />
      
      <group ref={groupRef}>
        {/* 4 ROOMS - Each is a visual portal to a different world */}
        {/* Scale and spread tuned to keep cluster smaller */}
        {VERTEX_POSITIONS.map((pos, index) => (
          <TetrahedronUnit 
            key={`room-${index}`} 
            position={pos.map(c => c * 2.6) as [number, number, number]}
            scale={1.4}
            isInteractive={false}
            roomIndex={index}
            roomConfig={CLUSTER_ROOMS[index]}
          />
        ))}
      </group>
    </>
  );
}

export { CLUSTER_ROOMS };



