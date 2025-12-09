'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSnapPhysics, lerpToSnapTarget } from '@/hooks/useSnapPhysics';
import { useDockingStore } from '@/lib/store/dockingStore';
import type { CustomModule } from '@/lib/types/modules';
import type { ModuleOutput, DockedModule } from '@/lib/types/docking';

/**
 * DOCKABLE MODULE - 3D MODULE THAT CAN SNAP TO HARDPOINTS
 * 
 * Represents a user-created module in 3D space.
 * Can be dragged and will magnetically snap to hardpoints.
 */
interface DockableModuleProps {
  module: CustomModule;
  position: [number, number, number];
  onDock?: (moduleId: string, hardpointId: string) => void;
  onUndock?: (moduleId: string) => void;
  isDocked?: boolean;
}

export function DockableModule({
  module,
  position: initialPosition,
  onDock,
  onUndock,
  isDocked = false,
}: DockableModuleProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(new THREE.Vector3(...initialPosition));
  const [pressStartTime, setPressStartTime] = useState<number | null>(null);
  const { dockModule, getHardpointByModule } = useDockingStore();
  
  // Snap physics
  const { snapTarget, isSnapping, snapHardpointId } = useSnapPhysics(
    currentPosition,
    isDragging && !isDocked
  );
  
  // Update position with snap physics
  useFrame(() => {
    if (meshRef.current) {
      if (isSnapping && snapTarget && !isDocked) {
        // Smoothly lerp toward snap target
        const newPosition = lerpToSnapTarget(currentPosition, snapTarget, 0.15);
        setCurrentPosition(newPosition);
        meshRef.current.position.copy(newPosition);
      } else if (!isDragging && !isDocked) {
        // Return to original position if not snapping
        const originalPos = new THREE.Vector3(...initialPosition);
        const newPosition = currentPosition.lerp(originalPos, 0.1);
        setCurrentPosition(newPosition);
        meshRef.current.position.copy(newPosition);
      } else if (isDocked) {
        // Lock to hardpoint position
        const hardpointId = getHardpointByModule(module.id);
        if (hardpointId) {
          const { hardpoints } = useDockingStore.getState();
          const hardpoint = hardpoints[hardpointId];
          if (hardpoint) {
            meshRef.current.position.copy(hardpoint.position);
          }
        }
      }
    }
  });
  
  const handleDragStart = () => {
    if (isDocked) {
      // Start long press for undocking
      setPressStartTime(Date.now());
    } else {
      setIsDragging(true);
    }
  };
  
  const handleDragEnd = () => {
    if (isDocked) {
      // Check if long press completed (2 seconds)
      if (pressStartTime && Date.now() - pressStartTime >= 2000) {
        // Undock
        onUndock?.(module.id);
        useDockingStore.getState().undockModule(module.id);
      }
      setPressStartTime(null);
    } else {
      setIsDragging(false);
      
      // If snapping, dock the module
      if (isSnapping && snapHardpointId) {
        // Generate module output (simplified - in real app, this comes from module logic)
        const output: ModuleOutput = {
          status: 'OK',
          value: 75,
          message: `${module.name} operational`,
          timestamp: new Date(),
        };
        
        // Dock the module
        try {
          const metadata: DockedModule['metadata'] = {
            icon: module.icon,
            widgets: module.widgets.map(w => ({
              type: w.type,
              label: w.label,
            })),
          };
          
          dockModule(module.id, snapHardpointId as any, output, metadata);
          
          onDock?.(module.id, snapHardpointId);
        } catch (error) {
          console.error('Failed to dock module:', error);
        }
      }
    }
  };
  
  // Visual feedback
  const color = isSnapping ? '#10b981' : isDocked ? '#ffffff' : '#06b6d4';
  const scale = isSnapping ? 1.1 : isDocked ? 1.0 : 1.0;
  
  return (
    <mesh
      ref={meshRef}
      position={currentPosition}
      scale={scale}
      onPointerDown={handleDragStart}
      onPointerUp={handleDragEnd}
      onPointerLeave={handleDragEnd}
    >
      <boxGeometry args={[0.4, 0.4, 0.4]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={isSnapping ? 0.8 : 0.5}
        metalness={0.5}
        roughness={0.3}
      />
      
      {/* Undocking indicator (spinning red ring when long pressing) */}
      {isDocked && pressStartTime && Date.now() - pressStartTime >= 1500 && (
        <mesh>
          <torusGeometry args={[0.5, 0.03, 16, 32]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={1.0}
          />
        </mesh>
      )}
    </mesh>
  );
}

