'use client';

import { motion } from 'framer-motion';
import { useWyeDeltaStore, getStateDescription } from '@/lib/phenix/wyedelta';

/**
 * LOAD METER
 * 
 * Visualizes the WYE-DELTA load impedance state.
 * Shows emotional amperage with state-appropriate colors and animations.
 * 
 * States:
 * - WYE_IDLE: Green breathing animation
 * - TRANSITION: Amber solid
 * - DELTA_RUN: Orange pulse
 * - CRITICAL_TRIP: Red strobe
 */
export function LoadMeter() {
  const {
    connected,
    currentLoad,
    targetLoad,
    systemState,
    stateColor,
    stateGlow,
    stateLabel,
    batteryLevel,
    meshNodes,
    connect,
  } = useWyeDeltaStore();
  
  const description = getStateDescription(systemState);
  
  // Not connected - show connect prompt
  if (!connected) {
    return (
      <div className="p-lg bg-surface border border-border-base rounded-xl">
        <div className="text-center mb-lg">
          <div className="text-6xl mb-md">⚡</div>
          <h3 className="text-xl font-bold text-text-main mb-sm">
            Phenix Navigator
          </h3>
          <p className="text-sm text-text-muted mb-lg">
            Connect via USB to monitor load impedance
          </p>
        </div>
        
        <button
          onClick={connect}
          className="
            w-full px-md py-lg
            bg-primary hover:bg-primary/80
            text-void font-bold
            rounded-lg
            transition-colors
          "
        >
          Connect USB Serial
        </button>
      </div>
    );
  }
  
  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="
        p-lg
        bg-surface/95 backdrop-blur-md
        border-2 rounded-xl
        transition-all duration-normal
      "
      style={{
        borderColor: stateColor,
        boxShadow: `0 0 30px ${stateGlow}`,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-lg">
        <div>
          <h3 className="text-2xl font-black text-text-main">
            Load Impedance
          </h3>
          <p className="text-sm text-text-muted">
            Emotional Amperage Monitor
          </p>
        </div>
        
        <div
          className="px-md py-sm rounded-lg text-xs font-bold"
          style={{
            backgroundColor: stateColor + '30',
            color: stateColor,
            border: `2px solid ${stateColor}`,
          }}
        >
          {stateLabel}
        </div>
      </div>
      
      {/* Current load display */}
      <div className="mb-lg">
        <div className="flex items-end justify-center mb-md">
          <motion.div
            className="text-7xl font-black"
            style={{ color: stateColor }}
            animate={{
              scale: systemState === 'CRITICAL_TRIP' ? [1, 1.05, 1] : 1,
            }}
            transition={{
              repeat: systemState === 'CRITICAL_TRIP' ? Infinity : 0,
              duration: 0.5,
            }}
          >
            {Math.round(currentLoad)}
          </motion.div>
          <div className="text-3xl font-bold text-text-muted mb-sm">%</div>
        </div>
        
        <div className="text-center text-sm text-text-muted mb-md">
          {description}
        </div>
        
        {/* Load bar */}
        <div className="relative h-6 bg-void rounded-full overflow-hidden">
          {/* Current load fill */}
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ backgroundColor: stateColor }}
            animate={{ width: `${currentLoad}%` }}
            transition={{ type: 'spring', stiffness: 50, damping: 10 }}
          />
          
          {/* Breathing effect for WYE_IDLE */}
          {systemState === 'WYE_IDLE' && (
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                backgroundColor: stateColor,
                opacity: 0.3,
              }}
              animate={{
                width: [
                  `${currentLoad}%`,
                  `${Math.min(currentLoad + 3, 100)}%`,
                  `${currentLoad}%`,
                ],
              }}
              transition={{
                repeat: Infinity,
                duration: 4,
                ease: 'easeInOut',
              }}
            />
          )}
          
          {/* Strobe effect for CRITICAL_TRIP */}
          {systemState === 'CRITICAL_TRIP' && (
            <motion.div
              className="absolute inset-0"
              style={{ backgroundColor: stateColor }}
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{
                repeat: Infinity,
                duration: 0.3,
              }}
            />
          )}
          
          {/* Threshold markers */}
          <div 
            className="absolute inset-y-0 w-px bg-text-dim opacity-50"
            style={{ left: '70%' }}
          />
          <div 
            className="absolute inset-y-0 w-px bg-alert opacity-50"
            style={{ left: '90%' }}
          />
        </div>
        
        {/* Threshold labels */}
        <div className="flex justify-between text-[10px] text-text-dim mt-xs px-xs">
          <span>0</span>
          <span className="absolute left-[70%] -translate-x-1/2">70%</span>
          <span className="absolute left-[90%] -translate-x-1/2">90%</span>
          <span>100</span>
        </div>
      </div>
      
      {/* Target load */}
      <div className="mb-lg">
        <div className="flex items-center justify-between mb-sm">
          <span className="text-sm text-text-muted">Target Load</span>
          <span className="text-xl font-bold text-text-main">
            {Math.round(targetLoad)}%
          </span>
        </div>
        
        <div className="relative h-2 bg-void rounded-full overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-text-dim opacity-50 rounded-full"
            style={{ width: `${targetLoad}%` }}
          />
        </div>
      </div>
      
      {/* Status grid */}
      <div className="grid grid-cols-2 gap-md">
        <div className="p-sm bg-void rounded-lg">
          <div className="text-xs text-text-dim mb-xs">Battery</div>
          <div className="text-lg font-bold text-success">
            {batteryLevel}%
          </div>
        </div>
        
        <div className="p-sm bg-void rounded-lg">
          <div className="text-xs text-text-dim mb-xs">Mesh Nodes</div>
          <div className="text-lg font-bold text-primary">
            {meshNodes}
          </div>
        </div>
      </div>
      
      {/* Physics explanation */}
      <div className="mt-lg p-md bg-void rounded-lg">
        <p className="text-xs text-text-muted leading-relaxed">
          <span className="font-bold text-primary">Hysteresis Damping:</span>{' '}
          The system smooths rapid changes to prevent &quot;Arc Flash&quot;
          (emotional snapping). Current load ramps toward target:{' '}
          <code className="text-xs bg-surface px-xs py-0.5 rounded">
            ΔLoad = (target - current) × 0.1
          </code>
        </p>
      </div>
    </motion.div>
  );
}




