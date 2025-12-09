'use client';

import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, MeshDistortMaterial, Sphere } from '@react-three/drei';
import { useRouter } from 'next/navigation';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useAppStore } from '@/lib/store/appStore';
import { useWorldStore, LOBBY_ID } from '@/lib/store/worldStore';
import { GOD_THEME } from '@/lib/theme/tokens';
import * as THREE from 'three';

interface RoomConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

interface ResonanceHubProps {
  isInteractive?: boolean;
  roomIndex?: number;      // Which room in the cluster (0-3)
  roomConfig?: RoomConfig; // Room styling and info
}

/**
 * RESONANCE HUB - THE DOOR
 * 
 * In LOBBY view:
 *   - Single-click → Zoom to Cluster view
 *   - Double-click → Open customization
 * 
 * In CLUSTER view:
 *   - Click → Enter that specific room (world)
 */
export function ResonanceHub({ isInteractive = true, roomIndex, roomConfig }: ResonanceHubProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const router = useRouter();
  const { trigger } = useHaptics();
  const [isHovered, setIsHovered] = useState(false);
  
  const { currentLevel } = useSceneStore();
  const { showHoverCards } = useAppStore();
  const { createWorld, worlds, navigateToWorld } = useWorldStore();
  
  const isClusterRoom = roomIndex !== undefined && roomConfig !== undefined && roomConfig !== null;
  
  // CRITICAL: Compute all props in useMemo to ensure they're ready before React Three Fiber processes them
  const props = useMemo(() => {
    // SEMANTIC COLOR - Use room color or default primary
    // Extract to primitive immediately - NO nested property access in props
    const baseColor: string = (roomConfig && typeof roomConfig === 'object' && roomConfig !== null && 'color' in roomConfig && typeof roomConfig.color === 'string' && roomConfig.color) 
      ? roomConfig.color 
      : GOD_THEME.colors.primary;
    
    // Extract other values to primitives for safety - ALL must be strings
    const roomName: string = (roomConfig && typeof roomConfig === 'object' && roomConfig !== null && 'name' in roomConfig && typeof roomConfig.name === 'string' && roomConfig.name) 
      ? roomConfig.name 
      : 'Resonance hub';
    const roomIcon: string = (roomConfig && typeof roomConfig === 'object' && roomConfig !== null && 'icon' in roomConfig && typeof roomConfig.icon === 'string' && roomConfig.icon) 
      ? roomConfig.icon 
      : '⚡';
    const roomDescription: string = (roomConfig && typeof roomConfig === 'object' && roomConfig !== null && 'description' in roomConfig && typeof roomConfig.description === 'string' && roomConfig.description) 
      ? roomConfig.description 
      : 'Enter the realm';
    
    return { baseColor, roomName, roomIcon, roomDescription };
  }, [roomConfig]);
  
  // Destructure computed props
  const baseColor: string = props.baseColor;
  const roomName: string = props.roomName;
  const roomIcon: string = props.roomIcon;
  const roomDescription: string = props.roomDescription;
  
  // REACTIVE: Calculate activity level from world health (0.0 = dormant, 1.0 = thriving)
  const calculateActivity = (): number => {
    const world = Object.values(worlds).find(w => 
      (isClusterRoom && roomName) ? w?.name === roomName : w?.id === 'lobby'
    );
    
    if (!world) return 0.5; // Default moderate activity
    
    // Count active nodes vs total nodes
    const activeNodes = world.nodes.filter(n => 
      n.status === 'ACTIVE' || n.status === 'WARNING'
    ).length;
    const totalNodes = world.nodes.length || 4;
    
    // Activity = ratio of active nodes + bonus for non-empty nodes
    const nonEmptyNodes = world.nodes.filter(n => n.type !== 'EMPTY' && n.type !== 'LOCKED').length;
    const baseActivity = activeNodes / totalNodes;
    const populationBonus = nonEmptyNodes / totalNodes * 0.3;
    
    return Math.min(1.0, Math.max(0.1, baseActivity + populationBonus + 0.2));
  };
  
  const activity = calculateActivity();
  
  // Click handler
  const clickTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleClick = (e: any) => {
    if (e.stopPropagation) e.stopPropagation();
    
    // CLUSTER ROOM: Navigate to that room's world
    if (isClusterRoom && roomConfig) {
      trigger('heavy');
      console.log(`🌍 Entering room: ${roomName}`);
      
      // Check if world exists, create if not
      let worldId = Object.keys(worlds).find(id => 
        worlds[id]?.name === roomName && worlds[id]?.depth === 1
      );
      
      if (!worldId) {
        // Create the world - use extracted primitives
        worldId = createWorld({
          name: roomName,
          icon: roomIcon,
          color: baseColor,
          description: roomDescription,
          category: 'SELF',
          parentWorldId: LOBBY_ID,
          parentNodeIndex: roomIndex ?? 0,
          depth: 1,
        });
        console.log(`Created world: ${worldId}`);
      }
      
      // Navigate to the world
      navigateToWorld(worldId);
      
      // Go back to Level 1 view with this world
      useSceneStore.getState().setFractalLevel(1);
      
      // Route to the world page
      router.push(`/world/${worldId}`);
      return;
    }
    
    // LOBBY HUB: Handle single/double click
    if (clickTimeout.current) {
      // DOUBLE CLICK → Open config
      clearTimeout(clickTimeout.current);
      clickTimeout.current = null;
      
      if (isInteractive) {
        trigger('success');
        console.log("Opening Core Config");
        router.push('/customize');
      }
    } else {
      // SINGLE CLICK → Zoom to Cluster/Super
      trigger('heavy');
      clickTimeout.current = setTimeout(() => {
        console.log("Zooming to next fractal view");
        const nextLevel = currentLevel === 1 ? 2 : currentLevel === 2 ? 3 : 1;
        const nextTheme = currentLevel === 1 ? 'COMMUNITY' : 'PRODUCTIVITY';
        useSceneStore.getState().goToLevel(nextLevel as 1 | 2 | 3, nextTheme);
        clickTimeout.current = null;
      }, 250);
    }
  };
  
  // REACTIVE ANIMATION - Speed based on activity level
  // Low activity = slow, sad movement (like dormant atoms)
  // High activity = fast, excited movement (like energized particles)
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    
    // Activity multiplier affects animation speed (0.3x to 2x)
    const speedMult = 0.3 + activity * 1.7;
    
    let scale: number;
    
    if (isClusterRoom) {
      // CLUSTER ROOMS: Breathing - faster when active
      // Like molecules vibrating faster when heated
      const breathSpeed = 0.4 + activity * 0.8; // 0.4 to 1.2 Hz
      const breathAmount = 0.03 + activity * 0.05; // 3% to 8% amplitude
      scale = 1.0 + Math.sin(t * breathSpeed) * breathAmount;
    } else {
      // LOBBY HUB: Heartbeat - faster BPM when active
      const bpm = 40 + activity * 60; // 40 to 100 BPM
      const heartSpeed = bpm / 60; // Convert to Hz
      const heartPhase = (t * heartSpeed) % (Math.PI * 2);
      const beat = Math.sin(heartPhase) > 0.7 
        ? 1.0 + Math.sin(heartPhase * 2) * (0.03 + activity * 0.04)
        : 1.0 + Math.sin(t * 0.3 * speedMult) * 0.02;
      scale = beat;
    }
    
    if (meshRef.current) {
      meshRef.current.scale.setScalar(scale);
      // Rotation speed based on activity (like electron orbital speed)
      meshRef.current.rotation.x += delta * 0.05 * speedMult;
      meshRef.current.rotation.y += delta * 0.08 * speedMult;
    }
  });

  return (
    <group 
      position={[0, 0, 0]}
      onClick={handleClick}
      onPointerOver={(e) => {
        if (e.stopPropagation) e.stopPropagation();
        setIsHovered(true);
        trigger('light');
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        if (e.stopPropagation) e.stopPropagation();
        setIsHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* THE DOOR - Reactive Color-Coded Core */}
      {/* Distortion and speed scale with activity (like atomic vibration) */}
      <Sphere 
        args={[1.1, 64, 64]} 
        ref={meshRef}
      >
        <MeshDistortMaterial
          color={isHovered ? '#ffffff' : baseColor}
          emissive={baseColor}
          emissiveIntensity={isHovered ? 3.0 : (1.5 + activity * 1.0)}
          distort={isHovered ? 0.5 : (0.15 + activity * 0.3)}
          speed={isHovered ? 2.5 : (0.5 + activity * 2.0)}
          roughness={0}
          metalness={1}
          transparent
          opacity={0.95}
        />
      </Sphere>
      
      {/* INNER GLOW - Matches base color */}
      <Sphere args={[0.55, 32, 32]}>
        <meshBasicMaterial
          color={baseColor}
          transparent
          opacity={isHovered ? 0.5 : 0.3}
        />
      </Sphere>

      {/* ROOM LABEL - Only in Cluster view (respect hover toggle) */}
      {isClusterRoom && isHovered && showHoverCards && (
        <Html position={[0, 1.4, 0]} center className="pointer-events-none">
          <div 
            className="px-4 py-2 rounded-xl backdrop-blur-xl text-center whitespace-nowrap transition-all duration-200"
            style={{
              background: `linear-gradient(135deg, rgba(0,0,0,0.9) 0%, ${baseColor}25 100%)`,
              border: `1px solid ${baseColor}70`,
              boxShadow: `0 0 32px ${baseColor}50, 0 4px 24px rgba(0,0,0,0.6)`,
            }}
          >
            <div className="text-2xl mb-1">{roomIcon}</div>
            <div 
              className="text-sm font-black tracking-[0.2em] uppercase"
              style={{ color: baseColor }}
            >
              {roomName}
            </div>
            <div className="text-[10px] text-white/70 mt-1 leading-relaxed">
              {roomDescription}
            </div>
            <div className="text-[9px] text-white/50 mt-2 border-t border-white/10 pt-1.5 uppercase tracking-wider">
              ⚡ Click to enter →
            </div>
          </div>
        </Html>
      )}

      {/* ELECTRIFIED LIGHTS - Color coded */}
      <pointLight 
        distance={8} 
        intensity={isHovered ? 6 : 4} 
        color={baseColor} 
        position={[0, 0, 0]}
      />
      <pointLight 
        distance={4} 
        intensity={isHovered ? 3 : 2} 
        color="#ffffff" 
        position={[0, 0, 0]}
      />
    </group>
  );
}



