'use client';

import { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group } from 'three';
import { DynamicVertex } from './DynamicVertex';
import { Edge } from './Edge';
import { ParticleField } from './ParticleField';
import { ResonanceHub } from './ResonanceHub';
import { TrackballControlsRig } from './TrackballControlsRig';
import { useNavigationStore } from '@/lib/store/navigationStore';
import { getTetrahedronConfig } from '@/lib/types/tetrahedron';
import { VERTEX_POSITIONS, EDGES } from '@/lib/math/constants';

/**
 * DYNAMIC TETRAHEDRON - Clean, Simple Design
 * 
 * Controls (via OrbitControls):
 * - Drag to rotate
 * - Scroll to zoom (5-15 units)
 * - No pan
 * 
 * Initial camera distance: 7 units (immersive, close view)
 */
export function DynamicTetrahedron() {
  const groupRef = useRef<Group>(null);
  const { currentTetrahedronId } = useNavigationStore();
  const [hoveredVertex, setHoveredVertex] = useState<number | null>(null);
  const { camera } = useThree();
  
  // Get current tetrahedron config
  const config = getTetrahedronConfig(currentTetrahedronId);
  
  // Set initial camera position pulled back a bit for more breathing room
  useEffect(() => {
    camera.position.set(0, 0, 12);
    camera.lookAt(0, 0, 0);
  }, [camera]);
  
  // Gentle breathing animation
  useFrame((state) => {
    if (!groupRef.current) return;
    
    const t = state.clock.elapsedTime;
    const breathe = 1.0 + Math.sin(t * 0.5) * 0.02; // Gentle breathing
    
    // Scale based on depth (deeper = smaller)
    // Slightly larger global scale so hub isn't tiny
    if (config) {
      const depthScale = config.depth ? Math.pow(0.9, config.depth) : 1.0;
      groupRef.current.scale.setScalar(breathe * depthScale * 1.3);
    }
  });

  if (!config) {
    console.error(`[DynamicTetrahedron] Config not found for: ${currentTetrahedronId}`);
    return null;
  }

  return (
    <>
      {/* Enable manual controls for this view (zoom allowed here) */}
      <TrackballControlsRig minDistance={6} maxDistance={60} allowZoom />
      
      <group ref={groupRef} position={[0, 0, 0]}>
        {/* Resonance Hub - THE DOOR (center) */}
        <ResonanceHub />

        {/* Vertices (from config) */}
        {config.vertices.map((vertexConfig, index) => {
          // Ensure vertexConfig is defined with safe fallback
          // CRITICAL: Validate vertexConfig is a valid object before passing
          const safeVertexConfig = (vertexConfig && typeof vertexConfig === 'object' && vertexConfig !== null && 'label' in vertexConfig && typeof vertexConfig.label === 'string')
            ? vertexConfig
            : {
                id: `${config.id}:${index}`,
                label: 'EMPTY',
                icon: '◇',
              };
          return (
            <DynamicVertex
              key={safeVertexConfig.id || `vertex-${index}`}
              position={VERTEX_POSITIONS[index] as [number, number, number]}
              index={index as 0 | 1 | 2 | 3}
              config={safeVertexConfig}
              isHovered={hoveredVertex === index}
              onHover={() => setHoveredVertex(index)}
              onUnhover={() => setHoveredVertex(null)}
            />
          );
        })}

        {/* Edges with particle flow */}
        {EDGES.map(([startIdx, endIdx], index) => (
          <group key={index}>
            <Edge
              start={VERTEX_POSITIONS[startIdx] as [number, number, number]}
              end={VERTEX_POSITIONS[endIdx] as [number, number, number]}
              id={`edge-${index}`}
              isHighlighted={hoveredVertex === startIdx || hoveredVertex === endIdx}
              strength="STRONG"
            />
            {/* Particle flow along edge */}
            <ParticleField
              start={VERTEX_POSITIONS[startIdx] as [number, number, number]}
              end={VERTEX_POSITIONS[endIdx] as [number, number, number]}
              count={20}
              speed={0.5}
            />
          </group>
        ))}
      </group>
    </>
  );
}


