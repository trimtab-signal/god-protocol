'use client';

import { LoadMeter } from '@/components/phenix/LoadMeter';
import { ControlPanel } from '@/components/phenix/ControlPanel';
import { useResponsive } from '@/lib/hooks/useResponsive';
import { getThresholds } from '@/lib/phenix/wyedelta';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * PHENIX NAVIGATOR DASHBOARD
 * 
 * WYE-DELTA Load Impedance Control System
 * 
 * This page provides:
 * - Real-time load visualization (LoadMeter)
 * - Control panel for adjustments
 * - Theory and physics explanation
 * - Hardware configuration reference
 */
export default function PhenixDashboard() {
  const responsive = useResponsive();
  const thresholds = getThresholds();
  const [controlLoopOpen, setControlLoopOpen] = useState(false);
  const [hardwareOpen, setHardwareOpen] = useState(false);
  
  return (
    <div className="fixed inset-0 bg-void overflow-auto pt-12">
      <div className="max-w-4xl mx-auto px-3 pb-3">
        {/* Centered Connection Card */}
        <div className="flex justify-center mb-4">
          <div className="w-full max-w-md">
            <LoadMeter />
          </div>
        </div>
        
        {/* Theory section - Collapsible */}
        <div className="mb-3">
          <button
            onClick={() => setControlLoopOpen(!controlLoopOpen)}
            className="w-full p-3 bg-surface/80 border border-border-base rounded-lg hover:bg-surface transition-all flex items-center justify-between"
          >
            <h2 className="text-base font-bold text-primary">
              The WYE-DELTA Control Loop
            </h2>
            <span className="text-primary text-xl">{controlLoopOpen ? '−' : '+'}</span>
          </button>
          
          <AnimatePresence>
            {controlLoopOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="p-3 bg-surface/50 border border-border-base border-t-0 rounded-b-lg">
                  <div className={`grid ${responsive.grid.cols2} gap-4`}>
                    {/* Left: States */}
                    <div>
                      <h3 className="text-sm font-bold text-text-main mb-2">
                        System States
                      </h3>
                      
                      <div className="space-y-2">
                        <div className="p-2 bg-void rounded border-l-2 border-success">
                          <div className="font-bold text-success text-xs mb-0.5">WYE IDLE</div>
                          <div className="text-[10px] text-text-muted">
                            0-{thresholds.high}% load. Normal operation.
                          </div>
                        </div>
                        
                        <div className="p-2 bg-void rounded border-l-2 border-warning">
                          <div className="font-bold text-warning text-xs mb-0.5">TRANSITION</div>
                          <div className="text-[10px] text-text-muted">
                            Δ&gt;{thresholds.deltaTrigger}% between current/target.
                          </div>
                        </div>
                        
                        <div className="p-2 bg-void rounded border-l-2 border-secondary">
                          <div className="font-bold text-secondary text-xs mb-0.5">DELTA RUN</div>
                          <div className="text-[10px] text-text-muted">
                            {thresholds.high}-{thresholds.critical}% load. Mesh engaged.
                          </div>
                        </div>
                        
                        <div className="p-2 bg-void rounded border-l-2 border-alert">
                          <div className="font-bold text-alert text-xs mb-0.5">CRITICAL TRIP</div>
                          <div className="text-[10px] text-text-muted">
                            {thresholds.critical}-100% load. Emergency.
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Right: Physics */}
                    <div>
                      <h3 className="text-sm font-bold text-text-main mb-2">
                        Hysteresis Physics
                      </h3>
                      
                      <div className="space-y-2 text-[10px] text-text-muted">
                        <p>
                          <span className="font-bold text-text-main">Smoothing:</span> Ramps gradually
                          to prevent &quot;Arc Flash&quot; (emotional snapping).
                        </p>
                        
                        <div className="p-2 bg-void rounded font-mono text-[9px] text-primary">
                          currentLoad += (targetLoad - currentLoad) × {thresholds.smoothingFactor}
                        </div>
                        
                        <p>
                          <span className="font-bold text-text-main">Dampening:</span>{' '}
                          {thresholds.smoothingFactor} ({thresholds.smoothingFactor * 100}% per iteration).
                        </p>
                        
                        <div>
                          <p className="font-bold text-text-main mb-1">Thresholds:</p>
                          <ul className="list-disc list-inside space-y-0.5 ml-2 text-[9px]">
                            <li>≥{thresholds.critical}%: CRITICAL_TRIP</li>
                            <li>≥{thresholds.high}%: DELTA_RUN</li>
                            <li>Δ&gt;{thresholds.deltaTrigger}%: TRANSITION</li>
                            <li>else: WYE_IDLE</li>
                          </ul>
                        </div>
                        
                        <p>
                          <span className="font-bold text-text-main">Hardware:</span>{' '}
                          Rocker (±5%), Encoder (±1%), L-Trigger (panic).
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Hardware reference - Collapsible */}
        <div className="mb-3">
          <button
            onClick={() => setHardwareOpen(!hardwareOpen)}
            className="w-full p-3 bg-surface/80 border border-border-base rounded-lg hover:bg-surface transition-all flex items-center justify-between"
          >
            <h2 className="text-base font-bold text-primary">
              Hardware Configuration
            </h2>
            <span className="text-primary text-xl">{hardwareOpen ? '−' : '+'}</span>
          </button>
          
          <AnimatePresence>
            {hardwareOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="p-3 bg-surface/50 border border-border-base border-t-0 rounded-b-lg">
                  <div className={`grid ${responsive.grid.cols3} gap-3 text-[10px]`}>
                    <div>
                      <h4 className="font-bold text-text-main mb-1.5 text-xs">Controls</h4>
                      <ul className="space-y-0.5 text-text-muted">
                        <li><span className="font-mono text-[9px] text-primary">GPIO 18/17:</span> Rocker</li>
                        <li><span className="font-mono text-[9px] text-primary">GPIO 40/41:</span> Encoder</li>
                        <li><span className="font-mono text-[9px] text-primary">GPIO 4:</span> Switches</li>
                        <li className="ml-2 text-[9px]">→ Green/Red/L/R-Trigger</li>
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-bold text-text-main mb-1.5 text-xs">Outputs</h4>
                      <ul className="space-y-0.5 text-text-muted">
                        <li><span className="font-mono text-[9px] text-primary">GPIO 5:</span> WS2812B LED</li>
                        <li><span className="font-mono text-[9px] text-primary">GPIO 16:</span> E-Stop</li>
                        <li><span className="font-mono text-[9px] text-primary">Display:</span> 3.5&quot; Touch</li>
                        <li><span className="font-mono text-[9px] text-primary">Haptic:</span> DRV2605L</li>
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-bold text-text-main mb-1.5 text-xs">Radio</h4>
                      <ul className="space-y-0.5 text-text-muted">
                        <li><span className="font-mono text-[9px] text-primary">GPIO 9-15:</span> LoRa SPI</li>
                        <li>Ebyte E22-900M30S</li>
                        <li>SX1262 chipset</li>
                        <li>30dBm (1W)</li>
                        <li>Meshtastic</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {/* Compact control panel when connected */}
        <ControlPanel />
      </div>
    </div>
  );
}




