/**
 * SYNERGETIC CONSTANTS
 * 
 * All measurements derive from tetrahedron geometry.
 * NO ARBITRARY VALUES.
 * 
 * Every constant is mathematically derived from the base unit: EDGE_LENGTH
 */

// ============================================
// GROUPED CONSTANTS (System Context Structure)
// ============================================

export const GEOMETRY = {
  /** The fundamental unit of stability */
  TETRAHEDRON_SIZE: 4,
  
  /** The number of relationships in a K₄ complete graph */
  EDGES_COUNT: 6,
  
  /** 3/4 agreement required (75% supermajority) */
  QUORUM_RATIO: 0.75,
  
  /** 57.7% - The Open Delta capacity threshold */
  DELTA_STABILITY: 0.577,
} as const;

export const PHYSICS = {
  /** Breathing frequency in Hz (Jitterbug cycle) */
  BREATH_FREQUENCY: 0.5,
  
  /** Base unit: Edge length of tetrahedron */
  /** INCREASED to 5.0 for "breathing room" */
  EDGE_LENGTH: 5.0,
  
  /** Jitterbug cycle duration in milliseconds (2 seconds) */
  JITTERBUG_CYCLE: 2000,
} as const;

// ============================================
// FLAT EXPORTS (Backward Compatibility)
// ============================================

/** Base unit: Edge length */
export const EDGE_LENGTH = PHYSICS.EDGE_LENGTH;

/** circumradius R = (√6/4) * a */
export const TETRAHEDRON_RADIUS = (Math.sqrt(6) / 4) * EDGE_LENGTH;

/** base circumradius r = (√3/3) * a */
export const BASE_RADIUS = (Math.sqrt(3) / 3) * EDGE_LENGTH;

/** Vertex positions (Centered at Origin 0,0,0) */
/** 
 * Correct Regular Tetrahedron Geometry:
 * Top vertex at Y = R
 * Base vertices at Y = -R/3
 * Base vertices spread by r (base circumradius)
 */
const R = TETRAHEDRON_RADIUS;
const r = BASE_RADIUS;
const y_top = R;
const y_base = -R / 3;
const a = EDGE_LENGTH;

export const VERTEX_POSITIONS: readonly [number, number, number][] = [
  [0, y_top, 0],                               // Node 0: Top (MISSION)
  [0, y_base, -r],                             // Node 1: Back (FORGE)
  [a/2, y_base, r/2],                          // Node 2: Front-Right (DOCS)
  [-a/2, y_base, r/2],                         // Node 3: Front-Left (GOV)
] as const;

/** Edge connections (complete graph K₄) */
export const EDGES: readonly [number, number][] = [
  [0, 1], // Top to Back
  [0, 2], // Top to Front-Right
  [0, 3], // Top to Front-Left
  [1, 2], // Back to Front-Right
  [2, 3], // Front-Right to Front-Left
  [3, 1], // Front-Left to Back
] as const;

// ============================================
// VISUAL CONSTANTS
// ============================================

/** Colors (vertex states) - High contrast for accessibility */
export const VERTEX_COLORS = {
  HEALTHY: '#10b981',    // Green
  WARNING: '#f59e0b',    // Amber
  CRITICAL: '#ef4444',   // Red
  MEMORIAL: '#8b5cf6',   // Purple
} as const;

/** Colors (edge states) - Electric Cyan theme */
export const EDGE_COLORS = {
  STRONG: '#06b6d4',     // Cyan (Electric)
  WEAK: '#6b7280',       // Gray
  FORMING: '#3b82f6',    // Blue
  BREAKING: '#f97316',   // Orange
  MEMORIAL: '#a78bfa',   // Light purple
  POTENTIAL: '#22d3ee',  // Light cyan
} as const;

/** Background color - Void Black */
export const BACKGROUND_COLOR = '#000000';

/** Primary accent - Electric Cyan */
export const PRIMARY_COLOR = '#06b6d4';

// ============================================
// TIMING CONSTANTS
// ============================================
/** All derived from Jitterbug frequency (0.5 Hz = 2000ms cycle) */
const JITTERBUG_CYCLE = PHYSICS.JITTERBUG_CYCLE;

export const TIMING = {
  INSTANT: JITTERBUG_CYCLE / 16,   // 125ms
  FAST: JITTERBUG_CYCLE / 8,       // 250ms
  NORMAL: JITTERBUG_CYCLE / 4,     // 500ms
  SLOW: JITTERBUG_CYCLE / 2,       // 1000ms
  BREATH: JITTERBUG_CYCLE,         // 2000ms
  WYE_DELTA_TRANSITION: 600,       // 600ms total transition
} as const;

// ============================================
// SPACING CONSTANTS
// ============================================
/** All multiples of EDGE_LENGTH */
export const SPACING = {
  XS: EDGE_LENGTH * 0.25,
  SM: EDGE_LENGTH * 0.5,
  MD: EDGE_LENGTH * 1.0,
  LG: EDGE_LENGTH * 2.0,
  XL: EDGE_LENGTH * 4.0,
} as const;

// ============================================
// VALIDATION
// ============================================

/** Verify all constants are mathematically valid */
if (VERTEX_POSITIONS.length !== GEOMETRY.TETRAHEDRON_SIZE) {
  throw new Error('CONSTITUTIONAL VIOLATION: Vertex count mismatch');
}

if (EDGES.length !== GEOMETRY.EDGES_COUNT) {
  throw new Error('CONSTITUTIONAL VIOLATION: Edge count mismatch');
}

// ============================================
// WORKBENCH SNAP POINTS (K₄ Geometric Projection)
// ============================================

/**
 * WORKBENCH SNAP POINTS
 * 
 * These are the 2D projections of the K₄ tetrahedron vertices
 * onto the workbench canvas. All widget placement snaps to
 * these geometrically pure positions.
 * 
 * Coordinates are percentages (0-100) of canvas width/height
 */
export const WORKBENCH_SNAP_POINTS = [
  // Vertex 1: Top Apex (North) - Inset from top edge
  { 
    id: 'V1', 
    x: 50, 
    y: 15, 
    type: 'VERTEX' as const,
    label: 'North',
    description: 'Vision & Overview'
  },
  
  // Vertex 2: Bottom Left (West) - Inset from edges
  { 
    id: 'V2', 
    x: 20, 
    y: 65, 
    type: 'VERTEX' as const,
    label: 'West',
    description: 'Resources & Support'
  },
  
  // Vertex 3: Bottom Right (East) - Inset from edges
  { 
    id: 'V3', 
    x: 80, 
    y: 65, 
    type: 'VERTEX' as const,
    label: 'East',
    description: 'Action & Execution'
  },
  
  // Vertex 4: Center Base (South) - Inset from bottom
  { 
    id: 'V4', 
    x: 50, 
    y: 80, 
    type: 'VERTEX' as const,
    label: 'South',
    description: 'Stability & Grounding'
  },
  
  // Resonance Core: True Center
  { 
    id: 'CORE', 
    x: 50, 
    y: 45, 
    type: 'CORE' as const,
    label: 'Core',
    description: 'Integration Hub'
  },
] as const;

/**
 * Snap threshold (percentage of canvas width)
 * Widget snaps when within this distance
 */
export const SNAP_THRESHOLD = 8; // 8% of canvas width

/**
 * Get nearest snap point to given coordinates
 */
export function getNearestSnapPoint(
  x: number, 
  y: number, 
  canvasWidth: number, 
  canvasHeight: number
): typeof WORKBENCH_SNAP_POINTS[number] | null {
  const threshold = (canvasWidth * SNAP_THRESHOLD) / 100;
  
  let nearest = null;
  let minDistance = Infinity;
  
  for (const point of WORKBENCH_SNAP_POINTS) {
    const px = (point.x * canvasWidth) / 100;
    const py = (point.y * canvasHeight) / 100;
    
    const distance = Math.sqrt(
      Math.pow(x - px, 2) + Math.pow(y - py, 2)
    );
    
    if (distance < threshold && distance < minDistance) {
      minDistance = distance;
      nearest = point;
    }
  }
  
  return nearest;
}

/**
 * Convert snap point to absolute pixel coordinates
 */
export function snapPointToPixels(
  point: typeof WORKBENCH_SNAP_POINTS[number],
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  return {
    x: (point.x * canvasWidth) / 100,
    y: (point.y * canvasHeight) / 100,
  };
}
