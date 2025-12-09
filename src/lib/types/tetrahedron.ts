/**
 * TETRAHEDRON TYPES - Fractal Navigation System
 * 
 * Defines the structure for recursive tetrahedron navigation.
 * Every room is a tetrahedron. Every vertex is a portal or page.
 */

export type VertexId = string; // e.g., "base:0", "forge:1"
export type TetrahedronId = string; // e.g., "onboarding", "base", "forge"

/**
 * NODE TYPE - Determines Navigation Behavior
 * - MODULE: Opens a specific page/route
 * - WORLD: Dives into a child tetrahedron (fractal depth)
 * - TOOL: Opens a utility interface
 */
export type NodeType = 'MODULE' | 'WORLD' | 'TOOL';

export interface VertexConfig {
  id: VertexId;
  label: string;
  icon?: string;
  route?: string; // If route exists, navigate to page
  childTetrahedronId?: TetrahedronId; // If child exists, show new tetrahedron
  unlockCost?: number; // Hz required to unlock (undefined = always unlocked)
  description?: string;
  
  // World Navigation (Fractal Depth)
  isEmpty?: boolean; // True if node is unconfigured
  type?: NodeType; // MODULE, WORLD, or TOOL
  linkedWorldId?: string; // If type === 'WORLD', the world ID to dive into
}

export interface TetrahedronConfig {
  id: TetrahedronId;
  parentId?: TetrahedronId; // Parent tetrahedron (for back navigation)
  parentVertex?: 0 | 1 | 2 | 3; // Which vertex in parent led here
  vertices: [VertexConfig, VertexConfig, VertexConfig, VertexConfig];
  title?: string;
  description?: string;
  depth?: number; // Recursive depth (0 = root)
}

/**
 * TETRAHEDRON CONFIGS - The Fractal Universe
 * 
 * Defines all possible tetrahedrons in the system.
 * Each tetrahedron has 4 vertices, each vertex can lead to:
 * - A route (page navigation)
 * - A child tetrahedron (recursive navigation)
 * - Both (route + child for complex flows)
 */
export const TETRAHEDRON_CONFIGS: Record<TetrahedronId, TetrahedronConfig> = {
  // ONBOARDING TETRAHEDRON (Entry point)
  onboarding: {
    id: 'onboarding',
    depth: 0,
    title: 'Welcome to G.O.D.',
    description: 'Choose your path',
    vertices: [
      {
        id: 'onboarding:0',
        label: 'WHO',
        icon: '👤',
        route: '/onboarding/identity',
        description: 'Create your identity',
      },
      {
        id: 'onboarding:1',
        label: 'LINK',
        icon: '🔗',
        route: '/onboarding/network',
        description: 'Connect to your pod',
      },
      {
        id: 'onboarding:2',
        label: 'LEARN',
        icon: '📚',
        route: '/onboarding/tutorial',
        description: 'Learn the basics',
      },
      {
        id: 'onboarding:3',
        label: 'GO',
        icon: '🚀',
        childTetrahedronId: 'base',
        description: 'Enter the mesh',
      },
    ],
  },

  // BASE TETRAHEDRON (Main world)
  base: {
    id: 'base',
    parentId: 'onboarding',
    parentVertex: 3,
    depth: 1,
    title: 'Mission Control',
    description: 'Your command center',
    vertices: [
      {
        id: 'base:0',
        label: 'MISSION',
        icon: '🛰️',
        route: '/dashboard',
        description: 'Mission Control',
        // Always unlocked
      },
      {
        id: 'base:1',
        label: 'FORGE',
        icon: '⚒️',
        childTetrahedronId: 'forge',
        unlockCost: 100, // 100 Hz to unlock
        description: 'Create and build',
      },
      {
        id: 'base:2',
        label: 'DOCS',
        icon: '📜',
        childTetrahedronId: 'docs',
        unlockCost: 250, // 250 Hz to unlock
        description: 'Knowledge base',
      },
      {
        id: 'base:3',
        label: 'GOV',
        icon: '💠',
        childTetrahedronId: 'governance',
        unlockCost: 500, // 500 Hz to unlock
        description: 'Governance',
      },
    ],
  },

  // FORGE TETRAHEDRON
  forge: {
    id: 'forge',
    parentId: 'base',
    parentVertex: 1,
    depth: 2,
    title: 'The Forge',
    description: 'Create and build',
    vertices: [
      {
        id: 'forge:0',
        label: 'WIDGET',
        icon: '🎛️',
        route: '/workbench/widget',
        description: 'Widget Foundry',
      },
      {
        id: 'forge:1',
        label: 'NOMAD',
        icon: '🧠',
        route: '/workbench/forge',
        description: "Nomad's Forge",
      },
      {
        id: 'forge:2',
        label: 'LIBRARY',
        icon: '📚',
        childTetrahedronId: 'library',
        description: 'Module Library',
      },
      {
        id: 'forge:3',
        label: 'EXPORT',
        icon: '📤',
        route: '/workbench/export',
        description: 'Export modules',
      },
    ],
  },

  // DOCS TETRAHEDRON
  docs: {
    id: 'docs',
    parentId: 'base',
    parentVertex: 2,
    depth: 2,
    title: 'Documentation',
    description: 'Knowledge base',
    vertices: [
      {
        id: 'docs:0',
        label: 'BRIEFING',
        icon: '🗺️',
        route: '/docs/briefing',
        description: 'Mission briefing',
      },
      {
        id: 'docs:1',
        label: 'PROMPT',
        icon: '📝',
        route: '/docs/master-prompt',
        description: 'Master prompt',
      },
      {
        id: 'docs:2',
        label: 'ARCHIVE',
        icon: '📦',
        route: '/docs/archive',
        description: 'Document archive',
      },
      {
        id: 'docs:3',
        label: 'GUIDE',
        icon: '📖',
        route: '/docs/guide',
        description: 'User guide',
      },
    ],
  },

  // GOVERNANCE TETRAHEDRON
  governance: {
    id: 'governance',
    parentId: 'base',
    parentVertex: 3,
    depth: 2,
    title: 'Governance',
    description: 'Decision making',
    vertices: [
      {
        id: 'governance:0',
        label: 'MONOLITH',
        icon: '🗳️',
        route: '/governance/monolith',
        description: 'The Monolith',
      },
      {
        id: 'governance:1',
        label: 'KEYS',
        icon: '🔑',
        route: '/settings/keys',
        description: 'Key management',
      },
      {
        id: 'governance:2',
        label: 'ORACLE',
        icon: '👁️',
        route: '/settings/intelligence',
        description: 'Local Oracle',
      },
      {
        id: 'governance:3',
        label: 'ABDICATE',
        icon: '🚪',
        route: '/settings/danger',
        description: 'Exit protocol',
      },
    ],
  },

  // LIBRARY TETRAHEDRON (Recursive depth 3)
  library: {
    id: 'library',
    parentId: 'forge',
    parentVertex: 2,
    depth: 3,
    title: 'Module Library',
    description: 'Browse and install',
    vertices: [
      {
        id: 'library:0',
        label: 'BROWSE',
        icon: '🔍',
        route: '/modules',
        description: 'Browse modules',
      },
      {
        id: 'library:1',
        label: 'MINE',
        icon: '⛏️',
        route: '/modules/mine',
        description: 'My modules',
      },
      {
        id: 'library:2',
        label: 'COMMUNITY',
        icon: '🌐',
        childTetrahedronId: 'community',
        description: 'Community modules',
      },
      {
        id: 'library:3',
        label: 'SETTINGS',
        icon: '⚙️',
        route: '/modules/settings',
        description: 'Library settings',
      },
    ],
  },

  // COMMUNITY TETRAHEDRON (Recursive depth 4)
  community: {
    id: 'community',
    parentId: 'library',
    parentVertex: 2,
    depth: 4,
    title: 'Community',
    description: 'Shared modules',
    vertices: [
      {
        id: 'community:0',
        label: 'FEATURED',
        icon: '⭐',
        route: '/modules/community/featured',
        description: 'Featured modules',
      },
      {
        id: 'community:1',
        label: 'TRENDING',
        icon: '📈',
        route: '/modules/community/trending',
        description: 'Trending now',
      },
      {
        id: 'community:2',
        label: 'NEW',
        icon: '🆕',
        route: '/modules/community/new',
        description: 'New releases',
      },
      {
        id: 'community:3',
        label: 'TOP',
        icon: '🏆',
        route: '/modules/community/top',
        description: 'Top modules',
      },
    ],
  },
};

/**
 * Get tetrahedron config by ID
 */
export function getTetrahedronConfig(id: TetrahedronId): TetrahedronConfig | null {
  return TETRAHEDRON_CONFIGS[id] || null;
}

/**
 * Get vertex config by ID
 */
export function getVertexConfig(vertexId: VertexId): VertexConfig | null {
  for (const config of Object.values(TETRAHEDRON_CONFIGS)) {
    const vertex = config.vertices.find(v => v.id === vertexId);
    if (vertex) return vertex;
  }
  return null;
}




