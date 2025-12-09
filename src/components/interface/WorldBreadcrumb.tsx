'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, usePathname } from 'next/navigation';
import { useWorldStore, LOBBY_ID } from '@/lib/store/worldStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { useState } from 'react';

/**
 * WORLD BREADCRUMB - Smart Navigation Trail
 * 
 * Shows the fractal path: LOBBY > FAMILY > MOM
 * Click any crumb to navigate directly to that world.
 * Also shows BACK button in cluster/supercluster views.
 */
export function WorldBreadcrumb() {
  const router = useRouter();
  const pathname = usePathname();
  const { getWorldPath, getCurrentWorld, navigateToWorld, navigateToLobby } = useWorldStore();
  const { isInside, currentLevel, setFractalLevel } = useSceneStore();
  const { trigger } = useHaptics();
  const [open, setOpen] = useState(false);
  
  const worldPath = getWorldPath();
  const currentWorld = getCurrentWorld();
  
  // Only show when inside
  if (!isInside) return null;
  
  // Don't show on non-home pages (they have their own nav)
  if (pathname !== '/' && !pathname.startsWith('/world/')) return null;
  
  // CLUSTER/SUPERCLUSTER VIEW: Show back button even at lobby
  // currentLevel: 1 = single tetrahedron, 2 = cluster (4), 3 = supercluster (16)
  if (currentLevel > 1 && (!currentWorld || currentWorld.id === LOBBY_ID)) {
    return (
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-3 left-3 z-overlay"
      >
          <button
            onClick={() => {
              trigger('medium');
              console.log('🔙 Zooming back');
              if (currentLevel === 3) {
                setFractalLevel(2);
              } else {
                setFractalLevel(1);
              }
            }}
            className="flex items-center gap-2 bg-surface/90 backdrop-blur-xl rounded-xl px-4 py-2 border border-cyan-500/30 hover:border-cyan-400 hover:bg-cyan-500/10 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:ring-offset-2 focus:ring-offset-black"
            aria-label={currentLevel === 3 ? 'Back to cluster' : 'Back to lobby'}
          >
          <span className="text-lg">⬅️</span>
          <div className="flex flex-col items-start">
            <span className="text-xs font-bold text-cyan-400 tracking-[0.2em] uppercase">
              {currentLevel === 3 ? 'BACK TO CLUSTER' : 'BACK TO LOBBY'}
            </span>
            <span className="text-[9px] text-text-dim uppercase tracking-wider">
              {currentLevel === 3 ? '4 Tetrahedrons' : 'Single Tetrahedron'}
            </span>
          </div>
        </button>
      </motion.div>
    );
  }
  
  // Only show breadcrumb path if we're deeper than lobby  
  if (!currentWorld || (worldPath.length <= 1 && currentWorld.id === LOBBY_ID)) return null;
  
  // Deduplicate path (remove consecutive duplicates)
  const uniquePath = worldPath.filter((world, i) => 
    i === 0 || world.id !== worldPath[i - 1].id
  );
  
  const handleNavigate = (world: typeof worldPath[0], index: number) => {
    trigger('medium');
    
    if (world.id === LOBBY_ID) {
      // Go to lobby
      console.log('🏠 Navigating to LOBBY');
      navigateToLobby();
      setFractalLevel(1); // Show single tetrahedron
      router.push('/');
    } else {
      // Go to specific world
      console.log(`🌍 Navigating to: ${world.name}`);
      navigateToWorld(world.id);
      setFractalLevel(1); // Show single tetrahedron for that world
      router.push(`/world/${world.id}`);
    }
  };
  
  const active = uniquePath[uniquePath.length - 1];

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-3 left-3 z-overlay"
    >
      <button
        onClick={() => { trigger('light'); setOpen((v) => !v); }}
        className="flex items-center gap-2 bg-surface/90 backdrop-blur-xl rounded-full px-3 py-2 border border-border-base hover:border-primary/60 hover:shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-black"
        aria-label="Open world navigation"
        aria-expanded={open}
      >
        <span className="text-sm">🌐</span>
        <div className="flex flex-col items-start leading-tight">
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Community</span>
          <span className="text-[11px] text-text-main font-semibold tracking-wide">
            {active?.name || 'Lobby'} {currentWorld.depth ? `· Depth ${currentWorld.depth}` : ''}
          </span>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="mt-2 w-72 bg-surface/95 backdrop-blur-xl border border-border-base rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex flex-col divide-y divide-border-base">
              {uniquePath.map((world, i) => {
                const isActive = i === uniquePath.length - 1;
                return (
                  <button
                    key={`${world.id}-${i}`}
                    onClick={() => handleNavigate(world, i)}
                    disabled={isActive}
                    className={`flex items-center gap-3 px-3 py-2 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                      isActive
                        ? 'bg-primary/10 text-primary cursor-default'
                        : 'hover:bg-surface-dim text-text-main focus:bg-surface-dim'
                    }`}
                    aria-label={`Navigate to ${world.name}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="text-lg">{world.icon}</span>
                    <div className="flex flex-col leading-tight">
                      <span className="text-sm font-bold">{world.name}</span>
                      <span className="text-[11px] text-text-dim">Depth {world.depth ?? 0}</span>
                    </div>
                    {isActive && (
                      <span className="ml-auto text-[10px] uppercase tracking-[0.2em] text-primary">
                        Current
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}



