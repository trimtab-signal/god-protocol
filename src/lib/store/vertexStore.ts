import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * NODE STATUS - Behavioral State
 * Affects visual appearance and pulse rate.
 */
export type NodeStatus = 'STABLE' | 'WARNING' | 'CRITICAL' | 'OFFLINE';

/**
 * NODE TYPE - Determines Navigation Behavior
 * - MODULE: Opens a specific page/route
 * - WORLD: Dives into a child tetrahedron (fractal depth)
 * - TOOL: Opens a utility interface
 */
export type NodeType = 'MODULE' | 'WORLD' | 'TOOL';

/**
 * NODE CONFIG - The Complete Definition
 * 
 * Each vertex can be:
 * - Empty (isEmpty: true) → Click to configure
 * - Module (type: 'MODULE') → Click to open page
 * - World (type: 'WORLD') → Click to dive deeper (fractal)
 * - Tool (type: 'TOOL') → Click to open utility
 */
export interface NodeConfig {
  id: number;
  label: string;
  path: string;
  color: string;
  status: NodeStatus;
  isEmpty: boolean;
  
  // World Navigation (Fractal Depth)
  type: NodeType;
  linkedWorldId?: string; // If type === 'WORLD', this is the world to dive into
  
  // Visual Customization
  icon?: string;
  description?: string;
}

interface VertexState {
  nodes: Record<number, NodeConfig>;
  updateNode: (id: number, config: Partial<NodeConfig>) => void;
  getNodeConfig: (id: number) => NodeConfig;
  resetNodes: () => void;
}

/**
 * DEFAULT NODES - Pre-configured for Demo
 * In a real system, these would start empty.
 */
const DEFAULT_NODES: Record<number, NodeConfig> = {
  0: { 
    id: 0, 
    label: 'MISSION', 
    path: '/dashboard', 
    color: '#3b82f6', 
    status: 'STABLE', 
    isEmpty: false,
    type: 'MODULE',
    icon: '🛰️',
    description: 'Mission Control Dashboard',
  },
  1: { 
    id: 1, 
    label: 'FORGE', 
    path: '/workbench', 
    color: '#a855f7', 
    status: 'STABLE', 
    isEmpty: false,
    type: 'MODULE',
    icon: '⚒️',
    description: 'Module Fabrication',
  },
  2: { 
    id: 2, 
    label: 'DOCS', 
    path: '/docs/briefing', 
    color: '#eab308', 
    status: 'STABLE', 
    isEmpty: false,
    type: 'MODULE',
    icon: '📜',
    description: 'Knowledge Base',
  },
  3: { 
    id: 3, 
    label: 'GOV', 
    path: '/governance/monolith', 
    color: '#ef4444', 
    status: 'STABLE', 
    isEmpty: false,
    type: 'MODULE',
    icon: '💠',
    description: 'Governance Protocol',
  },
};

/**
 * EMPTY NODES - For Fresh Start Experience
 * Uncomment to start with empty tetrahedron.
 */
// const EMPTY_NODES: Record<number, NodeConfig> = {
//   0: { id: 0, label: 'EMPTY', path: '', color: '#333333', status: 'OFFLINE', isEmpty: true, type: 'MODULE' },
//   1: { id: 1, label: 'EMPTY', path: '', color: '#333333', status: 'OFFLINE', isEmpty: true, type: 'MODULE' },
//   2: { id: 2, label: 'EMPTY', path: '', color: '#333333', status: 'OFFLINE', isEmpty: true, type: 'MODULE' },
//   3: { id: 3, label: 'EMPTY', path: '', color: '#333333', status: 'OFFLINE', isEmpty: true, type: 'MODULE' },
// };

export const useVertexStore = create<VertexState>()(
  persist(
    (set, get) => ({
      nodes: DEFAULT_NODES,
      
      updateNode: (id, config) => set((state) => ({
        nodes: { 
          ...state.nodes, 
          [id]: { 
            ...state.nodes[id], 
            ...config, 
            isEmpty: config.isEmpty ?? false 
          } 
        }
      })),
      
      getNodeConfig: (id) => get().nodes[id] || DEFAULT_NODES[0],
      
      resetNodes: () => set({ nodes: DEFAULT_NODES }),
    }),
    { name: 'god-vertex-config' }
  )
);
