'use client';

/**
 * WYE-DELTA CONTROL LOOP
 * 
 * Implements the load impedance state machine for emotional regulation.
 * Based on electrical engineering principles (Wye-Delta motor starter).
 * 
 * States:
 * - WYE_IDLE: Normal operation (0-70% load) - Green breathing
 * - TRANSITION: Configuration change (large delta) - Amber solid
 * - DELTA_RUN: High load (70-90%) - Orange pulse
 * - CRITICAL_TRIP: Emergency (90-100%) - Red strobe
 * 
 * Physics:
 * - Hysteresis smoothing prevents "arc flash" (emotional snapping)
 * - Load ramps gradually: currentLoad += (target - current) × 0.1
 */

import { create } from 'zustand';
import { phenixBridge } from '../meshtastic/serial';
import { 
  PhenixDeviceState, 
  SystemState, 
  phenixProtocol,
  STATE_THRESHOLDS,
  SMOOTHING_FACTOR,
} from './protocol';

interface WyeDeltaState {
  // Connection
  connected: boolean;
  
  // Core state (mirrors PhenixOS)
  currentLoad: number;
  targetLoad: number;
  integrityState: boolean;
  systemState: SystemState;
  
  // Mesh
  meshNodes: number;
  lastGroundPing: number;
  
  // Hardware
  batteryLevel: number;
  batteryVoltage: number;
  
  // Visualization
  stateColor: string;
  stateGlow: string;
  stateLabel: string;
  
  // Actions
  connect: () => Promise<boolean>;
  disconnect: () => Promise<void>;
  setTargetLoad: (load: number) => void;
  setIntegrity: (state: boolean) => void;
  sendPanicPing: () => void;
  resetLoad: () => void;
  
  // Internal
  updateFromDevice: (state: Partial<PhenixDeviceState>) => void;
  simulateHysteresis: () => void;
}

/**
 * WYE-DELTA STORE
 * 
 * Manages the emotional load impedance state machine.
 */
export const useWyeDeltaStore = create<WyeDeltaState>((set, get) => {
  // Simulation interval for hysteresis when device not connected
  let simulationInterval: NodeJS.Timeout | null = null;
  
  return {
    // Initial state
    connected: false,
    currentLoad: 0,
    targetLoad: 0,
    integrityState: true,
    systemState: 'WYE_IDLE',
    meshNodes: 0,
    lastGroundPing: Date.now(),
    batteryLevel: 100,
    batteryVoltage: 4.2,
    stateColor: '#22c55e',
    stateGlow: 'rgba(34, 197, 94, 0.5)',
    stateLabel: 'WYE IDLE',
    
    /**
     * Connect to Phenix device
     */
    connect: async () => {
      try {
        const success = await phenixBridge.connect();
        
        if (success) {
          set({ connected: true });
          
          // Subscribe to device messages
          phenixBridge.onMessage((msg) => {
            console.log('[WyeDelta] Mesh message:', msg);
          });
          
          // Start simulation for demo (when no real device)
          get().simulateHysteresis();
          
          console.log('✅ [WyeDelta] Connected');
          return true;
        }
        
        return false;
      } catch (err) {
        console.error('[WyeDelta] Connection failed:', err);
        return false;
      }
    },
    
    /**
     * Disconnect from device
     */
    disconnect: async () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
      }
      
      await phenixBridge.disconnect();
      set({ connected: false });
    },
    
    /**
     * Set target load percentage
     */
    setTargetLoad: (load: number) => {
      const clamped = Math.max(0, Math.min(100, load));
      set({ targetLoad: clamped });
      
      // Send to device
      phenixBridge.sendRaw(`LOAD:${Math.round(clamped)}\n`).catch(console.error);
      
      console.log(`[WyeDelta] Target load → ${clamped}%`);
    },
    
    /**
     * Set integrity state (locked/open)
     */
    setIntegrity: (state: boolean) => {
      set({ integrityState: state });
      
      // Send to device
      phenixBridge.sendRaw(`INTEGRITY:${state ? 1 : 0}\n`).catch(console.error);
      
      console.log(`[WyeDelta] Integrity → ${state ? 'OPEN' : 'LOCKED'}`);
    },
    
    /**
     * Send panic ping (CRITICAL_TRIP)
     */
    sendPanicPing: () => {
      set({ 
        targetLoad: 100,
        systemState: 'CRITICAL_TRIP',
      });
      
      // Send to device
      phenixBridge.sendRaw('PANIC\n').catch(console.error);
      
      // Trigger haptic SOS
      phenixBridge.triggerHaptic('sos').catch(console.error);
      
      console.log('🚨 [WyeDelta] PANIC PING SENT');
    },
    
    /**
     * Reset load to idle
     */
    resetLoad: () => {
      set({ targetLoad: 0 });
      phenixBridge.sendRaw('LOAD:0\n').catch(console.error);
      console.log('[WyeDelta] Load reset to 0');
    },
    
    /**
     * Update state from device telemetry
     */
    updateFromDevice: (deviceState: Partial<PhenixDeviceState>) => {
      const { color, glow, label } = phenixProtocol.getStateColor(
        deviceState.systemState || get().systemState
      );
      
      set({
        ...deviceState,
        stateColor: color,
        stateGlow: glow,
        stateLabel: label,
      });
    },
    
    /**
     * Simulate hysteresis smoothing locally
     * Used for demo/testing when device not providing real-time data
     */
    simulateHysteresis: () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
      }
      
      simulationInterval = setInterval(() => {
        const { currentLoad, targetLoad } = get();
        
        // Apply hysteresis formula: current += (target - current) × 0.1
        const newLoad = currentLoad + (targetLoad - currentLoad) * SMOOTHING_FACTOR;
        
        // Round to 1 decimal place
        const roundedLoad = Math.round(newLoad * 10) / 10;
        
        // Calculate new system state
        const newState = phenixProtocol.calculateSystemState(roundedLoad, targetLoad);
        const { color, glow, label } = phenixProtocol.getStateColor(newState);
        
        set({
          currentLoad: roundedLoad,
          systemState: newState,
          stateColor: color,
          stateGlow: glow,
          stateLabel: label,
        });
      }, 100); // 10Hz update rate
    },
  };
});

/**
 * Get human-readable state description
 */
export function getStateDescription(state: SystemState): string {
  const descriptions: Record<SystemState, string> = {
    WYE_IDLE: 'Normal operation (Green Board)',
    TRANSITION: 'Configuration change (Amber)',
    DELTA_RUN: 'High load / mesh support (Orange)',
    CRITICAL_TRIP: 'Arc flash warning (Red Strobe)',
  };
  
  return descriptions[state];
}

/**
 * Get threshold info
 */
export function getThresholds() {
  return {
    critical: STATE_THRESHOLDS.CRITICAL,
    high: STATE_THRESHOLDS.HIGH,
    deltaTrigger: STATE_THRESHOLDS.DELTA_TRIGGER,
    smoothingFactor: SMOOTHING_FACTOR,
  };
}




