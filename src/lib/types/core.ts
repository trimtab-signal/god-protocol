/**
 * BRANDED TYPES & CORE DATA STRUCTURES
 * 
 * These types prevent "mission drift" at compile time.
 * A AgentId is not just a string - it's a cryptographic identity.
 * A PodId is not just a string - it's a geometric proof.
 * 
 * System Context Terminology:
 * - Pod = Tetrahedron (K₄ complete graph)
 * - Agent = Vertex (individual person)
 */

// ============================================
// BRAND DECLARATIONS
// ============================================

declare const AgentIdBrand: unique symbol;
declare const PodIdBrand: unique symbol;
declare const EdgeIdBrand: unique symbol;
declare const VertexIndexBrand: unique symbol;

// ============================================
// BRANDED TYPES
// ============================================

/**
 * An agent's cryptographic identity
 * Cannot be accidentally used as a regular string
 */
export type AgentId = string & { readonly [AgentIdBrand]: typeof AgentIdBrand };

/**
 * A pod's (tetrahedron's) unique identifier
 * Proves K₄ topology exists
 */
export type PodId = string & { readonly [PodIdBrand]: typeof PodIdBrand };

/**
 * An edge connecting two vertices
 * Represents a relationship in the complete graph
 */
export type EdgeId = string & { readonly [EdgeIdBrand]: typeof EdgeIdBrand };

/**
 * A vertex index (0-3 only)
 * Type-level enforcement of exactly 4 vertices
 */
export type VertexIndex = 0 | 1 | 2 | 3;

// ============================================
// STATE TYPES
// ============================================

/**
 * Vertex state (health status)
 */
export type VertexState = 
  | 'HEALTHY'      // All systems operational
  | 'WARNING'      // Needs attention (7+ days since meeting)
  | 'DEGRADED'     // Critical (14+ days since meeting)
  | 'EMERGENCY'    // Emergency button pressed
  | 'MEMORIAL';    // Vertex lost (K₄ → K₃ transition)

/**
 * Edge state (relationship health)
 */
export type EdgeState =
  | 'STRONG'       // Active, frequent communication
  | 'WEAK'         // Degraded, infrequent contact
  | 'FORMING'      // New relationship establishing
  | 'BREAKING'     // Relationship dissolving
  | 'MEMORIAL'     // Edge to memorial vertex
  | 'POTENTIAL';   // Possible future connection

// ============================================
// CORE DATA STRUCTURES
// ============================================

/**
 * A vertex in the tetrahedron (pod)
 * Represents one person in the K₄ structure
 */
export interface Vertex {
  readonly id: AgentId;
  readonly index: VertexIndex;
  readonly name: string;
  readonly address: string; // Ethereum address
  readonly position: readonly [number, number, number]; // 3D coordinates
  state: VertexState;
  lastSeen: Date;
  emergencyContact?: string;
}

/**
 * An edge in the complete graph
 * Represents a relationship between two vertices
 */
export interface Edge {
  readonly id: EdgeId;
  readonly vertices: readonly [VertexIndex, VertexIndex];
  state: EdgeState;
  strength: number; // 0-1, based on interaction frequency
  lastInteraction: Date;
}

/**
 * A pod (tetrahedron) - K₄ complete graph
 * The atomic unit of the G.O.D. mesh
 * 
 * CRITICAL: This uses TUPLES, not arrays
 * TypeScript enforces exactly 4 vertices and 6 edges at compile time
 */
export interface Pod {
  readonly id: PodId;
  
  /**
   * EXACTLY 4 vertices (tuple enforces this)
   * Not 3, not 5, EXACTLY 4
   */
  readonly vertices: readonly [Vertex, Vertex, Vertex, Vertex];
  
  /**
   * EXACTLY 6 edges (complete graph K₄)
   * Every vertex connected to every other vertex
   */
  readonly edges: readonly [Edge, Edge, Edge, Edge, Edge, Edge];
  
  readonly formationTimestamp: Date;
  lastPhysicalMeeting: Date | null;
  meetingsThisMonth: number;
}

/**
 * Alias for backward compatibility with spec document
 */
export type Tetrahedron = Pod;

// ============================================
// VALIDATION FUNCTIONS
// ============================================

/**
 * Runtime validation (defense in depth)
 * Type system prevents compile-time errors
 * This catches runtime violations
 */
export function validateTopology(pod: Pod): void {
  // Check vertex count
  if (pod.vertices.length !== 4) {
    throw new Error(
      `CONSTITUTIONAL VIOLATION: Pod must have exactly 4 vertices, got ${pod.vertices.length}`
    );
  }
  
  // Check edge count
  if (pod.edges.length !== 6) {
    throw new Error(
      `CONSTITUTIONAL VIOLATION: K₄ complete graph must have exactly 6 edges, got ${pod.edges.length}`
    );
  }
  
  // Check all vertices have unique IDs
  const ids = pod.vertices.map(v => v.id);
  const uniqueIds = new Set(ids);
  if (uniqueIds.size !== 4) {
    throw new Error(
      `CONSTITUTIONAL VIOLATION: All vertex IDs must be unique`
    );
  }
  
  // Check all vertex indices are 0-3
  pod.vertices.forEach(v => {
    if (v.index < 0 || v.index > 3) {
      throw new Error(
        `CONSTITUTIONAL VIOLATION: Vertex index must be 0-3, got ${v.index}`
      );
    }
  });
  
  // Check physical meeting requirement
  const daysSinceMeeting = pod.lastPhysicalMeeting
    ? (Date.now() - pod.lastPhysicalMeeting.getTime()) / (1000 * 60 * 60 * 24)
    : Infinity;
  
  if (daysSinceMeeting > 7) {
    console.warn(
      `WARNING: ${daysSinceMeeting.toFixed(1)} days since last physical meeting (max 7 allowed)`
    );
  }
  
  if (pod.meetingsThisMonth < 4) {
    console.warn(
      `WARNING: Only ${pod.meetingsThisMonth} meetings this month (min 4 required)`
    );
  }
}

/**
 * Alias for backward compatibility
 */
export const validateTetrahedron = validateTopology;

/**
 * Check if system can transition from WYE to DELTA
 * 
 * WYE = 4 vertices connected to center (home view)
 * DELTA = 3 vertices in closed loop (module view)
 * 
 * Conditions for transition:
 * 1. Valid vertex selected
 * 2. System balanced (all 3 stable)
 * 3. Geometrically valid (forms equilateral triangle)
 */
export function canTransitionWyeToDelta(
  pod: Pod,
  selectedIndex: VertexIndex
): boolean {
  // Get selected vertex and its 2 neighbors
  const selected = pod.vertices[selectedIndex];
  const others = pod.vertices.filter((_, i) => i !== selectedIndex);
  
  // Pick 2 neighbors (for 3-vertex delta)
  const delta = [selected, others[0], others[1]];
  
  // Check 1: All vertices must be stable (not EMERGENCY or MEMORIAL)
  const allStable = delta.every(v => 
    v.state === 'HEALTHY' || v.state === 'WARNING'
  );
  
  if (!allStable) return false;
  
  // Check 2: Load balance (vertex states within acceptable variance)
  const states = delta.map(v => v.state === 'HEALTHY' ? 1 : 0.8);
  const maxState = Math.max(...states);
  const minState = Math.min(...states);
  const variance = (maxState - minState) / maxState;
  
  if (variance > 0.2) return false; // Max 20% variance
  
  // Check 3: Geometric validity (triangle should be roughly equilateral)
  const [v1, v2, v3] = delta.map(v => v.position);
  const dist = (p1: readonly [number, number, number], p2: readonly [number, number, number]) => {
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const dz = p2[2] - p1[2];
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
  };
  
  const edge1 = dist(v1, v2);
  const edge2 = dist(v2, v3);
  const edge3 = dist(v3, v1);
  const avgEdge = (edge1 + edge2 + edge3) / 3;
  
  // All edges within 10% of average = valid delta
  const isEquilateral = [edge1, edge2, edge3].every(e =>
    Math.abs(e - avgEdge) / avgEdge < 0.1
  );
  
  return isEquilateral;
}

// ============================================
// FACTORY FUNCTIONS (Type Guards)
// ============================================

/**
 * Create a branded AgentId from a string
 * Only way to create AgentId type (controlled constructor)
 */
export function createAgentId(id: string): AgentId {
  if (!id || id.length < 10) {
    throw new Error('Invalid agent ID');
  }
  return id as AgentId;
}

/**
 * Alias for backward compatibility
 */
export const createUserId = createAgentId;

/**
 * Create a branded PodId
 */
export function createPodId(id: string): PodId {
  if (!id || id.length < 10) {
    throw new Error('Invalid pod ID');
  }
  return id as PodId;
}

/**
 * Alias for backward compatibility
 */
export const createTetrahedronId = createPodId;

/**
 * Create a branded EdgeId
 */
export function createEdgeId(v1: VertexIndex, v2: VertexIndex): EdgeId {
  if (v1 === v2) {
    throw new Error('Edge must connect different vertices');
  }
  const sorted = [v1, v2].sort();
  return `edge-${sorted[0]}-${sorted[1]}` as EdgeId;
}

// ============================================
// POD HELPER FUNCTIONS
// ============================================

/**
 * Check if pod is healthy
 * Requires: 4 meetings/month, max 7 days between
 */
export function isPodHealthy(pod: Pod): boolean {
  // Check physical meeting requirement
  const daysSinceMeeting = pod.lastPhysicalMeeting
    ? (Date.now() - pod.lastPhysicalMeeting.getTime()) / (1000 * 60 * 60 * 24)
    : Infinity;
  
  const meetingIntervalOk = daysSinceMeeting <= 7;
  const meetingsThisMonthOk = pod.meetingsThisMonth >= 4;
  
  return meetingIntervalOk && meetingsThisMonthOk;
}

/**
 * Graceful degradation check
 * Returns true if 3/4 vertices are HEALTHY or WARNING
 */
export function podHasQuorum(pod: Pod): boolean {
  const stableStates: VertexState[] = ['HEALTHY', 'WARNING'];
  const stableCount = pod.vertices.filter(v => 
    stableStates.includes(v.state)
  ).length;
  
  // 3 of 4 must be stable
  return stableCount >= 3;
}

