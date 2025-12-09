'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { SpatialTetrahedron } from '@/components/canvas/SpatialTetrahedron';
import { VERTEX_POSITIONS } from '@/lib/math/constants';
import { X } from 'lucide-react';

/**
 * DOCKING SEQUENCE - 3D ANIMATION
 * 
 * Animates the module transformation:
 * 1. 2D Module → 3D Cube
 * 2. Cube flies toward Tetrahedron
 * 3. Snaps onto selected Vertex
 * 4. Vertex flashes White → Green
 */
interface DockingSequenceProps {
  module: {
    name: string;
    widgets: Array<{ id: string; type: string; label: string }>;
  };
  onComplete: (vertexIndex: number) => void;
  onCancel: () => void;
}

export function DockingSequence({
  module: _module,
  onComplete,
  onCancel,
}: DockingSequenceProps) {
  const [selectedVertex, setSelectedVertex] = useState<number | null>(null);
  const isDocking = false; // TODO: Implement docking animation
  const dockingProgress = 0; // TODO: Implement docking animation

  const handleVertexClick = (vertexIndex: number) => {
    if (isDocking) return;
    setSelectedVertex(vertexIndex);
  };

  const handleConfirmDock = () => {
    if (selectedVertex === null) return;
    
    // Instead of old vertex-based docking, use hardpoint system
    // For now, complete the sequence (will be replaced by ModuleDocker)
    onComplete(selectedVertex);
  };

  return (
    <div className="h-screen bg-black relative">
      {/* Cancel Button */}
      <button
        onClick={onCancel}
        className="
          absolute top-6 right-6 z-dialog
          w-12 h-12
          bg-black/80 border border-cyan-500/30
          rounded-full
          flex items-center justify-center
          text-cyan-400
          hover:border-cyan-500
          transition-all
        "
        aria-label="Cancel docking"
      >
        <X size={24} />
      </button>

      {/* Instructions */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-dialog text-center">
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">
          {isDocking ? 'Docking...' : 'Select Docking Port'}
        </h2>
        <p className="text-cyan-500 text-sm">
          {isDocking 
            ? 'Your module is flying through cyberspace...'
            : 'Click a vertex to dock your module'
          }
        </p>
      </div>

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 7], fov: 50 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={0.8} />
        <pointLight position={[-10, -10, -10]} intensity={0.3} />
        
        <OrbitControls enableZoom={false} enablePan={false} />
        
        {/* Tetrahedron */}
        <SpatialTetrahedron />
        
        {/* Docking Cube */}
        {isDocking && selectedVertex !== null && selectedVertex >= 0 && selectedVertex < 4 && (() => {
          const idx = selectedVertex as 0 | 1 | 2 | 3;
          const pos = VERTEX_POSITIONS[idx];
          if (!pos) return null;
          return (
            <DockingCube
              targetPosition={pos}
              progress={dockingProgress}
            />
          );
        })()}
        
        {/* Selectable Vertices */}
        {!isDocking && (
          <SelectableVertices
            onVertexClick={handleVertexClick}
            selectedVertex={selectedVertex}
          />
        )}
        
        {/* Flashing Vertex */}
        {isDocking && selectedVertex !== null && (
          <FlashingVertex
            vertexIndex={selectedVertex}
            progress={dockingProgress}
          />
        )}
      </Canvas>

      {/* Confirm Button */}
      {!isDocking && selectedVertex !== null && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-dialog">
          <button
            onClick={handleConfirmDock}
            className="
              px-8 py-4
              bg-cyan-500 text-black
              rounded-lg
              font-bold text-lg
              hover:bg-cyan-400
              transition-all
              min-h-[64px]
            "
          >
            DOCK HERE
          </button>
        </div>
      )}

      {/* Progress Bar */}
      {isDocking && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-dialog w-64">
          <div className="h-2 bg-cyan-500/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-500 transition-all duration-100"
              style={{ width: `${dockingProgress * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * DOCKING CUBE - FLYING MODULE
 */
function DockingCube({
  targetPosition,
  progress,
}: {
  targetPosition: readonly [number, number, number];
  progress: number;
}) {
  const startPosition: [number, number, number] = [5, 5, 5];
  
  // Ease out cubic
  const eased = 1 - Math.pow(1 - progress, 3);
  
  const currentPosition: [number, number, number] = [
    startPosition[0] + (targetPosition[0] - startPosition[0]) * eased,
    startPosition[1] + (targetPosition[1] - startPosition[1]) * eased,
    startPosition[2] + (targetPosition[2] - startPosition[2]) * eased,
  ];

  const scale = progress < 0.5 
    ? 0.3 + progress * 0.4  // Grow
    : 0.7 - (progress - 0.5) * 0.4; // Shrink as it docks

  return (
    <mesh position={currentPosition} scale={scale}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial
        color="#06b6d4"
        emissive="#06b6d4"
        emissiveIntensity={0.8}
        metalness={0.5}
        roughness={0.3}
      />
    </mesh>
  );
}

/**
 * SELECTABLE VERTICES - CLICKABLE DOCKING PORTS
 */
function SelectableVertices({
  onVertexClick,
  selectedVertex,
}: {
  onVertexClick: (index: number) => void;
  selectedVertex: number | null;
}) {
  return (
    <>
      {VERTEX_POSITIONS.map((position, index) => (
        <mesh
          key={index}
          position={position}
          onClick={() => onVertexClick(index)}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'default';
          }}
        >
          <sphereGeometry args={[0.25, 32, 32]} />
          <meshStandardMaterial
            color={selectedVertex === index ? '#22d3ee' : '#06b6d4'}
            emissive={selectedVertex === index ? '#22d3ee' : '#06b6d4'}
            emissiveIntensity={selectedVertex === index ? 1.0 : 0.5}
            metalness={0.3}
            roughness={0.4}
          />
        </mesh>
      ))}
    </>
  );
}

/**
 * FLASHING VERTEX - DOCKING FEEDBACK
 */
function FlashingVertex({
  vertexIndex,
  progress,
}: {
  vertexIndex: number;
  progress: number;
}) {
  if (vertexIndex < 0 || vertexIndex >= VERTEX_POSITIONS.length) {
    return null;
  }
  const position = VERTEX_POSITIONS[vertexIndex];
  if (!position) {
    return null;
  }
  
  // Flash white → green
  const flashPhase = Math.sin(progress * Math.PI * 10); // 10 flashes
  const color = progress > 0.8 
    ? '#10b981' // Green (docked)
    : flashPhase > 0 
      ? '#ffffff' // White (flashing)
      : '#06b6d4'; // Cyan (base)

  return (
    <mesh position={position as [number, number, number]}>
      <sphereGeometry args={[0.3, 32, 32]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.0}
        metalness={0.5}
        roughness={0.2}
      />
    </mesh>
  );
}

