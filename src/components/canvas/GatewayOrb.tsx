'use client';

import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshDistortMaterial, Sphere, Icosahedron, Html } from '@react-three/drei';
import { useRouter, usePathname } from 'next/navigation';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useUserStore } from '@/lib/store/userStore';
import * as THREE from 'three';
import { useEffect } from 'react';

export function GatewayOrb() {
  const router = useRouter();
  const pathname = usePathname();
  const { setUserId, hasOnboarded, reset } = useUserStore();
  const { trigger } = useHaptics();
  const {
    pressure,
    addPressure,
    setOrbHovered,
    isOrbActivated,
    setOrbActivated,
    isOrbVisible,
    setOrbVisible,
  } = useSceneStore();
  const { camera } = useThree();

  const isOnboarding = pathname?.startsWith('/genesis');
  const [locked, setLocked] = useState(pathname === '/');

  // Start dark; charge only rises on hover/hold.
  const chargeRef = useRef(0);
  const isHoldingRef = useRef(false);
  const isHoveringRef = useRef(false);
  const progressTextRef = useRef<HTMLParagraphElement>(null);

  const contentRef = useRef<THREE.Group>(null);
  const materialRef = useRef<any>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const GLOW_RADIUS = 2.0;
  const CORE_RADIUS = 0.8;

  // Fly-away control
  const flyProgressRef = useRef(0);
  const flyStartedRef = useRef(false);

  // Reset visuals on mount to guarantee darkness
  useEffect(() => {
    chargeRef.current = 0;
    isHoldingRef.current = false;
    isHoveringRef.current = false;
    useSceneStore.setState({ pressure: 0, isOrbHovered: false });
    if (progressBarRef.current) progressBarRef.current.style.width = '0%';
    if (progressTextRef.current) progressTextRef.current.textContent = 'HOLD TO SYNC';
  }, []);

  const onGenesisComplete = () => {
    if (isOrbActivated) return;

    trigger('success');
    setOrbActivated(true); // Triggers shrink state
    flyProgressRef.current = 0;
    flyStartedRef.current = true;
    setLocked(false);

    // Clear old state to force correct flow
    reset();

    if (!hasOnboarded) {
      setUserId('0x' + Math.random().toString(16).substring(2, 10).toUpperCase());
    }

    // Delay navigation to let shrink animation play
    setTimeout(() => {
      // Replace history so browser back doesn't jump to the landing orb state
      router.replace('/genesis/attunement');
    }, 1500);
  };

  useFrame((state, delta) => {
    let currentPressure = pressure;
    if (currentPressure > 0.001) {
      const decayed = THREE.MathUtils.lerp(currentPressure, 0, 5 * delta);
      useSceneStore.setState({ pressure: decayed });
      currentPressure = decayed;
    }

    // --- HOVER STATE ---
    const isHovering = isHoveringRef.current;
    if (!isOrbActivated) setOrbHovered(isHovering);

    const energy = chargeRef.current / 100;

    // --- ANIMATION LOGIC ---
    if (contentRef.current) {
      if (isOrbActivated) {
        // Fly-away: up and back while shrinking
        const targetScale = 0.05;
        const currentScale = contentRef.current.scale.x;
        const newScale = THREE.MathUtils.lerp(currentScale, targetScale, 2.5 * delta);
        contentRef.current.scale.setScalar(newScale);

        const targetPos = new THREE.Vector3(0, 2.5, -4);
        contentRef.current.position.lerp(targetPos, 1.5 * delta);

        // Track fly-away progress and hide after completion
        if (flyStartedRef.current) {
          flyProgressRef.current += delta;
          if (flyProgressRef.current > 1.2) {
            setOrbVisible(false);
          }
        }
      } else {
        // Smooth, wavy drift based on time instead of random shake
        const t = state.clock.getElapsedTime();
        const amp = isHovering ? 0.08 : 0.03;
        const ampBoost = (chargeRef.current / 100) * 0.04 + currentPressure * 0.06;
        const swayX = Math.sin(t * 1.6) * (amp + ampBoost);
        const swayY = Math.cos(t * 1.2) * (amp * 0.8 + ampBoost);
        contentRef.current.position.set(swayX, swayY, 0);

        const swellBase = isHovering ? 1.06 : 1.0;
        const swell = swellBase + currentPressure * 0.16 + (chargeRef.current / 100) * 0.05;
        contentRef.current.scale.setScalar(swell);
      }

      contentRef.current.rotation.y += (0.1 + (chargeRef.current / 100) * 3.0 + currentPressure) * delta;
    }

    if (materialRef.current) {
      materialRef.current.distort = energy * 1.5 + currentPressure * 0.5;
      materialRef.current.speed = 0.5 + energy * 20.0 + currentPressure * 10;

      // NO FADE OUT during normal state; fade slightly when flying
      materialRef.current.opacity = isOrbActivated ? 0.6 : 1.0;
      materialRef.current.transparent = true;

      const hoverLift = isHovering ? 0.25 : 0;
      let lightness = isOrbActivated
        ? 0.5
        : energy < 0.01
          ? isHovering
            ? 0.3
            : 0
          : 0.1 + energy * 0.9 + hoverLift;
      let intensity = isOrbActivated
        ? 2.0
        : isHovering
          ? Math.max(energy * 10.0, 1.5)
          : Math.max(energy * 10.0, 0);

      materialRef.current.emissiveIntensity = intensity;
      materialRef.current.color.setHSL(0.5, 1.0, lightness);
      materialRef.current.emissive.setHSL(0.5, 1.0, lightness);
    }

    // --- CHARGE LOGIC ---
    if (locked && !isOrbActivated) {
      if (isHoldingRef.current) {
        const boost = 1 + chargeRef.current / 50;
        chargeRef.current += 12 * boost * delta;
        if (chargeRef.current >= 100) {
          chargeRef.current = 100;
          onGenesisComplete();
        }
      } else if (isHovering) {
        // Maintain current charge while hovering (after a hold)
        chargeRef.current = chargeRef.current;
      } else {
        // Snap back to dark quickly when not hovered/held
        chargeRef.current = THREE.MathUtils.lerp(chargeRef.current, 0, 18 * delta);
      }
    } else if (!locked && !isOrbActivated) {
      // Do not auto-light when unlocked; stay dark until interaction
      chargeRef.current = THREE.MathUtils.lerp(chargeRef.current, 0, 18 * delta);
    }

    if (progressBarRef.current) {
      const shouldShow = isHoldingRef.current || isHovering || chargeRef.current > 0;
      if (shouldShow) {
        progressBarRef.current.style.opacity = '1';
        progressBarRef.current.style.width = `${chargeRef.current}%`;
      } else {
        progressBarRef.current.style.opacity = '0';
        progressBarRef.current.style.width = '0%';
      }
    }
    if (progressTextRef.current) {
      // Only switch to SYNCING after user holds (or when charge is already high); hover alone should show HOLD prompt.
      const syncingState = isHoldingRef.current || chargeRef.current > 0.5;
      progressTextRef.current.textContent = syncingState
        ? chargeRef.current > 90
          ? 'CRITICAL'
          : 'SYNCING...'
        : 'HOLD TO SYNC';
    }
  });

  const handlePointerDown = (e: any) => {
    if (isOrbActivated) return;
    e.stopPropagation();
    if (locked) {
      isHoldingRef.current = true;
      trigger('heavy');
    }
    isHoveringRef.current = true;
    setOrbHovered(true);
    if (!isOnboarding) addPressure(0.2);
  };

  return (
    <>
      {!isOrbVisible ? null : (
    <group
      onPointerDown={handlePointerDown}
      onPointerUp={() => {
        isHoldingRef.current = false;
      }}
      onPointerOver={() => {
        if (!isOrbActivated) {
          // Wake the orb on hover with a gentle pressure/charge boost
          isHoveringRef.current = true;
          addPressure(0.02);
          document.body.style.cursor = 'pointer';
          trigger('light');
        }
      }}
      onPointerOut={() => {
        isHoldingRef.current = false;
        isHoveringRef.current = false;
        document.body.style.cursor = 'auto';
        // Fade back to dark on exit
        useSceneStore.setState({ pressure: 0 });
        setOrbHovered(false);
        chargeRef.current = 0;
        if (progressBarRef.current) {
          progressBarRef.current.style.width = '0%';
          progressBarRef.current.style.opacity = '0';
        }
        if (progressTextRef.current) progressTextRef.current.textContent = 'HOLD TO SYNC';
      }}
    >
      <group ref={contentRef}>
        <Sphere args={[CORE_RADIUS, 64, 64]}>
          <MeshDistortMaterial
            ref={materialRef}
            transparent
            color="#000000"
            emissive="#000000"
            roughness={1.0}
            metalness={0.0}
          />
        </Sphere>

        <Icosahedron args={[GLOW_RADIUS, 2]}>
          <meshBasicMaterial
            color="#06b6d4"
            wireframe
            transparent
            // Keep wireframe visible but subtle (0.2 opacity) when activated
            opacity={isOrbActivated ? 0.2 : chargeRef.current > 80 ? ((chargeRef.current - 80) / 20) * 0.5 : 0}
          />
        </Icosahedron>

        <pointLight distance={20} intensity={chargeRef.current * 2} color="#cffafe" />
      </group>

      {!isOrbActivated && (
        <Html position={[0, -1.3, 0]} center pointerEvents="none" zIndexRange={[100, 0]}>
          <div
            className="flex flex-col items-center gap-2 transition-all duration-300"
            style={{
              opacity:
                isHoldingRef.current ||
                useSceneStore.getState().isOrbHovered ||
                chargeRef.current > 0
                  ? isHoldingRef.current
                    ? 1
                    : 0.8
                  : 0,
              transform:
                isHoldingRef.current ||
                useSceneStore.getState().isOrbHovered ||
                chargeRef.current > 0
                  ? 'translateY(0)'
                  : 'translateY(5px)',
            }}
          >
            <div className="w-32 h-1 bg-gray-900/80 rounded-full overflow-hidden border border-white/20 backdrop-blur-md">
              <div
                ref={progressBarRef}
                className="h-full bg-cyan-400 box-shadow-[0_0_8px_currentColor]"
                style={{ width: `${chargeRef.current}%` }}
              />
            </div>
            <p
              ref={progressTextRef}
              className="text-[8px] font-mono text-cyan-400/80 tracking-[0.3em] uppercase animate-pulse select-none"
            >
              HOLD TO SYNC
            </p>
          </div>
        </Html>
      )}
    </group>
      )}
    </>
  );
}