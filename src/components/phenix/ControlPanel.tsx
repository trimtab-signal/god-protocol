'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useWyeDeltaStore } from '@/lib/phenix/wyedelta';
import { useHaptics } from '@/lib/hooks/useHaptics';

/**
 * CONTROL PANEL
 * 
 * UI for adjusting the WYE-DELTA load impedance.
 * Mirrors the physical controls on the Phenix Navigator:
 * - Rocker: ±5% coarse adjustment
 * - Encoder: ±1% fine adjustment
 * - Buttons: Integrity toggle, panic ping
 */
export function ControlPanel() {
  const {
    connected,
    targetLoad,
    integrityState,
    systemState,
    setTargetLoad,
    setIntegrity,
    sendPanicPing,
    resetLoad,
  } = useWyeDeltaStore();
  
  const { trigger } = useHaptics();
  const [showPanicConfirm, setShowPanicConfirm] = useState(false);
  
  if (!connected) return null;
  
  // Coarse adjustment (±5% like rocker switch)
  const handleCoarseAdjust = (delta: number) => {
    const newLoad = Math.max(0, Math.min(100, targetLoad + delta));
    setTargetLoad(newLoad);
    trigger('light');
  };
  
  // Fine adjustment (±1% like encoder)
  const handleFineAdjust = (delta: number) => {
    const newLoad = Math.max(0, Math.min(100, targetLoad + delta));
    setTargetLoad(newLoad);
  };
  
  // Toggle integrity state
  const handleIntegrityToggle = () => {
    setIntegrity(!integrityState);
    trigger('success');
  };
  
  // Send panic ping
  const handlePanic = () => {
    sendPanicPing();
    trigger('heavy');
    setShowPanicConfirm(false);
  };
  
  return (
    <div className="space-y-lg">
      {/* Load adjustment */}
      <div className="p-lg bg-surface border border-border-base rounded-xl">
        <h3 className="text-lg font-bold text-text-main mb-md">
          Load Adjustment
        </h3>
        
        {/* Coarse controls (rocker-style) */}
        <div className="flex items-center gap-md mb-lg">
          <button
            onClick={() => handleCoarseAdjust(-5)}
            className="
              flex-1 px-lg py-md
              bg-primary/20 hover:bg-primary/30
              border border-primary
              rounded-lg
              text-primary font-bold text-xl
              transition-colors
            "
          >
            −5
          </button>
          
          <div className="flex-1 text-center">
            <motion.div
              className="text-5xl font-black text-primary"
              key={targetLoad}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
            >
              {Math.round(targetLoad)}
            </motion.div>
            <div className="text-xs text-text-muted mt-xs">
              Target %
            </div>
          </div>
          
          <button
            onClick={() => handleCoarseAdjust(+5)}
            className="
              flex-1 px-lg py-md
              bg-primary/20 hover:bg-primary/30
              border border-primary
              rounded-lg
              text-primary font-bold text-xl
              transition-colors
            "
          >
            +5
          </button>
        </div>
        
        {/* Fine adjustment slider (encoder-style) */}
        <div>
          <input
            type="range"
            min="0"
            max="100"
            value={targetLoad}
            onChange={(e) => setTargetLoad(Number(e.target.value))}
            className="w-full h-2 bg-void rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-6
              [&::-webkit-slider-thumb]:h-6
              [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-primary
              [&::-webkit-slider-thumb]:cursor-pointer
            "
          />
          <div className="flex justify-between text-xs text-text-dim mt-xs">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
        
        {/* Quick presets */}
        <div className="grid grid-cols-4 gap-sm mt-md">
          {[0, 25, 50, 75].map((preset) => (
            <button
              key={preset}
              onClick={() => setTargetLoad(preset)}
              className={`
                py-sm rounded
                text-xs font-bold
                transition-colors
                ${targetLoad === preset
                  ? 'bg-primary text-void'
                  : 'bg-surface-dim hover:bg-surface text-text-muted'
                }
              `}
            >
              {preset}%
            </button>
          ))}
        </div>
        
        <p className="text-xs text-text-muted mt-md">
          Hardware controls: Rocker (±5%), Encoder (±1%)
        </p>
      </div>
      
      {/* Integrity control */}
      <div className="p-lg bg-surface border border-border-base rounded-xl">
        <h3 className="text-lg font-bold text-text-main mb-md">
          Integrity State
        </h3>
        
        <button
          onClick={handleIntegrityToggle}
          className={`
            w-full px-lg py-md rounded-lg
            font-bold text-lg
            transition-all
            ${integrityState
              ? 'bg-success/20 border-2 border-success text-success'
              : 'bg-alert/20 border-2 border-alert text-alert'
            }
          `}
        >
          {integrityState ? '🔓 OPEN' : '🔒 LOCKED'}
        </button>
        
        <p className="text-xs text-text-muted mt-sm text-center">
          {integrityState
            ? 'Available for connection (Low Impedance)'
            : 'Unavailable (High Impedance)'
          }
        </p>
      </div>
      
      {/* Reset button */}
      <button
        onClick={resetLoad}
        className="
          w-full px-lg py-md
          bg-surface-dim hover:bg-surface
          border border-border-base
          rounded-lg
          text-text-muted font-bold
          transition-colors
        "
      >
        ↻ Reset Load to 0%
      </button>
      
      {/* Emergency panic */}
      <div className="p-lg bg-surface border-2 border-alert rounded-xl">
        <h3 className="text-lg font-bold text-alert mb-md">
          Emergency Protocol
        </h3>
        
        {!showPanicConfirm ? (
          <button
            onClick={() => setShowPanicConfirm(true)}
            className="
              w-full px-lg py-md
              bg-alert/20 hover:bg-alert/30
              border-2 border-alert
              text-alert font-black text-xl
              rounded-lg
              transition-colors
            "
          >
            🚨 PANIC PING
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-sm"
          >
            <p className="text-sm text-text-main text-center font-bold">
              Confirm Emergency Broadcast?
            </p>
            <p className="text-xs text-text-muted text-center">
              This will set load to 100% and broadcast CRITICAL_TRIP to the mesh.
            </p>
            <div className="grid grid-cols-2 gap-sm">
              <button
                onClick={() => setShowPanicConfirm(false)}
                className="
                  px-md py-sm
                  bg-surface border border-border-base
                  text-text-muted
                  rounded-lg
                  transition-colors
                "
              >
                Cancel
              </button>
              <button
                onClick={handlePanic}
                className="
                  px-md py-sm
                  bg-alert
                  text-void font-bold
                  rounded-lg
                  transition-colors
                "
              >
                SEND
              </button>
            </div>
          </motion.div>
        )}
        
        <p className="text-xs text-text-muted mt-sm text-center">
          Broadcasts CRITICAL_TRIP to entire mesh.
          <br />
          Triggers red strobe on all connected devices.
          <br />
          L-Trigger (GPIO 4) also sends panic.
        </p>
      </div>
    </div>
  );
}




