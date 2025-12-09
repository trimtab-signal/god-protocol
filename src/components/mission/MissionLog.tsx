'use client';

import { useGameStore } from '@/lib/store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * MISSION LOG - HOLOGRAPHIC PROJECTION
 * 
 * Displays available missions as a holographic overlay.
 * Child-friendly mission system.
 */
export function MissionLog() {
  const { missions, completeMission } = useGameStore();
  const availableMissions = missions.filter(m => m.status === 'AVAILABLE');
  
  return (
    <div className="
      relative
      w-80
      bg-black/90 border-2 border-cyan-500/50
      rounded-lg p-4
      backdrop-blur-sm
    ">
      <h3 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
        <span className="text-2xl">📡</span>
        MISSION CONTROL
      </h3>
      
      {availableMissions.length === 0 ? (
        <div className="text-cyan-500/50 text-sm py-4 text-center">
          No missions available
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {availableMissions.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                onComplete={() => completeMission(mission.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

import type { Mission } from '@/lib/types/game';

interface MissionCardProps {
  mission: Mission;
  onComplete: () => void;
}

function MissionCard({ mission, onComplete }: MissionCardProps) {
  const getIcon = () => {
    switch (mission.type) {
      case 'MORNING_PULSE':
        return '🌅';
      case 'JITTERBUG':
        return '⚡';
      case 'SYNC':
        return '🔗';
      default:
        return '📋';
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="
        p-3
        bg-cyan-500/10 border border-cyan-500/30
        rounded
        hover:border-cyan-500
        transition-all
      "
    >
      <div className="flex items-start gap-3">
        <div className="text-2xl">{getIcon()}</div>
        
        <div className="flex-1">
          <h4 className="text-cyan-400 font-bold mb-1">
            {mission.title}
          </h4>
          <p className="text-cyan-500 text-sm mb-2">
            {mission.description}
          </p>
          
          <div className="flex items-center justify-between">
            <span className="text-cyan-400 font-mono text-sm">
              +{mission.reward} Hz
            </span>
            
            {mission.status === 'AVAILABLE' && (
              <button
                onClick={onComplete}
                className="
                  px-3 py-1
                  bg-cyan-500 text-black
                  rounded
                  text-xs font-bold
                  hover:bg-cyan-400
                  transition-colors
                  min-h-[32px]
                "
              >
                COMPLETE
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

