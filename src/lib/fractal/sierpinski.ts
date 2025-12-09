/**
 * SIERPINSKI GASKET SCALING
 * 
 * Implements Fullerian fractal scaling for mesh expansion.
 * Order 1: Single Tetrahedron (4 vertices)
 * Order 2: Cluster of 4 Tetrahedrons (16 vertices)
 * Order 3: Cluster of 16 Tetrahedrons (64 vertices)
 */

export interface TetrahedronCluster {
  order: number;
  centerTetrahedron: {
    id: string;
    vertices: string[];
  };
  surroundingTetrahedrons: Array<{
    id: string;
    vertices: string[];
    status: 'ACTIVE' | 'GHOST' | 'TARGET';
  }>;
}

/**
 * Calculate the number of vertices at a given order
 */
export function getVertexCountAtOrder(order: number): number {
  return Math.pow(4, order);
}

/**
 * Calculate the number of tetrahedrons at a given order
 */
export function getTetrahedronCountAtOrder(order: number): number {
  return Math.pow(4, order - 1);
}

/**
 * Generate Sierpinski Gasket structure
 * 
 * For Order 2: 4 tetrahedrons arranged around a center
 */
export function generateSierpinskiStructure(
  currentTetrahedronId: string,
  currentVertices: string[],
  order: number = 2
): TetrahedronCluster {
  if (order === 1) {
    // Order 1: Just the current tetrahedron
    return {
      order: 1,
      centerTetrahedron: {
        id: currentTetrahedronId,
        vertices: currentVertices,
      },
      surroundingTetrahedrons: [],
    };
  }

  // Order 2: 4 ghost tetrahedrons surrounding the center
  const surroundingTetrahedrons = Array.from({ length: 4 }, (_, i) => ({
    id: `ghost-tetra-${i + 1}`,
    vertices: [`ghost-v-${i * 4 + 1}`, `ghost-v-${i * 4 + 2}`, `ghost-v-${i * 4 + 3}`, `ghost-v-${i * 4 + 4}`],
    status: 'GHOST' as const,
  }));

  return {
    order,
    centerTetrahedron: {
      id: currentTetrahedronId,
      vertices: currentVertices,
    },
    surroundingTetrahedrons,
  };
}

/**
 * Get target tetrahedrons for linking
 * 
 * Returns the 3 tetrahedrons that, when linked, would form an Order 2 cluster
 */
export function getTargetTetrahedrons(cluster: TetrahedronCluster): string[] {
  return cluster.surroundingTetrahedrons
    .filter(t => t.status === 'GHOST' || t.status === 'TARGET')
    .slice(0, 3)
    .map(t => t.id);
}

