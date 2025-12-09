'use client';

import { useState, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Vertex } from './Vertex';
import { Edge } from './Edge';
import { ResonanceHub } from './ResonanceHub';
import { Packet } from './Packet';
import { useNetworkStore } from '@/lib/store/networkStore';
import { useWorldStore } from '@/lib/store/worldStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { VERTEX_POSITIONS, EDGES } from '@/lib/math/constants';

interface RoomConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

interface TetrahedronUnitProps {
  position?: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
  isInteractive?: boolean;
  worldId?: string;
  roomIndex?: number;      // For Cluster view - which room is this
  roomConfig?: RoomConfig; // For Cluster view - room styling
}

/**
 * TETRAHEDRON UNIT - The Fractal Structure
 * 
 * Can be:
 * - Main view (isInteractive=true, vertices clickable)
 * - Cluster room (isInteractive=false, only center hub clickable)
 */
export function TetrahedronUnit({ 
  position = [0, 0, 0], 
  scale = 1, 
  rotation = [0, 0, 0],
  isInteractive = true,
  worldId,
  roomIndex,
  roomConfig,
}: TetrahedronUnitProps) {
  const groupRef = useRef<Group>(null);
  const { packets } = useNetworkStore();
  const { getCurrentWorld, getWorld, navigation } = useWorldStore();
  const { isTransitioning } = useSceneStore();
  
  // Use passed worldId OR current world from navigation state
  const world = worldId ? getWorld(worldId) : getCurrentWorld();
  
  // CRITICAL: During transitions or when world isn't ready, ensure world exists before rendering children
  // This prevents React Three Fiber from trying to process props on undefined data
  // Check both world existence AND that nodes array is valid and has enough elements
  const isWorldReady = world && 
                       typeof world === 'object' && 
                       Array.isArray(world.nodes) && 
                       world.nodes.length >= 4 &&
                       world.nodes.every(node => node && typeof node === 'object');
  
  if (!isWorldReady) {
    // World not ready - render empty group to prevent crashes
    // This is safe and won't cause React Three Fiber to process invalid props
    return <group position={position} rotation={rotation} />;
  }
  
  // Debug logging - remove in production
  // console.log(`[TetrahedronUnit] Rendering world: ${world?.name || 'none'} (id: ${world?.id || 'none'})`);
  
  
  const [hoveredVertex, setHoveredVertex] = useState<number | null>(null);

  // Edge colors - ALWAYS VISIBLE, same color, brightness varies
  // Default cyan color that gets brighter with more connections
  const BASE_EDGE_COLOR = '#06b6d4'; // Cyan - always this color
  
  const edgeColors = useMemo(() => {
    if (roomConfig) {
      // Cluster rooms use their themed color
      return EDGES.map(() => roomConfig.color);
    }
    // All edges use the same cyan color
    return EDGES.map(() => BASE_EDGE_COLOR);
  }, [roomConfig]);
  
  // Calculate brightness level for each edge (0 = dull, 1 = one connected, 2 = both connected)
  const getEdgeBrightness = (startIdx: number, endIdx: number): number => {
    if (roomConfig) return 2; // Cluster rooms are fully bright
    if (!world) return 0;
    
    const startNode = world.nodes[startIdx];
    const endNode = world.nodes[endIdx];
    
    const startUnlocked = startNode?.isUnlocked === true && 
                         startNode?.type !== 'EMPTY' && 
                         startNode?.type !== 'LOCKED';
    const endUnlocked = endNode?.isUnlocked === true && 
                       endNode?.type !== 'EMPTY' && 
                       endNode?.type !== 'LOCKED';
    
    if (startUnlocked && endUnlocked) return 2; // Both connected = brightest
    if (startUnlocked || endUnlocked) return 1;  // One connected = medium
    return 0; // Neither = dullest (but still visible!)
  };

  // Strength now maps from brightness level
  const getEdgeStrength = (startIdx: number, endIdx: number): 'STRONG' | 'MEDIUM' | 'WEAK' | 'BROKEN' => {
    const brightness = getEdgeBrightness(startIdx, endIdx);
    if (brightness === 2) return 'STRONG';
    if (brightness === 1) return 'MEDIUM';
    return 'WEAK'; // Still visible, just dull
  };
  
  // Check if edge is "connected" (BOTH nodes must be unlocked - no locked orbs!)
  const isEdgeConnected = (startIdx: number, endIdx: number): boolean => {
    if (roomConfig) return true; // Cluster view rooms are always connected
    if (!world) return false;
    
    const startNode = world.nodes[startIdx];
    const endNode = world.nodes[endIdx];
    
    // BOTH nodes must be:
    // 1. Not EMPTY type
    // 2. Not LOCKED type  
    // 3. Explicitly unlocked (isUnlocked === true)
    const isStartUnlocked = startNode?.isUnlocked === true && 
                            startNode?.type !== 'EMPTY' && 
                            startNode?.type !== 'LOCKED';
    const isEndUnlocked = endNode?.isUnlocked === true && 
                          endNode?.type !== 'EMPTY' && 
                          endNode?.type !== 'LOCKED';
    
    return isStartUnlocked && isEndUnlocked;
  };
  
  // Calculate if tetrahedron is complete (ALL 4 nodes must be unlocked)
  // NOTE: Cluster view rooms (roomConfig) should NOT trigger completion - they use their own colors
  const isTetrahedronComplete = useMemo(() => {
    // Cluster rooms don't show completion animation - just their room color
    if (roomConfig) return false;
    if (!world) return false;
    
    // Every node must be explicitly unlocked and not empty/locked
    return world.nodes.every(node => 
      node.isUnlocked === true &&
      node.type !== 'EMPTY' && 
      node.type !== 'LOCKED'
    );
  }, [world, roomConfig]);
  
  // Check if this is part of a complete cluster (all 4 tetrahedrons complete)
  // Cluster rooms don't show this animation either
  const isClusterComplete = false;

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    
    const offset = position[0] + position[1] + position[2];
    const breath = 1.0 + Math.sin(t * 0.5 + offset) * 0.02; 
    groupRef.current.scale.setScalar(scale * breath);
    
    if (navigation.isTransitioning) {
      groupRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group 
      ref={groupRef}
      position={position}
      rotation={rotation}
    >
      {/* RESONANCE HUB - Center Portal */}
      <ResonanceHub 
        isInteractive={true}  // Always clickable - even in cluster
        roomIndex={roomIndex}
        roomConfig={roomConfig}
      />

      {/* VERTICES - Only interactive in main view */}
      {/* CRITICAL: Only render vertices if world is ready (checked above) */}
      {VERTEX_POSITIONS.map((pos, index) => (
        <Vertex
          key={`vertex-${world.id || 'default'}-${index}`}
          position={pos as [number, number, number]}
          index={index}
          isInteractive={isInteractive}
          setHover={setHoveredVertex}
        />
      ))}

      {/* EDGES - Living transmission lines - ALWAYS VISIBLE */}
      {EDGES.map(([startIdx, endIdx], index) => (
        <Edge
          key={`edge-${index}`}
          start={VERTEX_POSITIONS[startIdx] as [number, number, number]}
          end={VERTEX_POSITIONS[endIdx] as [number, number, number]}
          id={`edge-${index}`}
          isHighlighted={hoveredVertex === startIdx || hoveredVertex === endIdx}
          strength={getEdgeStrength(startIdx, endIdx)}
          color={edgeColors[index]}
          isTetrahedronComplete={isTetrahedronComplete}
          isClusterComplete={isClusterComplete}
        />
      ))}

      {/* PACKETS - Only in main interactive view */}
      {isInteractive && Array.from(packets.values()).map((packet) => (
        <Packet key={packet.id} packet={packet} />
      ))}
    </group>
  );
}



