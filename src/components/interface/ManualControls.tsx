'use client';

import { useSceneStore } from '@/lib/store/sceneStore';
import { useAppStore } from '@/lib/store/appStore';
import { motion } from 'framer-motion';

export function ManualControls() {
  const { adjustZoom, controlMode, setControlMode, isControlEnabled, toggleControl } = useSceneStore();
  const { zoomStep } = useAppStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-1.5 bg-surface/90 backdrop-blur-xl border border-border-base rounded-full px-2 py-1 shadow-lg pointer-events-auto"
    >
      <button
        onClick={() => adjustZoom(zoomStep)}
        className="px-2.5 py-1 text-xs rounded-full bg-surface-dim hover:bg-surface text-text-main transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-black"
        title="Zoom Out"
        aria-label="Zoom out"
      >
        −
      </button>
      <button
        onClick={() => adjustZoom(-zoomStep)}
        className="px-2.5 py-1 text-xs rounded-full bg-surface-dim hover:bg-surface text-text-main transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-black"
        title="Zoom In"
        aria-label="Zoom in"
      >
        +
      </button>
      <button
        onClick={toggleControl}
        className="px-2.5 py-1 text-xs rounded-full bg-surface-dim hover:bg-surface text-text-main transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-black"
        title="Toggle advanced camera controls"
        aria-label={`Camera control: ${isControlEnabled ? 'Trackball' : 'Orbit'}`}
      >
        {isControlEnabled ? 'Trackball' : 'Orbit'}
      </button>
      <button
        onClick={() => setControlMode(controlMode === 'INTERFACE' ? 'SCENE' : 'INTERFACE')}
        className="px-2.5 py-1 text-xs rounded-full bg-surface-dim hover:bg-surface text-text-main transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-black"
        title="Toggle control mode"
        aria-label={`Control mode: ${controlMode === 'INTERFACE' ? 'Interface' : 'Scene'}`}
      >
        {controlMode === 'INTERFACE' ? 'Scene' : 'UI'}
      </button>
    </motion.div>
  );
}


