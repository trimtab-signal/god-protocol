'use client';

import { useThree } from '@react-three/fiber';
import { TrackballControls, OrbitControls } from '@react-three/drei';
import { useSceneStore } from '@/lib/store/sceneStore';

interface TrackballControlsRigProps {
  minDistance?: number;
  maxDistance?: number;
  allowZoom?: boolean;
}

/**
 * TRACKBALL CONTROLS RIG - Always Interactive
 * 
 * BASIC MODE (default): Rotate only - grab and spin the tetrahedron
 * ADVANCED MODE (double-click): Full controls - pan, zoom, rotate
 * 
 * User can ALWAYS interact with the scene.
 */
export function TrackballControlsRig({ minDistance = 6, maxDistance = 150, allowZoom = true }: TrackballControlsRigProps) {
  const { camera, gl } = useThree();
  const { isControlEnabled } = useSceneStore();

  // ADVANCED MODE: Full trackball controls with pan/zoom
  if (isControlEnabled) {
    return (
      <TrackballControls
        args={[camera, gl.domElement]}
        enableDamping
        dampingFactor={0.1}
        rotateSpeed={2.0}
        zoomSpeed={allowZoom ? 0.5 : 0}
        panSpeed={0.5}
        minDistance={minDistance}
        maxDistance={maxDistance}
        noPan={false}
        noZoom={!allowZoom}
        noRotate={false}
        staticMoving={false}
        dynamicDampingFactor={0.2}
      />
    );
  }

  // BASIC MODE: Rotation only - always available
  return (
    <OrbitControls
      args={[camera, gl.domElement]}
      enablePan={false}
      enableZoom={allowZoom}
      enableRotate={true}
      rotateSpeed={1.0}
      zoomSpeed={allowZoom ? 0.5 : 0}
      minDistance={minDistance}
      maxDistance={maxDistance}
      enableDamping
      dampingFactor={0.05}
      // Don't auto-rotate - let user control
      autoRotate={false}
    />
  );
}



