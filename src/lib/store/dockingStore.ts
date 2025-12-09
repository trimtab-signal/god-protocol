/**
 * DOCKING STORE - HARDPOINT STATE MANAGEMENT
 * 
 * Manages docked modules and hardpoint occupancy.
 */

import { create } from 'zustand';
import type { Hardpoint, DockedModule, ModuleOutput } from '../types/docking';
import { calculateHardpointPositions } from '../types/docking';

interface DockingStore {
  // Hardpoints
  hardpoints: Record<Hardpoint['id'], Hardpoint>;
  
  // Docked modules
  dockedModules: Map<string, DockedModule>;
  
  // Actions
  initializeHardpoints: () => void;
  dockModule: (moduleId: string, hardpointId: Hardpoint['id'], output: ModuleOutput, metadata: DockedModule['metadata']) => void;
  undockModule: (moduleId: string) => void;
  updateModuleOutput: (moduleId: string, output: ModuleOutput) => void;
  getAvailableHardpoint: () => Hardpoint['id'] | null;
  getHardpointByModule: (moduleId: string) => Hardpoint['id'] | null;
}

const initialHardpoints = (): Record<Hardpoint['id'], Hardpoint> => {
  // Only run on client-side to avoid SSR issues with Three.js
  if (typeof window === 'undefined') {
    // Return placeholder for SSR - use plain object that matches Hardpoint type
    // The position will be properly initialized on client-side
    const placeholder = { x: 0, y: 0, z: 0 } as any;
    return {
      north: { id: 'north', position: placeholder, isOccupied: false, dockedModuleId: null },
      east: { id: 'east', position: placeholder, isOccupied: false, dockedModuleId: null },
      south: { id: 'south', position: placeholder, isOccupied: false, dockedModuleId: null },
      west: { id: 'west', position: placeholder, isOccupied: false, dockedModuleId: null },
    };
  }
  
  // Dynamically import Vector3 only on client-side
  const { Vector3 } = require('three');
  const positions = calculateHardpointPositions();
  return {
    north: {
      id: 'north',
      position: new Vector3(...positions.north),
      isOccupied: false,
      dockedModuleId: null,
    },
    east: {
      id: 'east',
      position: new Vector3(...positions.east),
      isOccupied: false,
      dockedModuleId: null,
    },
    south: {
      id: 'south',
      position: new Vector3(...positions.south),
      isOccupied: false,
      dockedModuleId: null,
    },
    west: {
      id: 'west',
      position: new Vector3(...positions.west),
      isOccupied: false,
      dockedModuleId: null,
    },
  };
};

export const useDockingStore = create<DockingStore>((set, get) => ({
  hardpoints: initialHardpoints(),
  dockedModules: new Map(),
  
  initializeHardpoints: () => {
    set({ hardpoints: initialHardpoints() });
  },
  
  dockModule: (moduleId, hardpointId, output, metadata) => {
    const { hardpoints, dockedModules } = get();
    
    // Check if hardpoint is available
    if (hardpoints[hardpointId].isOccupied) {
      throw new Error(`Hardpoint ${hardpointId} is already occupied`);
    }
    
    // Create docked module
    const dockedModule: DockedModule = {
      id: moduleId,
      name: `Module-${moduleId.slice(0, 8)}`, // Generate name from ID
      hardpointId,
      output,
      metadata,
      dockedAt: new Date(),
    };
    
    // Update hardpoint
    const updatedHardpoints = {
      ...hardpoints,
      [hardpointId]: {
        ...hardpoints[hardpointId],
        isOccupied: true,
        dockedModuleId: moduleId,
      },
    };
    
    // Add to docked modules
    const updatedModules = new Map(dockedModules);
    updatedModules.set(moduleId, dockedModule);
    
    set({
      hardpoints: updatedHardpoints,
      dockedModules: updatedModules,
    });
    
    // Play docking sound
    playDockingSound();
  },
  
  undockModule: (moduleId) => {
    const { hardpoints, dockedModules } = get();
    
    const module = dockedModules.get(moduleId);
    if (!module) return;
    
    const hardpointId = module.hardpointId;
    
    // Update hardpoint
    const updatedHardpoints = {
      ...hardpoints,
      [hardpointId]: {
        ...hardpoints[hardpointId],
        isOccupied: false,
        dockedModuleId: null,
      },
    };
    
    // Remove from docked modules
    const updatedModules = new Map(dockedModules);
    updatedModules.delete(moduleId);
    
    set({
      hardpoints: updatedHardpoints,
      dockedModules: updatedModules,
    });
    
    // Play undocking sound
    playUndockingSound();
  },
  
  updateModuleOutput: (moduleId, output) => {
    const { dockedModules } = get();
    const module = dockedModules.get(moduleId);
    
    if (!module) return;
    
    const updatedModules = new Map(dockedModules);
    updatedModules.set(moduleId, {
      ...module,
      output,
    });
    
    set({ dockedModules: updatedModules });
  },
  
  getAvailableHardpoint: () => {
    const { hardpoints } = get();
    
    for (const [id, hardpoint] of Object.entries(hardpoints)) {
      if (!hardpoint.isOccupied) {
        return id as Hardpoint['id'];
      }
    }
    
    return null;
  },
  
  getHardpointByModule: (moduleId) => {
    const { dockedModules } = get();
    const module = dockedModules.get(moduleId);
    return module?.hardpointId || null;
  },
}));

/**
 * Play docking clamp sound
 */
function playDockingSound() {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  // Mechanical "clamp" sound (low frequency thud)
  oscillator.frequency.setValueAtTime(150, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.1);
  oscillator.type = 'sawtooth';

  gainNode.gain.setValueAtTime(0.4, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.2);
}

/**
 * Play undocking/eject sound
 */
function playUndockingSound() {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  // "Eject" sound (rising pitch)
  oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.3);
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.3);
}

