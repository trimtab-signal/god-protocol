'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, MeshStandardMaterial, Color, PointLight, Points, BufferGeometry, BufferAttribute, PointsMaterial } from 'three';
import { useGameStore } from '@/lib/store/gameStore';

/**
 * RESONANCE CORE - VOLTAGE-BASED PULSE
 * 
 * Syncs with voltage level (0-100 Hz).
 * Changes color and pulse speed based on state.
 * Particle ring when HIGH.
 */
export function ResonanceCore() {
  const meshRef = useRef<Mesh>(null);
  const lightRef = useRef<PointLight>(null);
  const lastStateRef = useRef<'CRITICAL' | 'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const { currentVoltage } = useGameStore();
  
  // Determine state by voltage
  const getState = (v: number): 'CRITICAL' | 'LOW' | 'MEDIUM' | 'HIGH' => {
    if (v < 10) return 'CRITICAL';
    if (v < 34) return 'LOW';
    if (v < 67) return 'MEDIUM';
    return 'HIGH';
  };
  
  const state = getState(currentVoltage);
  
  // Play alert sound when entering CRITICAL state
  useEffect(() => {
    if (state === 'CRITICAL' && lastStateRef.current !== 'CRITICAL') {
      // Play alert sound
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
        oscillator.type = 'sawtooth';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
      } catch (e) {
        // Sound not available
      }
    }
    lastStateRef.current = state;
  }, [state]);
  
  // State colors and speeds
  const stateConfig = {
    CRITICAL: { color: '#ef4444', speed: 8, intensity: 2 },
    LOW: { color: '#ef4444', speed: 2, intensity: 0.5 },
    MEDIUM: { color: '#f59e0b', speed: 3, intensity: 1 },
    HIGH: { color: '#06b6d4', speed: 4, intensity: 1.5 },
  };
  
  const config = stateConfig[state];
  
  // Animation: Pulse scale, light intensity, rotation, color transition
  useFrame((state) => {
    if (!meshRef.current || !lightRef.current) return;
    
    const time = state.clock.elapsedTime;
    
    // Pulse scale
    const pulse = Math.sin(time * config.speed) * 0.2 + 1;
    meshRef.current.scale.setScalar(pulse);
    
    // Pulse light intensity
    lightRef.current.intensity = config.intensity * pulse;
    
    // Slow rotation
    meshRef.current.rotation.y += 0.01;
    
    // Color transition
    const material = meshRef.current.material as MeshStandardMaterial;
    const targetColor = new Color(config.color);
    material.color.lerp(targetColor, 0.05);
    material.emissive.lerp(targetColor, 0.05);
  });
  
  // Handle click to trigger exploration mode
  const handleClick = (e: any) => {
    e.stopPropagation(); // Prevent event from bubbling
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('resonance-core-clicked'));
    }
  };

  return (
    <group>
      {/* Core sphere - clickable to enter exploration mode */}
      <mesh 
        ref={meshRef} 
        position={[0, 0, 0]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'default';
        }}
      >
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial
          color={config.color}
          emissive={config.color}
          emissiveIntensity={1}
          metalness={0.8}
          roughness={0.2}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Point light */}
      <pointLight
        ref={lightRef}
        position={[0, 0, 0]}
        color={config.color}
        intensity={config.intensity}
        distance={5}
      />
      
      {/* Particle ring (for HIGH state) */}
      {state === 'HIGH' && <ParticleRing />}
    </group>
  );
}

// Particle ring for high resonance
function ParticleRing() {
  const particlesRef = useRef<Points>(null);
  
  // Create particle geometry
  const particleCount = 100;
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2;
    const radius = 0.8;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius * 0.3;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  
  useFrame((state) => {
    if (!particlesRef.current) return;
    particlesRef.current.rotation.y = state.clock.elapsedTime * 0.5;
  });
  
  return (
    <points ref={particlesRef} geometry={geometry}>
      <pointsMaterial
        size={0.05}
        color="#06b6d4"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}
