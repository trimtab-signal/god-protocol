import { create } from 'zustand';
import { BeaconDetection, generateAnticipatoryAlert, shouldEnterBeaconMode } from '../beacon/beaconMode';
import { useNetworkStore } from './networkStore';
import { useOnboardingStore } from './onboardingStore';

interface BeaconState {
  // Detected beacons from other nodes
  detectedBeacons: Map<string, BeaconDetection>;
  
  // Local beacon state (if this node is in beacon mode)
  localBeaconMode: {
    active: boolean;
    lastContact: number;
    nextBeaconTime: number;
  };
  
  // Actions
  detectBeacon: (detection: BeaconDetection) => void;
  checkBeaconMode: () => void;
  enterBeaconMode: () => void;
  exitBeaconMode: () => void;
}

/**
 * BEACON STORE
 * 
 * Manages beacon mode state and detected signals from offline nodes.
 */
export const useBeaconStore = create<BeaconState>((set, get) => ({
  detectedBeacons: new Map(),
  localBeaconMode: {
    active: false,
    lastContact: Date.now(),
    nextBeaconTime: 0,
  },
  
  detectBeacon: (detection) => {
    set((state) => {
      const newBeacons = new Map(state.detectedBeacons);
      newBeacons.set(detection.nodeId, detection);
      
      // Generate anticipatory alert
      const alert = generateAnticipatoryAlert(detection);
      const { addAlert } = useNetworkStore.getState();
      addAlert({
        id: `beacon-${detection.nodeId}-${Date.now()}`,
        type: alert.type,
        severity: alert.severity,
        message: alert.message,
        timestamp: Date.now(),
        metadata: {
          nodeId: alert.nodeId,
          location: alert.location,
          timeSinceLastContact: alert.timeSinceLastContact,
        },
      });
      
      return { detectedBeacons: newBeacons };
    });
  },
  
  checkBeaconMode: () => {
    const state = get();
    const { connections } = useNetworkStore.getState();
    
    // Check if we have any active connections
    const hasActiveConnections = Array.from(connections.values())
      .some(conn => conn.state === 'CONNECTED');
    
    if (hasActiveConnections) {
      // Update last contact time
      set({
        localBeaconMode: {
          ...state.localBeaconMode,
          lastContact: Date.now(),
        },
      });
      
      // Exit beacon mode if we're back online
      if (state.localBeaconMode.active) {
        get().exitBeaconMode();
      }
    } else {
      // Check if we should enter beacon mode
      if (shouldEnterBeaconMode(state.localBeaconMode.lastContact)) {
        get().enterBeaconMode();
      }
    }
  },
  
  enterBeaconMode: () => {
    const state = get();
    if (state.localBeaconMode.active) {
      return; // Already in beacon mode
    }
    
    console.log('[Beacon] Entering Beacon Mode - Loss of Signal detected');
    
    // Generate beacon config for hardware
    const { walletAddress } = useOnboardingStore.getState();
    if (walletAddress) {
      // In production, this would send config to Phenix Navigator via Bluetooth LE
      console.log('[Beacon] Sending Beacon Mode config to hardware');
    }
    
    set({
      localBeaconMode: {
        active: true,
        lastContact: state.localBeaconMode.lastContact,
        nextBeaconTime: Date.now() + (15 * 60 * 1000), // 15 minutes
      },
    });
  },
  
  exitBeaconMode: () => {
    console.log('[Beacon] Exiting Beacon Mode - Mesh connection restored');
    
    set({
      localBeaconMode: {
        active: false,
        lastContact: Date.now(),
        nextBeaconTime: 0,
      },
    });
  },
}));

