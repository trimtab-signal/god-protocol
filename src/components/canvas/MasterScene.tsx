'use client';

import { Suspense, useRef, useEffect, useContext } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { usePathname } from 'next/navigation';
import { Starfield } from './Starfield';
import { GatewayOrb } from './GatewayOrb';
import { SpatialTetrahedron } from './SpatialTetrahedron';
import { Cluster } from './Cluster';
import { SuperCluster } from './SuperCluster';
import { WorldTransition } from './WorldTransition';
import { SceneController } from './SceneController';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { CanvasKeyContext } from '../layout/CanvasKeyProvider';
import { useDiagnosticStore } from '@/lib/store/diagnosticStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { DynamicTetrahedron } from './DynamicTetrahedron';
import { CameraManager } from './CameraManager';
import * as THREE from 'three';

/**
 * TRANSITION MANAGER - The Infinite Zoom Engine
 * 
 * Handles the "Departure" and "Arrival" animations.
 * When transitioning between worlds:
 * - DEPARTURE: Scale UP (1 → 100) - Flying through the current world
 * - ARRIVAL: Scale from tiny (0.01) to normal (1.5) - New world emerging from void
 */
function TransitionManager({ children }: { children: React.ReactNode }) {
  const { isTransitioning, currentLevel, completeTransition } = useSceneStore();
  const groupRef = useRef<THREE.Group>(null);

  // Transition Timer (2 seconds warp + buffer for component initialization)
  useEffect(() => {
    if (isTransitioning) {
      const timer = setTimeout(() => {
        // Complete transition - this will change currentLevel which causes remount
        completeTransition();
        // Additional delay to ensure world data is loaded before components try to render
        // This prevents React Three Fiber from processing props on components with undefined config
        requestAnimationFrame(() => {
          // Give React a frame to process the state update
          requestAnimationFrame(() => {
            // Now components should have access to new world data
          });
        });
      }, 2200); // Increased delay to ensure data is ready
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isTransitioning, completeTransition]);

  // Reset Scale on World Change (The Infinite Zoom Effect)
  useEffect(() => {
    if (groupRef.current && !isTransitioning) {
      // When a new world arrives, set its scale tiny so useFrame can grow it
      groupRef.current.scale.set(0.01, 0.01, 0.01);
    }
  }, [currentLevel, isTransitioning]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (isTransitioning) {
      // DEPARTURE: Scale UP (1 → 100) - Simulating flying through the current world
      groupRef.current.scale.lerp(new THREE.Vector3(100, 100, 100), delta * 2);
    } else {
      // ARRIVAL: Scale to 1.2 (ensure full tetrahedron stays in frame)
      groupRef.current.scale.lerp(new THREE.Vector3(1.2, 1.2, 1.2), delta * 2);
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

/**
 * MASTER SCENE - THE GENESIS GATE
 * 
 * Art with Numbers. It is beautiful.
 * 
 * Orchestrates the cinematic transition from:
 * - Outside (Orb View): The Gateway Orb with Starfield
 * - Inside (Mesh View): The Tetrahedron navigation system
 * 
 * THE VISUAL LANGUAGE:
 * - Icosahedron Hyper-Orb (contained nebula)
 * - GPU-optimized Starfield with warp effect
 * - Infinite zoom transitions between levels
 */
export function MasterScene() {
  const { isInside, currentLevel, toggleControlMode, controlMode, viewMode, isOrbVisible, isIdle } = useSceneStore();
  const canvasKey = useContext(CanvasKeyContext);
  const { updatePerformance } = useDiagnosticStore();
  const pathname = usePathname();

  const isPlayMode = Boolean(viewMode);

  // Genesis pages should NOT render mesh/tetra; only landing (/) may show orb.
  const isGenesisFlow = pathname.startsWith('/genesis');
  const isGateway = pathname === '/';

  const showOrbView = isGateway && !isInside && isOrbVisible;
  const showMeshView = !isGenesisFlow && isInside;

  // Determine View based on Level
  const viewLevel = ((currentLevel - 1) % 3) + 1;

  return (
    <CanvasErrorBoundary>
      <div className="w-full h-full">
        <Canvas
          key={canvasKey}
          className="w-full h-full"
          style={{ pointerEvents: 'auto' }} // always allow interaction with tetra/scene
          gl={{ 
            antialias: true, 
            alpha: true,
            premultipliedAlpha: false
          }}
          camera={{ position: [0, 0, 60], fov: 45 }}
          dpr={[1, 2]}
          onCreated={(state) => {
            console.log(`[MasterScene] WebGL context created (key: ${canvasKey})`);
            
            state.gl.setClearColor(0x000000, 0);
            state.scene.background = null;
            
            updatePerformance({ glStatus: 'Active' });

            const canvas = state.gl.domElement;
            canvas.addEventListener('webglcontextlost', () => {
              updatePerformance({ glStatus: 'Lost' });
            }, { once: true });

            canvas.addEventListener('webglcontextrestored', () => {
              updatePerformance({ glStatus: 'Active' });
            }, { once: true });
          }}
          onError={(error) => {
            console.error('[MasterScene] Rendering error:', error);
            updatePerformance({ glStatus: 'Lost' });
          }}
        >
          {!isPlayMode && <SceneController />}

          <ambientLight intensity={isPlayMode ? 2 : 1.5} />
          <pointLight position={[10, 10, 10]} intensity={isPlayMode ? 50 : 25} />

          <Starfield />

          {!isPlayMode && !isIdle && <WorldTransition />}

          {!isIdle && (
            <Suspense fallback={null}>
              {viewMode === 'ORB' && isOrbVisible && (
                <group scale={[2, 2, 2]}>
                  <GatewayOrb />
                </group>
              )}

              {viewMode === 'TETRA' && !isGenesisFlow && (
                <DynamicTetrahedron />
              )}

              {!viewMode && (
                <>
                  {showOrbView && <GatewayOrb />}

                  {showMeshView && (
                    <TransitionManager>
                      {/* Use stable keys to prevent React Three Fiber from trying to process props on unmounted components */}
                      {viewLevel === 1 && <SpatialTetrahedron key={`spatial-${currentLevel}`} />}
                      {viewLevel === 2 && <Cluster key={`cluster-${currentLevel}`} />}
                      {viewLevel === 3 && <SuperCluster key={`super-${currentLevel}`} />}
                    </TransitionManager>
                  )}
                </>
              )}
            </Suspense>
          )}
          <CameraManager />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}


