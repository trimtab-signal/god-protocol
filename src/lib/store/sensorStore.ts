import { create } from 'zustand';
import { SensorData, calculateComfortLevel } from '../sensors/sensorTypes';
import { useNetworkStore } from './networkStore';
import { useOnboardingStore } from './onboardingStore';

interface SensorState {
  // Current sensor readings from this node
  localReadings: SensorData[];
  
  // Aggregated readings from all peers
  meshReadings: Map<string, SensorData[]>;
  
  // Shared regulation state
  regulationRequests: Map<string, {
    type: 'QUIET' | 'DIM' | 'COOL' | 'CALM';
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    from: string;
    timestamp: number;
  }>;
  
  // Local regulation state (device adjustments)
  localRegulation: {
    volume: number; // 0-1
    brightness: number; // 0-1
    broadcastPriority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  };
  
  // Actions
  addLocalReading: (reading: SensorData) => void;
  addMeshReading: (nodeId: string, reading: SensorData) => void;
  requestRegulation: (type: 'QUIET' | 'DIM' | 'COOL' | 'CALM', priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') => void;
  applyRegulation: (request: any) => void;
  clearRegulation: () => void;
}

/**
 * SENSOR STORE
 * 
 * Manages sensor data and shared regulation across the mesh.
 * Implements the "Shared Regulatory Bubble" for neurodivergent support.
 */
export const useSensorStore = create<SensorState>((set, get) => ({
  localReadings: [],
  meshReadings: new Map(),
  regulationRequests: new Map(),
  localRegulation: {
    volume: 1.0,
    brightness: 1.0,
    broadcastPriority: 'MEDIUM',
  },
  
  addLocalReading: (reading) => {
    set((state) => ({
      localReadings: [...state.localReadings.slice(-99), reading], // Keep last 100
    }));
    
    // Broadcast sensor reading to mesh
    const { broadcastStateChange } = useNetworkStore.getState();
    broadcastStateChange('sensor-data', reading, 'LOW');
  },
  
  addMeshReading: (nodeId, reading) => {
    set((state) => {
      const newMeshReadings = new Map(state.meshReadings);
      const nodeReadings = newMeshReadings.get(nodeId) || [];
      newMeshReadings.set(nodeId, [...nodeReadings.slice(-99), reading]);
      return { meshReadings: newMeshReadings };
    });
  },
  
  requestRegulation: (type, priority = 'MEDIUM') => {
    const { walletAddress } = useOnboardingStore.getState();
    const { broadcastStateChange } = useNetworkStore.getState();
    
    const request = {
      type,
      priority,
      from: walletAddress || 'unknown',
      timestamp: Date.now(),
    };
    
    // Broadcast regulation request
    broadcastStateChange('regulation-request', request, priority);
    
    // Apply locally immediately
    get().applyRegulation(request);
  },
  
  applyRegulation: (request) => {
    set((state) => {
      const newRequests = new Map(state.regulationRequests);
      newRequests.set(`${request.from}-${request.type}`, request);
      
      let newRegulation = { ...state.localRegulation };
      
      // Apply regulation based on type
      switch (request.type) {
        case 'QUIET':
          newRegulation.volume = Math.max(0.1, newRegulation.volume * 0.5);
          newRegulation.broadcastPriority = 'LOW';
          break;
        case 'DIM':
          newRegulation.brightness = Math.max(0.3, newRegulation.brightness * 0.7);
          break;
        case 'COOL':
          // Would trigger HVAC or fan control if available
          break;
        case 'CALM':
          newRegulation.volume = Math.max(0.1, newRegulation.volume * 0.6);
          newRegulation.brightness = Math.max(0.4, newRegulation.brightness * 0.8);
          newRegulation.broadcastPriority = 'LOW';
          break;
      }
      
      return {
        regulationRequests: newRequests,
        localRegulation: newRegulation,
      };
    });
    
    // Apply to actual device (if APIs available)
    if (typeof window !== 'undefined') {
      // Volume control (if available)
      // Screen brightness (if available)
      console.log('[Sensor] Applied regulation:', request.type);
    }
  },
  
  clearRegulation: () => {
    set({
      regulationRequests: new Map(),
      localRegulation: {
        volume: 1.0,
        brightness: 1.0,
        broadcastPriority: 'MEDIUM',
      },
    });
  },
}));

