// core/Geometry.ts
// The Physics Engine: Enforcing K4 Tetrahedral Connectivity
// "Stability through Geometry."

export type NodeID = string;

interface Vector3 {
  x: number;
  y: number;
  z: number;
}

// A Node in the Mesh (The Sovereign Operator)
export interface Operator {
  id: NodeID;
  position: Vector3; // Logical or Physical proximity
  connections: Set<NodeID>;
  isAnchor: boolean; // True if this node is a Trimtab/Gateway
}

// The K4 Tetrahedron: The minimum structural system in Universe (Fuller)
export class Tetrahedron {
  operators: Map<NodeID, Operator>;

  constructor() {
    this.operators = new Map();
  }

  // Add an Operator to the mesh
  addOperator(id: NodeID, isAnchor: boolean = false): void {
    if (this.operators.size >= 4) {
      console.warn("K4 Cluster Full. Initiating replication...");
      // In a real implementation, this would trigger a new cluster spawn
    }
    
    this.operators.set(id, {
      id,
      position: { x: 0, y: 0, z: 0 }, // Calibration needed
      connections: new Set(),
      isAnchor
    });
  }

  // Connect two operators (Creating the Edge)
  connect(a: NodeID, b: NodeID): boolean {
    const opA = this.operators.get(a);
    const opB = this.operators.get(b);

    if (!opA || !opB) return false;

    // The Delta Connection (Bidirectional)
    opA.connections.add(b);
    opB.connections.add(a);
    
    return true;
  }

  // Check System Integrity (Is it a stable mesh?)
  checkIntegrity(): string {
    // A K4 Tetrahedron requires every node to connect to every other node
    let unstableNodes = 0;
    
    this.operators.forEach(op => {
      if (op.connections.size < 3) unstableNodes++;
    });

    if (unstableNodes === 0 && this.operators.size === 4) {
      return "STATUS: GREEN BOARD (Geometric Stability Achieved)";
    } else {
      return `STATUS: DRIFT DETECTED (${unstableNodes} unstable nodes)`;
    }
  }
}
