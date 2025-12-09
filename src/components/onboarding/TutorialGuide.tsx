'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useOnboardingStore, UserClass } from '@/lib/store/onboardingStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * TUTORIAL GUIDE - Adaptive Voice
 * 
 * Watches user state and provides context-aware guidance.
 * Language adapts based on user class (Operator/Artificer/Architect).
 */

interface TutorialMessage {
  step: number;
  trigger: 'path' | 'state' | 'action';
  condition: (state: any) => boolean;
  messages: {
    OPERATOR: string;
    ARTIFICER: string;
    ARCHITECT: string;
  };
}

const TUTORIAL_MESSAGES: TutorialMessage[] = [
  {
    step: 0,
    trigger: 'state',
    condition: (state) => state.isInside && !state.classSelected,
    messages: {
      OPERATOR: '👋 Welcome! Let me show you around...',
      ARTIFICER: '🔧 System initialized. Beginning orientation...',
      ARCHITECT: '⚡ Core online. Awaiting configuration...',
    },
  },
  {
    step: 1,
    trigger: 'state',
    condition: (state) => state.isInside && state.classSelected && state.pathname === '/dashboard',
    messages: {
      OPERATOR: '🎯 See those gray spheres? Those are your ship\'s systems. Click one to install something!',
      ARTIFICER: '🔨 Empty node slots detected. Select a vertex to begin fabrication.',
      ARCHITECT: '📐 Four vertices available. Populate nodes to establish operational capacity.',
    },
  },
  {
    step: 2,
    trigger: 'path',
    condition: (state) => state.pathname === '/workbench',
    messages: {
      OPERATOR: '⚡ Nice! Now pick a module and drag it to the grid. Try the Dashboard first!',
      ARTIFICER: '🔧 Workbench active. Select components from the parts bin and assemble.',
      ARCHITECT: '📋 Module library loaded. Deploy resources to vertices as needed.',
    },
  },
  {
    step: 3,
    trigger: 'state',
    condition: (state) => state.hasActiveModule,
    messages: {
      OPERATOR: '🎉 Awesome! You just installed your first system! Click another gray sphere to add more.',
      ARTIFICER: '✅ Module deployed successfully. Continue populating remaining slots.',
      ARCHITECT: '✓ Vertex activated. Expand network capacity by deploying to additional nodes.',
    },
  },
  {
    step: 4,
    trigger: 'state',
    condition: (state) => state.allNodesPopulated,
    messages: {
      OPERATOR: '🌟 All systems online! Now click the big glowing center to see your cluster!',
      ARTIFICER: '⚡ All vertices operational. Access resonance core for network view.',
      ARCHITECT: '🎯 Local tetrahedron complete. Initiate cluster-level operations via hub.',
    },
  },
];

export function TutorialGuide() {
  const { userClass, classSelected, tutorialStep, tutorialComplete, showTutorial, setTutorialStep, setShowTutorial } = useOnboardingStore();
  const { isInside } = useSceneStore();
  const pathname = usePathname();
  const [currentMessage, setCurrentMessage] = useState<string | null>(null);

  useEffect(() => {
    // Don't show tutorial if completed or disabled
    if (tutorialComplete || !showTutorial || !classSelected || !userClass) {
      setCurrentMessage(null);
      return;
    }

    // Check each tutorial message for triggers
    const state = {
      isInside,
      classSelected,
      pathname,
      hasActiveModule: false, // TODO: Connect to actual module state
      allNodesPopulated: false, // TODO: Connect to actual node state
    };

    for (const message of TUTORIAL_MESSAGES) {
      if (message.step === tutorialStep && message.condition(state)) {
        setCurrentMessage(message.messages[userClass]);
        break;
      }
    }
  }, [isInside, pathname, classSelected, userClass, tutorialStep, tutorialComplete, showTutorial]);

  // Auto-advance tutorial steps
  useEffect(() => {
    if (!currentMessage || tutorialComplete || !showTutorial) return;

    // Auto-advance after message is shown
    const timer = setTimeout(() => {
      setTutorialStep(tutorialStep + 1);
    }, 8000); // 8 seconds per message

    return () => clearTimeout(timer);
  }, [currentMessage, tutorialStep, tutorialComplete, showTutorial, setTutorialStep]);

  const handleDismiss = () => {
    setShowTutorial(false);
  };

  if (!currentMessage || !showTutorial) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed bottom-20 left-1/2 -translate-x-1/2 z-overlay max-w-2xl mx-auto px-4"
      >
        <div className="
          bg-surface/95 backdrop-blur-md
          border border-primary/50
          rounded-xl
          p-4
          shadow-glow-primary
          flex items-start gap-3
        ">
          {/* Robot Icon */}
          <div className="text-2xl shrink-0 animate-pulse">
            🤖
          </div>

          {/* Message */}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-text-main leading-relaxed">
              {currentMessage}
            </p>
          </div>

          {/* Dismiss Button */}
          <button
            onClick={handleDismiss}
            className="
              shrink-0
              w-6 h-6
              rounded
              bg-surface-dim
              hover:bg-alert/20
              border border-border-base
              hover:border-alert
              text-text-dim
              hover:text-alert
              transition-all
              text-xs
              flex items-center justify-center
            "
            aria-label="Dismiss tutorial"
          >
            ×
          </button>
        </div>

        {/* Progress Indicator */}
        <div className="mt-2 flex justify-center gap-1">
          {TUTORIAL_MESSAGES.map((_, index) => (
            <div
              key={index}
              className={`
                w-2 h-2 rounded-full transition-all
                ${index <= tutorialStep ? 'bg-primary' : 'bg-surface-dim'}
              `}
            />
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}




