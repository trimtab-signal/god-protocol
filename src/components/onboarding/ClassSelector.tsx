'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore, UserClass } from '@/lib/store/userStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { GOD_THEME } from '@/lib/theme/tokens';

/**
 * CLASS SELECTOR - The Assessment
 * 
 * CRITICAL CHECKS:
 * 1. Must be INSIDE the mesh (isInside === true)
 * 2. Must have a userId (Genesis complete)
 * 3. Must NOT have a userClass yet
 * 
 * This component ONLY renders when all conditions are met.
 * Otherwise it returns null (invisible).
 * 
 * THE RITUAL:
 * - Operator → Green (Success) - "I want to play"
 * - Artificer → Yellow (Warning) - "I want to build"
 * - Architect → Cyan (Primary) - "I want to organize"
 */

interface ClassOption {
  id: UserClass;
  icon: string;
  title: string;
  subtitle: string;
  description: string;
}

const CLASS_OPTIONS: ClassOption[] = [
  {
    id: 'OPERATOR',
    icon: '🎮',
    title: 'OPERATOR',
    subtitle: 'The Pilot',
    description: 'I want to play, explore, and keep the lights green.',
  },
  {
    id: 'ARTIFICER',
    icon: '⚒️',
    title: 'ARTIFICER',
    subtitle: 'The Builder',
    description: 'I want to build modules and engineer systems.',
  },
  {
    id: 'ARCHITECT',
    icon: '🏛️',
    title: 'ARCHITECT',
    subtitle: 'The Strategist',
    description: 'I want to design the network, govern the mesh, and plan the future.',
  },
];

interface ClassSelectorProps {
  onSelect?: (userClass: UserClass) => void;
  standalone?: boolean; // If true, renders without checks (for page use)
}

export function ClassSelector({ onSelect, standalone = false }: ClassSelectorProps) {
  const { trigger } = useHaptics();
  const { userId, userClass, setUserClass, selectClass, completeOnboarding } = useUserStore();
  const { isInside } = useSceneStore();

  // ═══════════════════════════════════════════════════════════════════
  // CRITICAL CHECK: Only show if conditions are met
  // ═══════════════════════════════════════════════════════════════════
  if (!standalone) {
    // Must be inside mesh
    if (!isInside) return null;
    
    // Must have userId (Genesis complete)
    if (!userId) return null;
    
    // Must NOT have userClass yet
    if (userClass) return null;
  }

  const handleSelect = (selectedClass: UserClass) => {
    trigger('success');
    
    // Update store
    setUserClass(selectedClass);
    selectClass();
    completeOnboarding();
    
    // Callback
    onSelect?.(selectedClass);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-void/95 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="max-w-4xl mx-auto px-4"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-6xl mb-4"
            >
              ⚡
            </motion.div>
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-3xl font-black text-primary mb-2"
            >
              IDENTITY DETECTED
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-text-muted uppercase tracking-wider text-sm"
            >
              Select Your Operator Class
            </motion.p>
            
            {/* User ID display */}
            {userId && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-text-dim text-xs font-mono mt-4"
              >
                NODE: {userId}
              </motion.p>
            )}
          </div>

          {/* Class Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {CLASS_OPTIONS.map((option, index) => {
              // Semantic border colors
              const borderClass = {
                OPERATOR: 'border-success/30 hover:border-success hover:bg-success/10',
                ARTIFICER: 'border-warning/30 hover:border-warning hover:bg-warning/10',
                ARCHITECT: 'border-primary/30 hover:border-primary hover:bg-primary/10',
              }[option.id];

              const textColorClass = {
                OPERATOR: 'text-success',
                ARTIFICER: 'text-warning',
                ARCHITECT: 'text-primary',
              }[option.id];

              return (
                <motion.button
                  key={option.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  onClick={() => handleSelect(option.id)}
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    p-6 rounded-xl
                    bg-surface/80 backdrop-blur-sm
                    border-2 ${borderClass}
                    transition-all duration-300
                    text-left
                    group
                  `}
                >
                  {/* Icon */}
                  <div className="text-5xl mb-3 transition-transform group-hover:scale-110">
                    {option.icon}
                  </div>

                  {/* Title */}
                  <h2 className={`text-xl font-bold mb-1 ${textColorClass}`}>
                    {option.title}
                  </h2>

                  {/* Subtitle */}
                  <p className="text-text-main font-medium text-sm mb-3">
                    {option.subtitle}
                  </p>

                  {/* Description */}
                  <p className="text-text-muted text-xs leading-relaxed">
                    {option.description}
                  </p>

                  {/* Hover indicator */}
                  <div className={`mt-4 text-xs ${textColorClass} opacity-0 group-hover:opacity-100 transition-opacity`}>
                    Click to select →
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Info Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center"
          >
            <p className="text-text-dim text-xs">
              This affects tutorial language and complexity.
              <br />
              You can change this later in settings.
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}




