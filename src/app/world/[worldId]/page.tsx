'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useWorldStore } from '@/lib/store/worldStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { motion } from 'framer-motion';

/**
 * WORLD PAGE - Dynamic Fractal Navigation
 * 
 * Each world is a tetrahedron context.
 * The 3D scene automatically renders based on the current world.
 * This page provides navigation UI only.
 */
export default function WorldPage() {
  const params = useParams();
  const router = useRouter();
  const worldId = params.worldId as string;
  
  const { 
    getWorld, 
    navigateToWorld, 
    navigateBack,
    getWorldPath,
  } = useWorldStore();
  
  const { isInside, enterMesh } = useSceneStore();
  
  const world = getWorld(worldId);
  const worldPath = getWorldPath();
  
  // Navigate to this world on mount
  useEffect(() => {
    if (worldId && world) {
      console.log(`[WorldPage] Entering world: ${world.name} (${worldId})`);
      navigateToWorld(worldId);
      
      // Ensure we're in the mesh
      if (!isInside) {
        enterMesh();
      }
      
      // Reset to Level 1 view (Pod, not Cluster)
      useSceneStore.getState().setFractalLevel(1);
    }
  }, [worldId, world, navigateToWorld, isInside, enterMesh]);
  
  // If world doesn't exist, redirect to home
  useEffect(() => {
    if (!world && worldId !== 'lobby') {
      console.error(`[WorldPage] World not found: ${worldId}`);
      router.push('/');
    }
  }, [world, worldId, router]);
  
  if (!world) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="text-6xl mb-4">🌀</div>
          <p className="text-text-muted">Loading world...</p>
        </motion.div>
      </div>
    );
  }
  
  return (
    <>
      {/* WORLD BREADCRUMB - Top Left */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-3 left-3 z-overlay"
      >
        <div className="flex items-center gap-1 bg-surface/80 backdrop-blur-md rounded-lg px-3 py-2 border border-border-base">
          {worldPath.map((w, i) => (
            <div key={w.id} className="flex items-center">
              {i > 0 && <span className="text-text-dim mx-1">›</span>}
              <button
                onClick={() => {
                  if (w.id === 'lobby') {
                    router.push('/');
                  } else {
                    router.push(`/world/${w.id}`);
                  }
                }}
                className={`
                  flex items-center gap-1 px-2 py-0.5 rounded
                  transition-colors
                  ${i === worldPath.length - 1 
                    ? 'bg-primary/20 text-primary' 
                    : 'text-text-muted hover:text-text-main hover:bg-surface-dim'
                  }
                `}
              >
                <span>{w.icon}</span>
                <span className="text-xs font-bold tracking-wider">{w.name}</span>
              </button>
            </div>
          ))}
        </div>
      </motion.div>
      
      {/* BACK BUTTON */}
      <motion.button
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        onClick={() => {
          console.log(`[WorldPage] Navigating back from: ${world.name}`);
          navigateBack();
          
          if (world.parentWorldId === 'lobby' || !world.parentWorldId) {
            // Return to lobby - go to Cluster view first
            useSceneStore.getState().setFractalLevel(2);
            router.push('/');
          } else {
            // Go to parent world
            router.push(`/world/${world.parentWorldId}`);
          }
        }}
        className="
          fixed bottom-6 left-6 z-overlay
          flex items-center gap-2
          px-4 py-2
          bg-surface/80 backdrop-blur-md
          border border-border-base
          rounded-full
          text-text-muted hover:text-text-main
          hover:border-primary/50
          transition-all
        "
      >
        <span>←</span>
        <span className="text-xs font-bold tracking-wider">BACK</span>
      </motion.button>
      
      {/* WORLD INFO - Bottom Center */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-overlay"
      >
        <div 
          className="
            flex items-center gap-3
            px-4 py-2
            bg-surface/60 backdrop-blur-xl
            border rounded-xl
            shadow-lg
          "
          style={{ 
            borderColor: `${world.color}40`,
            boxShadow: `0 0 30px ${world.color}20` 
          }}
        >
          <span className="text-2xl">{world.icon}</span>
          <div>
            <h2 
              className="text-sm font-black tracking-wider"
              style={{ color: world.color }}
            >
              {world.name}
            </h2>
            {world.description && (
              <p className="text-[10px] text-text-muted">{world.description}</p>
            )}
          </div>
          <div className="ml-2 pl-2 border-l border-border-base">
            <span className="text-[10px] text-text-dim">DEPTH</span>
            <p className="text-lg font-black text-primary">{world.depth}</p>
          </div>
        </div>
      </motion.div>
    </>
  );
}




