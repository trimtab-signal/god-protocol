'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Mesh } from 'three';
import type { PacketVisualization } from '@/lib/types/network';
import { useNetworkStore } from '@/lib/store/networkStore';
import { VERTEX_POSITIONS } from '@/lib/math/constants';
import GOD_CONFIG from '@/god.config';

/**
 * PACKET - PHOTON
 * 
 * Tiny, fast points of light.
 * Minimal visual footprint.
 */
export function Packet({ packet }: { packet: PacketVisualization }) {
  const meshRef = useRef<Mesh>(null);
  const { removePacketVisualization } = useNetworkStore();

  const startPos = useMemo(() => {
    if (packet.fromIndex >= 0 && packet.fromIndex < VERTEX_POSITIONS.length) {
      return new Vector3(...(VERTEX_POSITIONS[packet.fromIndex] as [number, number, number]));
    }
    return new Vector3(0, 0, 0);
  }, [packet.fromIndex]);

  const endPos = useMemo(() => {
    if (packet.toIndex >= 0 && packet.toIndex < VERTEX_POSITIONS.length) {
      return new Vector3(...(VERTEX_POSITIONS[packet.toIndex] as [number, number, number]));
    }
    // Broadcast to center
    return new Vector3(0, 0, 0);
  }, [packet.toIndex]);

  // Determine Speed based on Priority
  const speed = packet.speed || (packet.priority === 'CRITICAL' ? 3.0 : 1.0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // Move packet along the edge
    const t = (state.clock.getElapsedTime() * speed) % 1;
    
    meshRef.current.position.lerpVectors(startPos, endPos, t);
    
    // Cleanup when complete (simplified - in real implementation track progress state)
    if (t >= 0.99) {
      removePacketVisualization(packet.id);
    }
  });

  const color = packet.priority === 'CRITICAL' ? GOD_CONFIG.colors.alert : (packet.color || GOD_CONFIG.colors.primary);

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.03, 8, 8]} /> {/* Tiny photon */}
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}
