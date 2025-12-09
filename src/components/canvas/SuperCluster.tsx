'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Html, MeshDistortMaterial, Sphere } from '@react-three/drei';
import { TrackballControlsRig } from './TrackballControlsRig';
import { VERTEX_POSITIONS } from '@/lib/math/constants';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useHaptics } from '@/lib/hooks/useHaptics';
import * as THREE from 'three';

/**
 * MINI TETRAHEDRON - Visual representation only
 * Used in the super cluster view
 */
function MiniTetrahedron({ 
  position, 
  color, 
  scale = 0.3,
  activity = 0.5 
}: { 
  position: [number, number, number]; 
  color: string; 
  scale?: number;
  activity?: number;
}) {
  const groupRef = useRef<Group>(null);
  
  // Reactive animation based on activity
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    
    // Activity affects rotation speed (0.1 = slow/sad, 1.0 = fast/happy)
    const speedMult = 0.2 + activity * 0.8;
    groupRef.current.rotation.y += 0.002 * speedMult;
    groupRef.current.rotation.x = Math.sin(t * 0.3 * speedMult) * 0.1;
    
    // Breathing based on activity
    const breathe = 1.0 + Math.sin(t * (0.5 + activity)) * 0.03;
    groupRef.current.scale.setScalar(scale * breathe);
  });
  
  return (
    <group ref={groupRef} position={position}>
      {/* Simple tetrahedron wireframe */}
      <mesh>
        <tetrahedronGeometry args={[1, 0]} />
        <meshBasicMaterial 
          color={color} 
          wireframe 
          transparent 
          opacity={0.4} 
        />
      </mesh>
      
      {/* Center orb */}
      <Sphere args={[0.25, 16, 16]}>
        <MeshDistortMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
          distort={0.2 + activity * 0.2}
          speed={1 + activity * 2}
          transparent
          opacity={0.9}
        />
      </Sphere>
      
      {/* Vertex orbs - smaller */}
      {VERTEX_POSITIONS.map((pos, i) => (
        <Sphere 
          key={i} 
          args={[0.1, 8, 8]} 
          position={pos.map(c => c * 0.2) as [number, number, number]}
        >
          <meshBasicMaterial color={color} transparent opacity={0.6} />
        </Sphere>
      ))}
    </group>
  );
}

/**
 * CLUSTER UNIT - 4 mini tetrahedrons forming a cluster
 */
function ClusterUnit({ 
  position, 
  color,
  scale = 1,
  activity = 0.5
}: { 
  position: [number, number, number]; 
  color: string;
  scale?: number;
  activity?: number;
}) {
  const groupRef = useRef<Group>(null);
  
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y += 0.001;
    
    const breathe = 1.0 + Math.sin(t * 0.4) * 0.02;
    groupRef.current.scale.setScalar(scale * breathe);
  });
  
  return (
    <group ref={groupRef} position={position}>
      {/* 4 mini tetrahedrons arranged as tetrahedron */}
      {VERTEX_POSITIONS.map((pos, i) => (
        <MiniTetrahedron
          key={i}
          position={pos.map(c => c * 0.8) as [number, number, number]}
          color={color}
          scale={0.4}
          activity={activity}
        />
      ))}
      
      {/* Center connection orb */}
      <Sphere args={[0.15, 16, 16]}>
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </Sphere>
    </group>
  );
}

/**
 * CENTRAL NEXUS - Returns to Cluster view
 */
function CentralNexus() {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const { setFractalLevel } = useSceneStore();
  const { trigger } = useHaptics();
  
  const nexusColor = '#8b5cf6'; // Purple for the nexus
  
  // Cosmic pulsing
  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    
    // Slow cosmic pulse
    const pulse = 1.0 + Math.sin(t * 0.3) * 0.08 + Math.sin(t * 0.7) * 0.04;
    meshRef.current.scale.setScalar(pulse);
    meshRef.current.rotation.y += 0.002;
  });
  
  const handleClick = (e: any) => {
    if (e.stopPropagation) e.stopPropagation();
    trigger('heavy');
    console.log('🔮 Zooming to Cluster View (4 Tetrahedrons)');
    // Zoom IN to cluster view (Level 2)
    setFractalLevel(2);
  };
  
  return (
    <group position={[0, 0, 0]}>
      {/* THE NEXUS ORB */}
      <Sphere 
        args={[2.5, 64, 64]} 
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={(e) => { e.stopPropagation(); setIsHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={(e) => { e.stopPropagation(); setIsHovered(false); document.body.style.cursor = 'auto'; }}
      >
        <MeshDistortMaterial
          color={isHovered ? '#ffffff' : nexusColor}
          emissive={nexusColor}
          emissiveIntensity={isHovered ? 3.0 : 1.8}
          roughness={0}
          metalness={1}
          distort={isHovered ? 0.4 : 0.25}
          speed={isHovered ? 1.5 : 0.8}
          transparent
          opacity={0.9}
        />
      </Sphere>
      
      {/* Inner glow */}
      <Sphere args={[2.0, 32, 32]}>
        <meshBasicMaterial
          color={nexusColor}
          transparent
          opacity={isHovered ? 0.3 : 0.15}
        />
      </Sphere>

      {/* HOVER LABEL */}
      {isHovered && (
        <Html position={[0, 4, 0]} center className="pointer-events-none select-none">
          <div 
            className="px-4 py-2 rounded-lg backdrop-blur-xl whitespace-nowrap"
            style={{
              background: 'linear-gradient(135deg, rgba(0,0,0,0.8) 0%, rgba(139,92,246,0.3) 100%)',
              border: '1px solid rgba(139,92,246,0.6)',
              boxShadow: '0 0 30px rgba(139,92,246,0.5)',
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">🔮</span>
              <span className="text-purple-400 font-black tracking-wider">ZOOM IN</span>
            </div>
            <p className="text-[10px] text-white/60 mt-1">⚡ View 4 Tetrahedrons</p>
          </div>
        </Html>
      )}

      {/* Glow lights */}
      <pointLight distance={15} intensity={isHovered ? 6 : 4} color={nexusColor} />
      <pointLight distance={8} intensity={isHovered ? 3 : 2} color="#ffffff" />
    </group>
  );
}

/**
 * SUPER CLUSTER - Level 3 Fractal
 * 
 * 16 Tetrahedrons (4 clusters of 4)
 * The cosmic macro view of the entire system.
 */
export function SuperCluster() {
  const groupRef = useRef<Group>(null);
  
  // Cluster colors - each cluster has a theme
  const clusterColors = ['#3b82f6', '#f472b6', '#22c55e', '#a855f7'];
  
  // Simulated activity levels (would come from world data in production)
  const activities = [0.8, 0.5, 0.9, 0.3];

  // Rotate the whole super cluster very slowly
  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += 0.0002;
  });

  return (
    <>
      {/* Even wider zoom range for super cluster */}
      <TrackballControlsRig minDistance={25} maxDistance={160} allowZoom />
      
      {/* CENTRAL NEXUS - Zoom in to cluster view */}
      <CentralNexus />
      
      <group ref={groupRef}>
        {/* 4 CLUSTERS - Each is a group of 4 tetrahedrons */}
        {VERTEX_POSITIONS.map((pos, index) => (
          <ClusterUnit
            key={`cluster-${index}`}
            position={pos.map(c => c * 5.0) as [number, number, number]}
            color={clusterColors[index]}
            scale={2.0}
            activity={activities[index]}
          />
        ))}
      </group>
    </>
  );
}



