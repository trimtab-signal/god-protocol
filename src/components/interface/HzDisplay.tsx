'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorldStore } from '@/lib/store/worldStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { usePathname } from 'next/navigation';

/**
 * HZ DISPLAY - Currency & Mission Panel
 * 
 * Shows current Hz balance and available missions.
 * Click to expand and see mission details.
 */
export function HzDisplay() {
  const pathname = usePathname();
  const { isInside } = useSceneStore();
  const { totalHz, missions, completeMission, getAvailableMissions } = useWorldStore();
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Show on home page AND world pages when inside
  const isWorldPage = pathname.startsWith('/world/');
  const isHomePage = pathname === '/';
  
  if (!isInside || (!isHomePage && !isWorldPage)) return null;
  
  const availableMissions = getAvailableMissions();
  const completedCount = missions.filter(m => m.isCompleted).length;
  
  return (
    <div className="fixed bottom-4 left-4 z-controls">
      {/* Hz Balance Button */}
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        className="
          flex items-center gap-2
          px-4 py-2
          bg-glass backdrop-blur-glass-xl
          border-2 border-primary/50
          rounded-full
          text-primary font-black font-mono
          hover:border-primary/70 hover:bg-glass-heavy
          transition-all
        "
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <span className="text-lg">⚡</span>
        <span className="text-sm tracking-wider">{totalHz} Hz</span>
        {availableMissions.length > 0 && (
          <span className="w-5 h-5 bg-yellow-500 text-void text-[10px] font-black rounded-full flex items-center justify-center">
            {availableMissions.length}
          </span>
        )}
      </motion.button>
      
      {/* Expanded Mission Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="
              absolute bottom-14 left-0
              w-72
              bg-glass backdrop-blur-glass-xl
              border-2 border-primary/50
              rounded-xl
              shadow-xl
              overflow-hidden
            "
          >
            {/* Header */}
            <div className="px-4 py-3 bg-primary/10 border-b border-primary/20">
              <div className="flex items-center justify-between">
                <h3 className="text-primary font-black tracking-wider text-sm">MISSIONS</h3>
                <span className="text-[10px] text-text-muted">
                  {completedCount}/{missions.length} Complete
                </span>
              </div>
            </div>
            
            {/* Mission List */}
            <div className="max-h-60 overflow-y-auto p-2 space-y-2">
              {missions.map((mission) => (
                <div
                  key={mission.id}
                  className={`
                    p-3 rounded-lg
                    ${mission.isCompleted 
                      ? 'bg-success/10 border border-success/20' 
                      : mission.isAvailable 
                        ? 'bg-glass-light backdrop-blur-glass-md border border-primary/30 hover:border-primary/50'
                        : 'bg-glass-light/50 border border-border-base/30 opacity-50'
                    }
                    transition-all
                  `}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h4 className={`text-xs font-bold ${mission.isCompleted ? 'text-success' : 'text-text-main'}`}>
                        {mission.isCompleted && '✓ '}{mission.title}
                      </h4>
                      <p className="text-[10px] text-text-muted mt-0.5 line-clamp-2">
                        {mission.description}
                      </p>
                    </div>
                    {!mission.isCompleted && mission.reward > 0 && (
                      <span className="text-[10px] text-yellow-400 font-bold whitespace-nowrap">
                        +{mission.reward} Hz
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Welcome Bonus */}
            {!missions.find(m => m.id === 'mission-welcome')?.isCompleted && (
              <div className="p-3 border-t border-border-base">
                <button
                  onClick={() => completeMission('mission-welcome')}
                  className="
                    w-full py-2 px-4
                    bg-gradient-to-r from-yellow-500 to-orange-500
                    text-void font-black text-xs
                    rounded-lg
                    hover:opacity-90 transition-opacity
                  "
                >
                  🎁 Claim Welcome Bonus (+50 Hz)
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}




