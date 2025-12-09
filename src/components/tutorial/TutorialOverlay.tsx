'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/lib/store/appStore';

type Step = {
  id: string;
  title: string;
  content: string;
  action?: string;
};

const STEPS: Step[] = [
  {
    id: 'voltage',
    title: 'Your Voltage (Hz)',
    content: "This is your crew's total energy. Complete missions to earn more.",
    action: 'Next',
  },
  {
    id: 'missions',
    title: 'Daily Missions',
    content: 'Shared tasks that anyone can complete. Earn Hz together.',
    action: 'Next',
  },
  {
    id: 'sync',
    title: 'Connect with Crew',
    content: 'Use Totem, QR, or manual entry. No servers, no tracking.',
    action: 'Finish',
  },
];

export function TutorialOverlay() {
  const { hasCompletedTutorial, tutorialEnabled, completeTutorial } = useAppStore();
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!hasCompletedTutorial && tutorialEnabled) {
      setActive(true);
    }
  }, [hasCompletedTutorial, tutorialEnabled]);

  if (!active) return null;

  const current = STEPS[step];
  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      completeTutorial();
      setActive(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="tutorial-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] pointer-events-none"
      >
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-auto max-w-lg w-full mx-auto mt-24 bg-surface/90 border border-border-base rounded-2xl p-4 shadow-2xl text-text-main"
        >
          <div className="flex justify-between items-start mb-2">
            <div className="text-xs uppercase tracking-[0.3em] text-text-muted">
              Guided Tour
            </div>
            <div className="text-xs text-text-dim">
              Step {step + 1} of {STEPS.length}
            </div>
          </div>
          <h3 className="text-lg font-bold mb-2">{current.title}</h3>
          <p className="text-sm text-text-muted mb-4">{current.content}</p>
          <div className="flex justify-end gap-2">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="px-3 py-2 rounded-lg border border-border-base text-xs text-text-muted hover:text-text-main"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-4 py-2 rounded-lg bg-primary/20 border border-primary/50 text-primary text-sm font-bold hover:bg-primary/30 transition"
            >
              {current.action || 'Next'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}


