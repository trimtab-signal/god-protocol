'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/lib/store/gameStore';
import { LEVELS } from '@/lib/types/game';

/**
 * LEVEL UP - RANK PROGRESSION ANIMATION
 * 
 * Shows when user advances to a new rank.
 * Camera zooms out to show larger grid.
 */
export function LevelUp() {
  const { rank } = useGameStore();
  const [showAnimation, setShowAnimation] = useState(false);
  const [previousRank, setPreviousRank] = useState<typeof rank>('SPARK');
  
  useEffect(() => {
    // Check if rank changed
    if (rank !== previousRank && rank !== 'SPARK') {
      setShowAnimation(true);
      setPreviousRank(rank);
      
      // Hide after animation
      setTimeout(() => {
        setShowAnimation(false);
      }, 3000);
    }
  }, [rank, previousRank]);
  
  if (!showAnimation) return null;
  
  const levelConfig = LEVELS[rank];
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="
          fixed inset-0 z-dialog
          bg-black/90
          flex items-center justify-center
        "
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-6"
        >
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 360, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
            className="text-8xl"
          >
            ⭐
          </motion.div>
          
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-5xl font-bold"
            style={{ color: levelConfig.color }}
          >
            LEVEL UP
          </motion.h1>
          
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold text-cyan-400"
          >
            {levelConfig.description}
          </motion.h2>
          
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-cyan-500 text-lg"
          >
            You are now a {rank}
          </motion.p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

