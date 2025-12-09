import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * WORLD TYPES - The Nature of Each Node
 */
export type WorldType = 
  | 'EMPTY'      // Unconfigured - click to assign
  | 'MODULE'     // Opens a page/tool
  | 'WORLD'      // Portal to child tetrahedron
  | 'PERSON'     // Represents a person
  | 'RESOURCE'   // Tracks a resource
  | 'LOCKED';    // Requires Hz to unlock

/**
 * WORLD CATEGORY
 */
export type WorldCategory = 
  | 'SELF' | 'FAMILY' | 'WORK' | 'COMMUNITY' 
  | 'HEALTH' | 'LEARNING' | 'CUSTOM';

/**
 * WORLD NODE - A single node within a world
 */
export interface WorldNode {
  id: string;
  index: number;
  label: string;
  description?: string;
  icon: string;
  color: string;
  type: WorldType;
  
  // Navigation
  linkedWorldId?: string;
  modulePath?: string;
  personId?: string;
  
  // Status & Progression
  status: 'ACTIVE' | 'WARNING' | 'CRITICAL' | 'DORMANT' | 'LOCKED';
  unlockCost?: number;  // Hz required to unlock
  isUnlocked: boolean;
}

/**
 * WORLD - A complete tetrahedron context
 */
export interface World {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  category: WorldCategory;
  parentWorldId?: string;
  parentNodeIndex?: number;
  depth: number;
  nodes: WorldNode[];
  createdAt: number;
  updatedAt: number;
}

/**
 * MISSION - Earn Hz by completing tasks
 */
export interface Mission {
  id: string;
  title: string;
  description: string;
  reward: number;  // Hz reward
  type: 'TUTORIAL' | 'DAILY' | 'ACHIEVEMENT';
  isCompleted: boolean;
  isAvailable: boolean;
}

/**
 * NAVIGATION STATE
 */
export interface NavigationState {
  currentWorldId: string;
  worldStack: string[];
  isTransitioning: boolean;
  transitionDirection: 'IN' | 'OUT' | null;
  targetWorldId: string | null;
}

/**
 * WORLD STORE STATE
 */
interface WorldStoreState {
  // Data
  worlds: Record<string, World>;
  missions: Mission[];
  navigation: NavigationState;
  
  // Hz (Currency)
  totalHz: number;
  
  // World Management
  createWorld: (world: Omit<World, 'id' | 'createdAt' | 'updatedAt' | 'nodes'>) => string;
  updateWorld: (id: string, updates: Partial<World>) => void;
  deleteWorld: (id: string) => void;
  
  // Node Management
  updateNode: (worldId: string, nodeIndex: number, updates: Partial<WorldNode>) => void;
  unlockNode: (worldId: string, nodeIndex: number) => boolean;
  assignWorldToNode: (worldId: string, nodeIndex: number, childWorldId: string) => void;
  
  // Navigation
  navigateToWorld: (worldId: string) => void;
  navigateBack: () => void;
  navigateToLobby: () => void;
  startTransition: (direction: 'IN' | 'OUT', targetId: string) => void;
  completeTransition: () => void;
  
  // Hz & Missions
  addHz: (amount: number) => void;
  spendHz: (amount: number) => boolean;
  completeMission: (missionId: string) => void;
  getAvailableMissions: () => Mission[];
  
  // Getters
  getCurrentWorld: () => World | null;
  getWorld: (id: string) => World | null;
  getWorldPath: () => World[];
  getNodeConfig: (worldId: string, nodeIndex: number) => WorldNode | null;
  canUnlock: (cost: number) => boolean;
  
  // Reset
  resetAll: () => void;
}

export const LOBBY_ID = 'lobby';

/**
 * STARTER MISSIONS - Earn Hz to unlock nodes
 */
const STARTER_MISSIONS: Mission[] = [
  {
    id: 'mission-welcome',
    title: '🚀 Welcome Aboard',
    description: 'You arrived! Click MISSION CONTROL to begin.',
    reward: 50,
    type: 'TUTORIAL',
    isCompleted: false,
    isAvailable: true,
  },
  {
    id: 'mission-explore',
    title: '🔍 First Exploration',
    description: 'Hover over all 4 orbs to see their labels.',
    reward: 25,
    type: 'TUTORIAL',
    isCompleted: false,
    isAvailable: true,
  },
  {
    id: 'mission-dashboard',
    title: '📊 Mission Control',
    description: 'Click the blue orb to open your dashboard.',
    reward: 50,
    type: 'TUTORIAL',
    isCompleted: false,
    isAvailable: true,
  },
  {
    id: 'mission-unlock-forge',
    title: '⚒️ Unlock the Forge',
    description: 'Spend 100 Hz to unlock the FORGE module.',
    reward: 0,
    type: 'ACHIEVEMENT',
    isCompleted: false,
    isAvailable: false,
  },
];

/**
 * DEFAULT LOBBY - The starting tetrahedron
 * Node 0 is unlocked, Nodes 1-3 are LOCKED
 */
const DEFAULT_LOBBY: World = {
  id: LOBBY_ID,
  name: 'LOBBY',
  description: 'Your personal command center',
  icon: '🏠',
  color: '#00d9ff',
  category: 'SELF',
  depth: 0,
  nodes: [
    {
      id: 'lobby-node-0',
      index: 0,
      label: 'MISSION',
      description: 'Mission Control - Your command center',
      icon: '🛰️',
      color: '#3b82f6',
      type: 'MODULE',
      modulePath: '/dashboard',
      status: 'ACTIVE',
      isUnlocked: true,  // START UNLOCKED
    },
    {
      id: 'lobby-node-1',
      index: 1,
      label: 'FORGE',
      description: 'Build custom modules with AI',
      icon: '🔒',  // Locked icon
      color: '#666666',  // Grey when locked
      type: 'LOCKED',
      modulePath: '/workbench',
      status: 'LOCKED',
      unlockCost: 100,
      isUnlocked: false,
    },
    {
      id: 'lobby-node-2',
      index: 2,
      label: 'DOCS',
      description: 'Knowledge base & documentation',
      icon: '🔒',
      color: '#666666',
      type: 'LOCKED',
      modulePath: '/docs/briefing',
      status: 'LOCKED',
      unlockCost: 250,
      isUnlocked: false,
    },
    {
      id: 'lobby-node-3',
      index: 3,
      label: 'GOV',
      description: 'Governance & protocol management',
      icon: '🔒',
      color: '#666666',
      type: 'LOCKED',
      modulePath: '/governance/monolith',
      status: 'LOCKED',
      unlockCost: 500,
      isUnlocked: false,
    },
  ],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

// Unlocked node visual config
const UNLOCKED_VISUALS: Record<number, { icon: string; color: string }> = {
  1: { icon: '⚒️', color: '#a855f7' },
  2: { icon: '📜', color: '#eab308' },
  3: { icon: '💠', color: '#ef4444' },
};

const createDefaultNode = (index: number): WorldNode => ({
  id: `node-${index}`,
  index,
  label: 'EMPTY',
  icon: '◇',
  color: '#666666',
  type: 'EMPTY',
  status: 'DORMANT',
  isUnlocked: true,
});

/**
 * WORLD STORE IMPLEMENTATION
 */
export const useWorldStore = create<WorldStoreState>()(
  persist(
    (set, get) => ({
      worlds: { [LOBBY_ID]: DEFAULT_LOBBY },
      missions: STARTER_MISSIONS,
      totalHz: 0,  // Start with 0 Hz
      
      navigation: {
        currentWorldId: LOBBY_ID,
        worldStack: [LOBBY_ID],
        isTransitioning: false,
        transitionDirection: null,
        targetWorldId: null,
      },
      
      // === WORLD MANAGEMENT ===
      
      createWorld: (worldData) => {
        const id = `world-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        const now = Date.now();
        
        const newWorld: World = {
          ...worldData,
          id,
          nodes: [0, 1, 2, 3].map(createDefaultNode),
          createdAt: now,
          updatedAt: now,
        };
        
        set((state) => ({
          worlds: { ...state.worlds, [id]: newWorld }
        }));
        
        return id;
      },
      
      updateWorld: (id, updates) => {
        set((state) => ({
          worlds: {
            ...state.worlds,
            [id]: { ...state.worlds[id], ...updates, updatedAt: Date.now() }
          }
        }));
      },
      
      deleteWorld: (id) => {
        if (id === LOBBY_ID) return;
        set((state) => {
          const { [id]: deleted, ...remaining } = state.worlds;
          return { worlds: remaining };
        });
      },
      
      // === NODE MANAGEMENT ===
      
      updateNode: (worldId, nodeIndex, updates) => {
        set((state) => {
          const world = state.worlds[worldId];
          if (!world) return state;
          
          const newNodes = [...world.nodes];
          newNodes[nodeIndex] = { ...newNodes[nodeIndex], ...updates };
          
          return {
            worlds: {
              ...state.worlds,
              [worldId]: { ...world, nodes: newNodes, updatedAt: Date.now() }
            }
          };
        });
      },
      
      unlockNode: (worldId, nodeIndex) => {
        const state = get();
        const world = state.worlds[worldId];
        if (!world) return false;
        
        const node = world.nodes[nodeIndex];
        if (!node || node.isUnlocked) return true;  // Already unlocked
        
        const cost = node.unlockCost || 0;
        if (state.totalHz < cost) {
          console.log(`[WorldStore] Not enough Hz. Have: ${state.totalHz}, Need: ${cost}`);
          return false;
        }
        
        // Spend Hz and unlock
        const visuals = UNLOCKED_VISUALS[nodeIndex] || { icon: '✨', color: '#00d9ff' };
        
        set((s) => {
          const newNodes = [...s.worlds[worldId].nodes];
          newNodes[nodeIndex] = {
            ...newNodes[nodeIndex],
            isUnlocked: true,
            type: 'MODULE',
            status: 'ACTIVE',
            icon: visuals.icon,
            color: visuals.color,
          };
          
          // Update unlock mission if applicable
          const newMissions = s.missions.map(m => 
            m.id === 'mission-unlock-forge' && nodeIndex === 1
              ? { ...m, isCompleted: true }
              : m
          );
          
          return {
            totalHz: s.totalHz - cost,
            worlds: {
              ...s.worlds,
              [worldId]: { ...s.worlds[worldId], nodes: newNodes, updatedAt: Date.now() }
            },
            missions: newMissions,
          };
        });
        
        console.log(`[WorldStore] Unlocked node ${nodeIndex} for ${cost} Hz`);
        return true;
      },
      
      assignWorldToNode: (worldId, nodeIndex, childWorldId) => {
        const childWorld = get().worlds[childWorldId];
        if (!childWorld) return;
        
        set((state) => {
          const world = state.worlds[worldId];
          if (!world) return state;
          
          const newNodes = [...world.nodes];
          newNodes[nodeIndex] = {
            ...newNodes[nodeIndex],
            type: 'WORLD',
            label: childWorld.name,
            icon: childWorld.icon,
            color: childWorld.color,
            linkedWorldId: childWorldId,
            status: 'ACTIVE',
            isUnlocked: true,
          };
          
          return {
            worlds: {
              ...state.worlds,
              [worldId]: { ...world, nodes: newNodes, updatedAt: Date.now() },
              [childWorldId]: { ...childWorld, parentWorldId: worldId, parentNodeIndex: nodeIndex },
            }
          };
        });
      },
      
      // === NAVIGATION ===
      
      navigateToWorld: (worldId) => {
        const world = get().worlds[worldId];
        if (!world) return;
        
        set((state) => ({
          navigation: {
            ...state.navigation,
            currentWorldId: worldId,
            worldStack: [...state.navigation.worldStack, worldId],
            isTransitioning: false,
            transitionDirection: null,
            targetWorldId: null,
          }
        }));
      },
      
      navigateBack: () => {
        const { worldStack } = get().navigation;
        if (worldStack.length <= 1) return;
        
        const newStack = worldStack.slice(0, -1);
        set((state) => ({
          navigation: {
            ...state.navigation,
            currentWorldId: newStack[newStack.length - 1],
            worldStack: newStack,
          }
        }));
      },
      
      navigateToLobby: () => {
        set((state) => ({
          navigation: { ...state.navigation, currentWorldId: LOBBY_ID, worldStack: [LOBBY_ID] }
        }));
      },
      
      startTransition: (direction, targetId) => {
        set((state) => ({
          navigation: {
            ...state.navigation,
            isTransitioning: true,
            transitionDirection: direction,
            targetWorldId: targetId,
          }
        }));
      },
      
      completeTransition: () => {
        const { targetWorldId } = get().navigation;
        if (targetWorldId) get().navigateToWorld(targetWorldId);
        
        set((state) => ({
          navigation: {
            ...state.navigation,
            isTransitioning: false,
            transitionDirection: null,
            targetWorldId: null,
          }
        }));
      },
      
      // === HZ & MISSIONS ===
      
      addHz: (amount) => {
        set((state) => ({ totalHz: state.totalHz + amount }));
        console.log(`[WorldStore] Added ${amount} Hz. Total: ${get().totalHz}`);
      },
      
      spendHz: (amount) => {
        if (get().totalHz < amount) return false;
        set((state) => ({ totalHz: state.totalHz - amount }));
        return true;
      },
      
      completeMission: (missionId) => {
        const mission = get().missions.find(m => m.id === missionId);
        if (!mission || mission.isCompleted) return;
        
        set((state) => ({
          totalHz: state.totalHz + mission.reward,
          missions: state.missions.map(m =>
            m.id === missionId ? { ...m, isCompleted: true } : m
          ),
        }));
        
        console.log(`[WorldStore] Mission complete: ${mission.title} (+${mission.reward} Hz)`);
      },
      
      getAvailableMissions: () => {
        return get().missions.filter(m => m.isAvailable && !m.isCompleted);
      },
      
      // === GETTERS ===
      
      getCurrentWorld: () => {
        const { currentWorldId } = get().navigation;
        return get().worlds[currentWorldId] || null;
      },
      
      getWorld: (id) => get().worlds[id] || null,
      
      getWorldPath: () => {
        return get().navigation.worldStack
          .map(id => get().worlds[id])
          .filter(Boolean) as World[];
      },
      
      getNodeConfig: (worldId, nodeIndex) => {
        const world = get().worlds[worldId];
        return world?.nodes[nodeIndex] || null;
      },
      
      canUnlock: (cost) => get().totalHz >= cost,
      
      // === RESET ===
      
      resetAll: () => {
        set({
          worlds: { [LOBBY_ID]: DEFAULT_LOBBY },
          missions: STARTER_MISSIONS,
          totalHz: 0,
          navigation: {
            currentWorldId: LOBBY_ID,
            worldStack: [LOBBY_ID],
            isTransitioning: false,
            transitionDirection: null,
            targetWorldId: null,
          },
        });
        console.log('[WorldStore] Reset complete');
      },
    }),
    { 
      name: 'god-world-store-v2',  // New version to avoid old data conflicts
      version: 2,
    }
  )
);

