'use client';

import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useOnboardingStore } from '@/lib/store/onboardingStore';

/**
 * RADAR VIEW - 3D VISUALIZATION
 * 
 * User's vertex in center, ghost vertices orbit around it.
 * When peers are scanned, they become solid and connect with laser beams.
 * Spins FASTER with each connection!
 */
export function RadarView() {
  const { peers, walletAddress } = useOnboardingStore();
  const groupRef = useRef<THREE.Group>(null);
  const [prevPeerCount, setPrevPeerCount] = useState(peers.length);
  
  const totalVertices = (walletAddress ? 1 : 0) + peers.length;
  const needed = 4;
  const ghostCount = Math.max(0, needed - totalVertices);

  // Speed increases with each connection: base 0.3 + 0.4 per peer
  const rotationSpeed = 0.3 + (peers.length * 0.4);
  
  // Detect new peer connection - trigger feedback
  useEffect(() => {
    if (peers.length > prevPeerCount) {
      // NEW CONNECTION! Play sound and vibrate
      playConnectionSound();
      triggerHaptics();
    }
    setPrevPeerCount(peers.length);
  }, [peers.length, prevPeerCount]);
  
  // Rotate the entire scene - speed scales with connections
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * rotationSpeed;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* User's Vertex (CENTER - at 0,0,0) */}
      {walletAddress && (
        <UserVertex position={[0, 0, 0]} peerCount={peers.length} />
      )}

      {/* Connected Peers */}
      {peers.map((peer, index) => {
        // Position peers in orbit around center
        const angle = (index / 3) * Math.PI * 2;
        const radius = 2.5;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        
        return (
          <group key={peer.id}>
            <PeerVertex 
              position={[x, 0, z]} 
              peer={peer}
              index={index}
            />
            {/* Laser beam connection */}
            <LaserBeam 
              start={[0, 0, 0]}
              end={[x, 0, z]}
            />
          </group>
        );
      })}

      {/* Ghost Vertices (Placeholders) */}
      {Array.from({ length: ghostCount }).map((_, index) => {
        const peerIndex = peers.length;
        const angle = ((peerIndex + index) / 3) * Math.PI * 2;
        const radius = 2.5;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        
        return (
          <GhostVertex
            key={`ghost-${index}`}
            position={[x, 0, z]}
          />
        );
      })}
    </group>
  );
}

/**
 * USER VERTEX - CENTER NODE (BIGGER, PULSING)
 */
function UserVertex({ position, peerCount }: { position: [number, number, number]; peerCount: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Pulse animation - faster with more connections
  useFrame((state) => {
    if (meshRef.current) {
      const pulseSpeed = 2 + peerCount * 0.5;
      const scale = 1 + Math.sin(state.clock.elapsedTime * pulseSpeed) * 0.1;
      meshRef.current.scale.setScalar(scale);
    }
  });
  
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.4, 32, 32]} />
      <meshStandardMaterial
        color="#06b6d4"
        emissive="#06b6d4"
        emissiveIntensity={1.2}
        metalness={0.5}
        roughness={0.2}
      />
    </mesh>
  );
}

/**
 * PEER VERTEX - CONNECTED NODE (Green, solid)
 */
function PeerVertex({
  position,
  peer: _peer,
  index
}: {
  position: [number, number, number];
  peer: { name?: string };
  index: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Slight bob animation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2 + index) * 0.1;
    }
  });
  
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.3, 32, 32]} />
      <meshStandardMaterial
        color="#10b981"
        emissive="#10b981"
        emissiveIntensity={0.9}
        metalness={0.5}
        roughness={0.3}
      />
    </mesh>
  );
}

/**
 * GHOST VERTEX - PLACEHOLDER (dim, waiting)
 */
function GhostVertex({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Subtle float animation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
    }
  });
  
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.2, 32, 32]} />
      <meshStandardMaterial
        color="#6b7280"
        emissive="#6b7280"
        emissiveIntensity={0.2}
        metalness={0.3}
        roughness={0.5}
        transparent
        opacity={0.5}
      />
    </mesh>
  );
}

/**
 * LASER BEAM - CONNECTION LINE (glowing)
 */
function LaserBeam({ 
  start, 
  end 
}: { 
  start: [number, number, number];
  end: [number, number, number];
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const startVec = new THREE.Vector3(...start);
  const endVec = new THREE.Vector3(...end);
  const midpoint = new THREE.Vector3()
    .addVectors(startVec, endVec)
    .multiplyScalar(0.5);
  const length = startVec.distanceTo(endVec);
  const direction = new THREE.Vector3()
    .subVectors(endVec, startVec)
    .normalize();
  
  const axis = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion()
    .setFromUnitVectors(axis, direction);
  const rotation = new THREE.Euler()
    .setFromQuaternion(quaternion);

  // Pulse the beam
  useFrame((state) => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.4 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} position={midpoint} rotation={rotation}>
      <cylinderGeometry args={[0.03, 0.03, length, 8]} />
      <meshStandardMaterial
        color="#06b6d4"
        emissive="#06b6d4"
        emissiveIntensity={0.6}
        metalness={0.8}
        roughness={0.2}
      />
    </mesh>
  );
}

/**
 * Play connection sound - ascending chime
 */
function playConnectionSound() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Create ascending chirp
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Ascending pitch (high-pitched chirp)
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.15);
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
    
    // Second harmonic for richness
    const osc2 = audioContext.createOscillator();
    const gain2 = audioContext.createGain();
    osc2.connect(gain2);
    gain2.connect(audioContext.destination);
    
    osc2.frequency.setValueAtTime(900, audioContext.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1800, audioContext.currentTime + 0.15);
    osc2.type = 'sine';
    
    gain2.gain.setValueAtTime(0.15, audioContext.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    osc2.start(audioContext.currentTime);
    osc2.stop(audioContext.currentTime + 0.2);
  } catch (e) {
    // Silent fail if audio not available
  }
}

/**
 * Trigger haptic feedback
 */
function triggerHaptics() {
  try {
    if (navigator.vibrate) {
      // Sharp double-pulse pattern
      navigator.vibrate([50, 30, 80]);
    }
  } catch (e) {
    // Silent fail
  }
}
