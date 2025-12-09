'use client';

import { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { Vector3 } from 'three';
import { Html, MeshDistortMaterial, Sphere } from '@react-three/drei';
import { useRouter } from 'next/navigation';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { useWorldStore, WorldNode, LOBBY_ID } from '@/lib/store/worldStore';
import { useAppStore } from '@/lib/store/appStore';
import { GOD_THEME } from '@/lib/theme/tokens';
import { totem } from '@/lib/sync/p2p-sync';
import type { PeerMetadata } from '@/lib/sync/schema';
import * as THREE from 'three';

/**
 * SEMANTIC NODE COLORS (from tokens.ts)
 * Each node type has a semantic meaning:
 * - PRIMARY (Cyan): System/Navigation nodes
 * - SECONDARY (Purple): Creation/Forge nodes
 * - WARNING (Yellow): Documentation/Knowledge
 * - ALERT (Red): Governance/Critical
 * - SUCCESS (Green): Active/Health
 * 
 * ALL VALUES REFERENCE GOD_THEME - NO ARBITRARY HEX CODES
 */
const NODE_COLORS = {
  MODULE: GOD_THEME.colors.primary,      // Cyan - Standard modules
  WORLD: GOD_THEME.colors.secondary,     // Purple - Sub-worlds
  EMPTY: GOD_THEME.colors.border,        // Gray - Unconfigured
  LOCKED: GOD_THEME.colors.surfaceDim,   // Dark gray - Locked/Unavailable
  PERSON: GOD_THEME.colors.success,      // Green - People
  RESOURCE: GOD_THEME.colors.warning,    // Yellow - Resources
} as const;

interface VertexProps {
  position: [number, number, number];
  index: number;
  isInteractive?: boolean;
  setHover?: (index: number | null) => void;
}

/**
 * VERTEX - THE INTELLIGENT PORTAL
 * 
 * Features:
 * - LOCKED nodes (grey, require Hz to unlock)
 * - Smart transparent hover labels
 * - World/Module navigation
 */
export function Vertex({ position, index, isInteractive = true, setHover }: VertexProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const router = useRouter();
  const { trigger } = useHaptics();
  const [localHover, setLocalHover] = useState(false);
  const [peerMeta, setPeerMeta] = useState<{ online: boolean; hardware?: string; connectionType?: string } | null>(null);
  const hovered = localHover;

  // Get current world and node config
  const { getCurrentWorld, startTransition, unlockNode, totalHz, completeMission } = useWorldStore();
  const { showHoverCards } = useAppStore();
  
  // Create safe fallback config first (before accessing world)
  const fallbackConfig: WorldNode = useMemo(() => ({
    id: `fallback-${index}`,
    index,
    label: 'EMPTY',
    icon: '◇',
    color: '#666666',
    type: 'EMPTY' as const,
    status: 'DORMANT' as const,
    isUnlocked: true,
  }), [index]);
  
  const currentWorld = getCurrentWorld();
  
  // Ensure world and nodes array exist before accessing
  const node = (currentWorld && Array.isArray(currentWorld.nodes) && currentWorld.nodes[index]) 
    ? currentWorld.nodes[index] 
    : undefined;
  
  // Merge node data with fallback - ensure it's always defined with all required properties
  // CRITICAL: This useMemo MUST always return a valid WorldNode object
  const config: WorldNode = useMemo(() => {
    // Check if node exists and has required properties with STRICT validation
    if (node && typeof node === 'object' && node !== null && 'label' in node && typeof node.label === 'string' && node.label.length > 0) {
      // Ensure all required properties exist - only include optional properties if they exist
      const merged: WorldNode = {
        id: (typeof node.id === 'string' ? node.id : fallbackConfig.id),
        index: (typeof node.index === 'number' ? node.index : fallbackConfig.index),
        label: (typeof node.label === 'string' ? node.label : fallbackConfig.label),
        icon: (typeof node.icon === 'string' ? node.icon : fallbackConfig.icon),
        color: (typeof node.color === 'string' ? node.color : fallbackConfig.color),
        type: (node.type && typeof node.type === 'string' ? node.type : fallbackConfig.type) as WorldNode['type'],
        status: (node.status && typeof node.status === 'string' ? node.status : fallbackConfig.status) as WorldNode['status'],
        isUnlocked: (typeof node.isUnlocked === 'boolean' ? node.isUnlocked : fallbackConfig.isUnlocked),
      };
      // Only add optional properties if they exist and are valid
      if (node.description && typeof node.description === 'string') merged.description = node.description;
      if (typeof node.unlockCost === 'number') merged.unlockCost = node.unlockCost;
      if (node.personId && typeof node.personId === 'string') merged.personId = node.personId;
      if (node.linkedWorldId && typeof node.linkedWorldId === 'string') merged.linkedWorldId = node.linkedWorldId;
      if (node.modulePath && typeof node.modulePath === 'string') merged.modulePath = node.modulePath;
      return merged;
    }
    // Return safe fallback - ALWAYS valid
    return fallbackConfig;
  }, [node, index, fallbackConfig]);
  
  // Extract stable values IMMEDIATELY after config is computed
  // CRITICAL: Compute all props in useMemo to ensure they're ready before React Three Fiber processes them
  // DO NOT include objects - only primitives to prevent R3F from processing nested properties
  const props = useMemo(() => {
    // Config should always be defined via useMemo above, but validate again
    const safeConfig: WorldNode = (config && typeof config === 'object' && config !== null && 'label' in config && typeof config.label === 'string') 
      ? config 
      : fallbackConfig;
    
    // Extract ALL values to primitives - NO nested property access, guaranteed strings/numbers
    // CRITICAL: Do NOT include safeConfig object - only primitives
    return {
      label: (safeConfig.label && typeof safeConfig.label === 'string') ? safeConfig.label : `Vertex ${index}`,
      color: (safeConfig.color && typeof safeConfig.color === 'string') ? safeConfig.color : '#666666',
      icon: (safeConfig.icon && typeof safeConfig.icon === 'string') ? safeConfig.icon : '◇',
      type: (safeConfig.type) ? safeConfig.type : 'EMPTY' as WorldNode['type'],
      status: (safeConfig.status) ? safeConfig.status : 'DORMANT' as WorldNode['status'],
      isUnlocked: (typeof safeConfig.isUnlocked === 'boolean') ? safeConfig.isUnlocked : true,
      // Extract optional properties as primitives too
      modulePath: (safeConfig.modulePath && typeof safeConfig.modulePath === 'string') ? safeConfig.modulePath : undefined,
      linkedWorldId: (safeConfig.linkedWorldId && typeof safeConfig.linkedWorldId === 'string') ? safeConfig.linkedWorldId : undefined,
      personId: (safeConfig.personId && typeof safeConfig.personId === 'string') ? safeConfig.personId : undefined,
      unlockCost: (typeof safeConfig.unlockCost === 'number') ? safeConfig.unlockCost : undefined,
      description: (safeConfig.description && typeof safeConfig.description === 'string') ? safeConfig.description : undefined,
    };
  }, [config, fallbackConfig, index]);
  
  // Store safeConfig separately for use in handlers - NOT in props object
  const safeConfig: WorldNode = useMemo(() => {
    return (config && typeof config === 'object' && config !== null && 'label' in config && typeof config.label === 'string') 
      ? config 
      : fallbackConfig;
  }, [config, fallbackConfig]);
  
  // Destructure computed props (primitives only)
  const vertexLabel: string = props.label;
  const vertexColor: string = props.color;
  const vertexIcon: string = props.icon;
  const vertexType: WorldNode['type'] = props.type;
  const vertexStatus: WorldNode['status'] = props.status;
  const vertexIsUnlocked: boolean = props.isUnlocked;
  
  const isLocked = vertexType === 'LOCKED' || !vertexIsUnlocked;
  const isEmpty = vertexType === 'EMPTY';
  const isWorld = vertexType === 'WORLD';
  const isPerson = vertexType === 'PERSON';
  
  const speedMultiplier = vertexStatus === 'CRITICAL' ? 5 : 
                          vertexStatus === 'WARNING' ? 2 : 1;

  // Smart label positioning
  const labelPosition = useMemo((): [number, number, number] => {
    switch (index) {
      case 0: return [0, 0.9, 0];
      case 1: return [-0.8, 0, 0];
      case 2: return [0, -0.9, 0];
      case 3: return [0.8, 0, 0];
      default: return [0, 0.9, 0];
    }
  }, [index]);


  // CLICK HANDLER
  const handleClick = useCallback((e: any) => {
    // CRITICAL: Stop propagation to prevent TrackballControls from eating the event
    if (e.stopPropagation) e.stopPropagation();
    
    if (!isInteractive) {
      console.log(`[Vertex ${index}] Not interactive`);
      return;
    }
    
    console.group(`🔮 VERTEX ${index} CLICKED`);
    console.log('Type:', vertexType);
    console.log('Locked:', isLocked);
    console.log('Path:', props.modulePath);
    
    trigger('heavy');
    
    // LOCKED NODE - Try to unlock
    if (isLocked) {
      const cost = props.unlockCost || 0;
      console.log(`Attempting unlock. Cost: ${cost}, Have: ${totalHz}`);
      
      if (totalHz >= cost) {
        const worldId = currentWorld?.id || LOBBY_ID;
        const success = unlockNode(worldId, index);
        if (success) {
          trigger('success');
          console.log('✅ UNLOCKED!');
        }
      } else {
        trigger('error');
        console.log(`❌ Need ${cost - totalHz} more Hz`);
      }
      console.groupEnd();
      return;
    }
    
    // NAVIGATION BASED ON TYPE - use extracted primitives only
    switch (vertexType) {
      case 'MODULE':
        const modulePath = props.modulePath;
        if (modulePath) {
          console.log(`→ Navigating to: ${modulePath}`);
          // Complete mission if clicking dashboard
          if (modulePath === '/dashboard') {
            completeMission('mission-dashboard');
          }
          // Direct navigation - no delay
          router.push(modulePath);
        }
        break;
        
      case 'WORLD':
        const linkedWorldId = props.linkedWorldId;
        if (linkedWorldId) {
          console.log(`→ Entering world: ${linkedWorldId}`);
          startTransition('IN', linkedWorldId);
          requestAnimationFrame(() => {
            router.push(`/world/${linkedWorldId}`);
          });
        }
        break;
        
      case 'EMPTY':
        console.log(`→ Configure mode`);
        const worldId = currentWorld?.id || LOBBY_ID;
        requestAnimationFrame(() => {
          router.push(`/configure/${worldId}/${index}`);
        });
        break;
        
      case 'PERSON':
        trigger('medium');
        const personId = props.personId || vertexLabel || 'peer';
        router.push(`/profile/${personId}`);
        break;
        
      case 'RESOURCE':
        // TODO: Open resource tracking page
        console.log(`→ Resource: ${vertexLabel}`);
        trigger('medium');
        // For now, just show an alert - will be replaced with actual resource page
        break;
        
      default:
        console.log('Unhandled type:', vertexType);
    }
    
    console.groupEnd();
  }, [index, props, currentWorld, isInteractive, isLocked, totalHz, router, trigger, unlockNode, startTransition, completeMission, vertexType, vertexLabel]);

  const handlePointerOver = useCallback((e: any) => {
    if (e.stopPropagation) e.stopPropagation();
    setLocalHover(true);
    if (setHover) setHover(index);
    if (isInteractive) {
      trigger('light');
      // Complete explore mission on first hover
      completeMission('mission-explore');
      document.body.style.cursor = 'pointer';
    }
  }, [index, isInteractive, setHover, trigger, completeMission]);

  const handlePointerOut = useCallback((e: any) => {
    if (e.stopPropagation) e.stopPropagation();
    setLocalHover(false);
    if (setHover) setHover(null);
    document.body.style.cursor = 'auto';
  }, [setHover]);

  // SEMANTIC Visual properties - Use NODE_COLORS for consistency
  const onlineColor = '#22c55e';
  const visualColor = isLocked
    ? NODE_COLORS.LOCKED
    : isPerson && peerMeta?.online
      ? onlineColor
      : (NODE_COLORS[vertexType as keyof typeof NODE_COLORS] || vertexColor);
  const opacity = isLocked ? 0.4 : (isEmpty ? 0.5 : 0.9);
  const distort = isLocked ? 0.2 : (isEmpty ? 0.3 : (hovered ? 0.8 : 0.6));

  // Bind to Totem topology for PERSON nodes: match by name/label
  // Use stable label value to avoid dependency issues
  useEffect(() => {
    if (!isPerson || !vertexLabel || vertexLabel === `Vertex ${index}`) return;
    const topology = totem.topology;
    const match = () => {
      const entries = Array.from(topology.entries()) as Array<[string, PeerMetadata]>;
      const found = entries.find(([, meta]) => meta?.name?.toLowerCase() === vertexLabel.toLowerCase());
      if (found) {
        const [, meta] = found;
        setPeerMeta({
          online: true,
          hardware: meta.hardware,
          connectionType: meta.connectionType,
        });
      } else {
        setPeerMeta({ online: false });
      }
    };
    match();
    const handler = () => match();
    topology.observe(handler);
    return () => topology.unobserve(handler);
  }, [vertexLabel, isPerson, index]);

  // All hooks called above - safe to render
  // Config is guaranteed to be defined via useMemo fallback
  return (
    <group position={new Vector3(...position)}>
      {/* THE ORB */}
      <Sphere 
        args={[0.4, 64, 64]} 
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <MeshDistortMaterial
          color={hovered ? '#ffffff' : visualColor}
          emissive={visualColor}
          emissiveIntensity={hovered ? 2.0 : (isLocked ? 0.3 : 1.5)}
          roughness={0}
          metalness={1}
          distort={distort}
          speed={isLocked ? 0.5 : 2 * speedMultiplier}
          transparent
          opacity={opacity}
        />
      </Sphere>

      {/* WIREFRAME */}
      <mesh ref={glowRef}>
        <icosahedronGeometry args={[0.66, 1]} />
        <meshBasicMaterial 
          color={visualColor} 
          wireframe 
          transparent 
          opacity={isLocked ? 0.05 : 0.15} 
        />
      </mesh>

      {/* LOCK ICON for locked nodes */}
      {isLocked && (
        <Html position={[0, 0, 0]} center className="pointer-events-none">
          <div className="text-2xl opacity-60">🔒</div>
        </Html>
      )}

      {/* WORLD PORTAL RING */}
      {isWorld && !isLocked && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.55, 0.02, 16, 64]} />
          <meshBasicMaterial color={vertexColor} transparent opacity={hovered ? 0.8 : 0.4} />
        </mesh>
      )}

      {/* HOVER LABEL - show on orb hover even if not clickable (respect toggle) */}
      {hovered && showHoverCards && (
        <Html 
          position={labelPosition}
          center
          distanceFactor={8}
          className="pointer-events-none select-none"
        >
          <div 
            className="relative px-3 py-2 rounded-xl backdrop-blur-xl whitespace-nowrap transition-all duration-200"
            style={{
              background: isLocked 
                ? 'linear-gradient(135deg, rgba(0,0,0,0.85) 0%, rgba(50,50,50,0.7) 100%)'
                : `linear-gradient(135deg, rgba(0,0,0,0.8) 0%, ${vertexColor}20 50%, rgba(0,0,0,0.6) 100%)`,
              border: `1px solid ${isLocked ? 'rgba(102,102,102,0.5)' : `${vertexColor}60`}`,
              boxShadow: `0 0 24px ${isLocked ? 'rgba(51,51,51,0.4)' : `${vertexColor}40`}, 0 4px 24px rgba(0,0,0,0.6)`,
              transform: 'scale(1.08)',
              transformOrigin: 'center',
            }}
          >
            {/* Type badge */}
            {!isEmpty && !isLocked && (
              <div 
                className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider"
                style={{ background: visualColor, color: '#000' }}
              >
                {isPerson && peerMeta?.online ? 'ONLINE' : vertexType}
              </div>
            )}
            
            {/* LOCKED BADGE */}
            {isLocked && (
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[8px] font-bold bg-red-600/90 text-white uppercase tracking-wider">
                LOCKED
              </div>
            )}
            
            {/* Icon + Label */}
            <div className="flex items-center gap-2 mb-1 mt-1">
              <span className="text-lg">{isLocked ? '🔒' : isPerson && peerMeta?.online ? '🟢' : vertexIcon}</span>
              <span 
                className="text-xs font-black tracking-[0.2em] uppercase"
                style={{ 
                  color: isLocked ? '#aaa' : vertexColor,
                  textShadow: isLocked ? 'none' : `0 0 12px ${vertexColor}90`,
                }}
              >
                {vertexLabel}
              </span>
            </div>
            
            {/* Description / Unlock Cost */}
            {isLocked ? (
              <div className="space-y-1">
                <p className="text-[10px] text-white/60">
                  {props.description || 'Locked module'}
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-white/10">
                  <span className="text-[10px] text-yellow-400">
                    🔓 {props.unlockCost || 0} Hz
                  </span>
                  <span className={`text-[10px] ${totalHz >= (props.unlockCost || 0) ? 'text-green-400' : 'text-red-400'}`}>
                    {totalHz >= (props.unlockCost || 0) ? 'Click to unlock!' : `Need ${(props.unlockCost || 0) - totalHz} more`}
                  </span>
                </div>
              </div>
            ) : (
              <>
                {props.description && (
                  <p className="text-[10px] text-white/75 max-w-[150px] leading-relaxed">{props.description}</p>
                )}
                <div className="flex items-center gap-1.5 mt-1.5 pt-1.5 border-t border-white/10">
                  <div 
                    className="w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ backgroundColor: isPerson && peerMeta?.online ? onlineColor : vertexColor }}
                  />
                  <span className="text-[9px] text-white/60 uppercase tracking-wider">
                    {isPerson
                      ? peerMeta?.online
                        ? `Online · ${peerMeta.connectionType || 'mesh'}`
                        : 'Offline'
                      : isEmpty
                        ? 'Click to configure'
                        : isWorld
                          ? 'Click to enter →'
                          : 'Click to open'}
                  </span>
                </div>
              </>
            )}
          </div>
        </Html>
      )}

      {/* GLOW */}
      <pointLight 
        distance={3} 
        intensity={hovered ? 4 : (isLocked ? 0.3 : 2)} 
        color={visualColor} 
      />
    </group>
  );
}
