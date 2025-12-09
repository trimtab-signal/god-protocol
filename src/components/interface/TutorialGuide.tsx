'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useUserStore } from '@/lib/store/userStore';
import { useWorldStore } from '@/lib/store/worldStore';

/**
 * TUTORIAL GUIDE - Contextual Assistance
 * 
 * Provides class-appropriate guidance based on user's current state.
 * Uses semantic styling from tokens.ts:
 * - bg-surface → Card background
 * - border-primary → Brand accent
 * - text-text-main → Primary text
 * 
 * "The system must be perfectly predictable."
 */

// THE SCRIPT - Tailored to each class
const SCRIPTS = {
  OPERATOR: {
    start:
      "Welcome, Operator. This path is approachable for any age or skill: keep the mesh alive by staying local and present. Start by powering a node—no cloud allowed.",
    empty:
      "Gray vertices are offline. Click one to bring it online, verify K₄ stays at four peers, and keep signaling LAN-only. This is the easiest path—perfect for new or younger pilots.",
    hub:
      "Core engaged. Watch presence: four nodes max, secrets rotating, no external IPs. Steward uptime with simple checks anyone can learn.",
    cluster:
      "Cluster view: maintain stability. Rotate secrets on cadence, reject a 5th link, and verify peers remain local. Stay steady and simple.",
  },
  ARTIFICER: {
    start:
      "Greetings, Artificer. This is for builders who like to tinker—mid-level skill, curious minds. You energize and heal the system. First task: initialize a vertex and observe sync latency.",
    empty:
      "Unpowered vertices detected. Bring one online and watch CRDT convergence; test offline/online merge when ready. Experiment safely—perfect for intermediate learners.",
    hub:
      "Hub online. Monitor secret rotation and reconnection speed. Keep the mesh snappy; trim anything that drifts. Good for analytical problem-solvers.",
    cluster:
      "Cluster view: stress-test. Drop/rejoin a peer, confirm rapid convergence, and ensure sync stays local-only. Tune performance like an engineer.",
  },
  ARCHITECT: {
    start:
      "Architect, you shape the mesh. This is the most advanced path—system thinkers and strategists. The K₄ graph is empty—instantiate a node and enforce the tetrahedron limit.",
    empty:
      "Topology incomplete. Activate a vertex, confirm it joins within K₄, and that signaling endpoints are private. Design with rigor; this is for high skill and patience.",
    hub:
      "Core hub active. Audit topology: four nodes, no hubs, no cloud. Validate schema (stats, missions, topology) converges. Think like a systems architect.",
    cluster:
      "Cluster topology mapped. Extend with discipline: keep every link local, every peer within K₄, and schema consistent. This is the expert lane.",
  },
};

export function TutorialGuide() {
  const { userClass } = useUserStore();
  const { isInside, currentLevel } = useSceneStore();
  const { getCurrentWorld } = useWorldStore();
  const [dismissed, setDismissed] = useState(false);
  const [step, setStep] = useState(0);
  
  const currentWorld = getCurrentWorld();
  const hasEmptyNodes = currentWorld?.nodes.some(n => n.type === 'EMPTY') ?? true;
  
  // Check if tutorial has been seen (MUST be before any conditional returns)
  useEffect(() => {
    const seen = localStorage.getItem('god-tutorial-seen');
    if (seen) setDismissed(true);
  }, []);
  
  // Auto-advance when conditions change
  useEffect(() => {
    if (!hasEmptyNodes && step === 0) {
      setStep(1);
    }
  }, [hasEmptyNodes, step]);
  
  // Determine current message based on state
  const classKey = (userClass || 'OPERATOR') as keyof typeof SCRIPTS;
  const scripts = SCRIPTS[classKey];
  
  let currentText = "";
  
  if (!isInside) {
    currentText = ""; // No tutorial outside mesh
  } else if (step === 0 && hasEmptyNodes) {
    currentText = scripts.start;
  } else if (step === 0 && !hasEmptyNodes) {
    currentText = scripts.hub;
  } else if (currentLevel === 2) {
    currentText = scripts.cluster;
  }
  
  // Don't render if no message or dismissed
  if (!currentText || dismissed) return null;
  
  const handleDismiss = () => {
    localStorage.setItem('god-tutorial-seen', 'true');
    setDismissed(true);
  };
  
  return (
    <AnimatePresence>
      <div className="fixed bottom-32 left-1/2 -translate-x-1/2 pointer-events-none z-overlay w-full max-w-md px-4">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          className="
            bg-surface/95 backdrop-blur-md
            border border-primary/50 
            p-4 rounded-xl 
            shadow-glow-primary
            pointer-events-auto
          "
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl animate-pulse shrink-0">🤖</span>
            <div className="flex-1 min-w-0">
              <p className="text-primary font-bold text-xs tracking-widest mb-1">
                SYSTEM GUIDE
              </p>
              <p className="text-text-main text-sm">
                {currentText}
              </p>
            </div>
            <button 
              onClick={handleDismiss}
              className="text-text-dim hover:text-text-main text-xs shrink-0"
            >
              ✕
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}



