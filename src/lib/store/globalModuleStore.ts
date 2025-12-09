import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { useNetworkStore } from './networkStore';

/**
 * WIDGET BLUEPRINT
 * 
 * Represents a single widget created in the Widget Foundry.
 * Contains the generated code and layout information.
 */
export interface WidgetBlueprint {
  id: string;
  type: string; // The widget type (e.g., 'toggle', 'counter', 'logic-wire')
  label: string;
  code: string; // The full JSX/TS code from the Widget Foundry
  position: { x: number; y: number }; // For drag-and-drop layout
  config?: {
    listenTopic?: string; // For logic wire widgets
    condition?: string;
    localAction?: string;
    [key: string]: any;
  };
}

/**
 * MODULE BLUEPRINT
 * 
 * Represents a complete user-created module with all its widgets.
 * This is the persistent structure that survives browser restarts.
 */
export interface ModuleBlueprint {
  moduleId: string;
  name: string;
  widgets: WidgetBlueprint[];
  ownerId: string; // Wallet address of the creator
  createdAt: number;
  updatedAt: number;
  storageHash?: string; // IPFS hash for P2P sync (future)
}

interface GlobalModuleState {
  // Store the blueprints for all user-created modules
  blueprints: Record<string, ModuleBlueprint>;
  
  // Actions
  saveBlueprint: (blueprint: ModuleBlueprint) => void;
  loadBlueprint: (moduleId: string) => ModuleBlueprint | undefined;
  loadBlueprints: (ownerId: string) => ModuleBlueprint[];
  deleteBlueprint: (moduleId: string) => void;
  broadcastBlueprint: (blueprint: ModuleBlueprint) => void;
}

/**
 * GLOBAL MODULE STORE
 * 
 * Persistent storage for all user-created module blueprints.
 * Uses IndexedDB (via localStorage) for local persistence.
 * Broadcasts changes via Gossip protocol for P2P synchronization.
 */
export const useGlobalModuleStore = create<GlobalModuleState>()(
  persist(
    (set, get) => ({
      blueprints: {},
      
      saveBlueprint: (newBlueprint) => {
        const updatedBlueprint = {
          ...newBlueprint,
          updatedAt: Date.now(),
        };
        
        set((state) => ({
          blueprints: {
            ...state.blueprints,
            [newBlueprint.moduleId]: updatedBlueprint,
          },
        }));
        
        // Broadcast the new blueprint structure via CRITICAL gossip packet
        // to synchronize the architecture with peers
        get().broadcastBlueprint(updatedBlueprint);
      },
      
      loadBlueprint: (moduleId) => {
        return get().blueprints[moduleId];
      },
      
      loadBlueprints: (ownerId) => {
        return Object.values(get().blueprints).filter(b => b.ownerId === ownerId);
      },
      
      deleteBlueprint: (moduleId) => {
        set((state) => {
          const newBlueprints = { ...state.blueprints };
          delete newBlueprints[moduleId];
          return { blueprints: newBlueprints };
        });
      },
      
      broadcastBlueprint: (blueprint) => {
        const { broadcastStateChange } = useNetworkStore.getState();
        
        // Broadcast module blueprint update with CRITICAL priority
        // This ensures all peers receive the structure update
        broadcastStateChange(
          'module-blueprint',
          {
            moduleId: blueprint.moduleId,
            name: blueprint.name,
            widgets: blueprint.widgets,
            ownerId: blueprint.ownerId,
            updatedAt: blueprint.updatedAt,
          },
          'CRITICAL' // High priority for structure changes
        );
      },
    }),
    {
      name: 'god-module-blueprints', // Name for IndexedDB key
      storage: createJSONStorage(() => localStorage), // Use localStorage as proxy for PGLite/IndexedDB
    }
  )
);

