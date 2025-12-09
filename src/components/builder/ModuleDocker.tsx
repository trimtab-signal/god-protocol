'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { SpatialTetrahedron } from '@/components/canvas/SpatialTetrahedron';
import { DockableModule } from '@/components/canvas/DockableModule';
import { CameraRig } from '@/components/canvas/CameraRig';
import { useDockingStore } from '@/lib/store/dockingStore';
import type { CustomModule } from '@/lib/types/modules';
import { X } from 'lucide-react';

/**
 * MODULE DOCKER - 3D DOCKING INTERFACE
 * 
 * Allows dragging modules from workbench and docking them to the tetrahedron.
 * Shows all docked modules and their status.
 */
interface ModuleDockerProps {
  module: CustomModule;
  onClose: () => void;
}

export function ModuleDocker({ module, onClose }: ModuleDockerProps) {
  const { dockedModules } = useDockingStore();
  const [modulePosition] = useState<[number, number, number]>([3, 2, 3]);
  const [isDocked, setIsDocked] = useState(false);
  
  const handleDock = (_moduleId: string, _hardpointId: string) => {
    setIsDocked(true);
    // Module is now docked, position will be managed by DockableModule
  };
  
  const handleUndock = (_moduleId: string) => {
    setIsDocked(false);
    // Return module to inventory
    onClose();
  };
  
  return (
    <div className="fixed inset-0 z-backdrop bg-black">
      {/* Close button */}
      <button
        onClick={onClose}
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
        aria-label="Close"
      >
        <X size={24} />
      </button>
      
      {/* Instructions */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-dialog text-center">
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">
          DOCK MODULE
        </h2>
        <p className="text-cyan-500 text-sm">
          Drag the module near a glowing port. When it turns green, release to dock.
        </p>
      </div>
      
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={0.8} />
        <pointLight position={[-10, -10, -10]} intensity={0.3} />
        
        <CameraRig />
        
        {/* Tetrahedron with docking rings */}
        <SpatialTetrahedron />
        
        {/* Draggable module */}
        <DockableModule
          module={module}
          position={modulePosition}
          onDock={handleDock}
          onUndock={handleUndock}
          isDocked={isDocked}
        />
        
        {/* Show all other docked modules */}
        {Array.from(dockedModules.values())
          .filter(m => m.id !== module.id)
          .map((dockedModule) => (
            <DockableModule
              key={dockedModule.id}
              module={{
                id: dockedModule.id,
                name: dockedModule.name,
                icon: dockedModule.metadata.icon || 'Box',
                widgets: (dockedModule.metadata.widgets || []).map((w, i) => ({
                  id: `widget-${i}`,
                  type: w.type as any,
                  label: w.label,
                  color: '#06b6d4',
                  position: { x: 0, y: 0 },
                  size: { width: 1, height: 1 },
                })),
                createdAt: dockedModule.dockedAt,
                updatedAt: dockedModule.dockedAt,
              }}
              position={[0, 0, 0]} // Position will be set by hardpoint
              isDocked={true}
            />
          ))}
      </Canvas>
      
      {/* Status display */}
      {isDocked && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-dialog">
          <div className="
            px-6 py-4
            bg-black/80 border border-cyan-500
            rounded-lg
            text-cyan-400 text-center
          ">
            <p className="text-lg font-bold">Module Docked Successfully</p>
            <p className="text-sm text-cyan-500 mt-1">
              Long press to undock
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

