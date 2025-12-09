'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useWorldStore } from '@/lib/store/worldStore';
import { GOD_THEME } from '@/lib/theme/tokens';

function generateSpherePoints(count: number, radius: number) {
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = radius * Math.cbrt(Math.random());
    const theta = Math.random() * 2 * Math.PI;
    const phi = Math.acos(2 * Math.random() - 1);
    points[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    points[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    points[i * 3 + 2] = r * Math.cos(phi);
  }
  return points;
}

export function Starfield() {
  const ref = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  // Denser field with tighter radius for better on-screen presence
  // More stars for better warp effect visibility
  const positions = useMemo(() => generateSpherePoints(50000, 45), []);
  const { isTransitioning: sceneWarp, starSize } = useSceneStore(); 
  const isWorldWarp = useWorldStore((s) => s.navigation.isTransitioning);
  const isWarping = sceneWarp || isWorldWarp;
  
  // Initial star color (cyan-tinted white)
  const baseColor = useMemo(() => new THREE.Color(0.81, 0.98, 1), []);

  useFrame((state, delta) => {
    if (ref.current) {
      // 1. Slow, organic drift
      ref.current.rotation.x -= delta / 150; 
      ref.current.rotation.y -= delta / 200;

      // 2. Warp Speed Effect (aggressive stretch & twist)
      const targetScaleZ = isWarping ? 90 : 1;
      const targetScaleXY = isWarping ? 10 : 1;
      ref.current.scale.z = THREE.MathUtils.lerp(ref.current.scale.z, targetScaleZ, 0.1);
      ref.current.scale.x = THREE.MathUtils.lerp(ref.current.scale.x, targetScaleXY, 0.1);
      ref.current.scale.y = ref.current.scale.x;

      // 3. Fly-through velocity + swirl
      if (isWarping) {
         ref.current.position.z += delta * 110;
         ref.current.rotation.z += delta * 2.1;
         // Loop the field so it feels infinite
         if (ref.current.position.z > 70) ref.current.position.z = -70;
      } else {
         ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, 0, 0.1);
         ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, Math.PI / 4, 0.06);
      }
    }

    // 4. Animate particle size/brightness with warp - make stars more prominent during warp
    if (matRef.current) {
      const targetSize = isWarping ? starSize * 5.0 : starSize;
      matRef.current.size = THREE.MathUtils.lerp(matRef.current.size, targetSize, 0.15);
      const targetOpacity = isWarping ? 1.0 : 0.9;
      matRef.current.opacity = THREE.MathUtils.lerp(matRef.current.opacity, targetOpacity, 0.2);
      // Increase brightness during warp
      const targetColor = isWarping ? new THREE.Color(1, 1, 1) : new THREE.Color(0.81, 0.98, 1);
      matRef.current.color.lerp(targetColor, 0.1);
    }
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          ref={matRef}
          transparent
          color={baseColor}
          size={starSize}
          sizeAttenuation={true}
          depthWrite={false}
          opacity={0.9}
          blending={THREE.AdditiveBlending}
        />
      </Points>
    </group>
  );
}


