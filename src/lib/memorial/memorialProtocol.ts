/**
 * MEMORIAL PROTOCOL
 * 
 * Handles graceful degradation when a node permanently leaves the mesh.
 * Implements K₄ → K₃ transition and Shamir's Secret Sharing for data preservation.
 */

import { useTetrahedronStore } from '../store/tetrahedronStore';
import { useNetworkStore } from '../store/networkStore';

export interface MemorialState {
  isActive: boolean;
  departedNodeId: string;
  transitionDate: number;
  quorumThreshold: number; // Changes from 3/4 to 2/3
  fragments: Map<string, string>; // nodeId -> encrypted fragment
}

/**
 * Check if a node should be memorialized (30 days offline)
 */
export function shouldMemorialize(nodeId: string, lastSeen: number): boolean {
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
  return Date.now() - lastSeen > THIRTY_DAYS;
}

/**
 * Transition from K₄ to K₃
 * 
 * When a node is memorialized:
 * 1. Remove the departed node from active vertices
 * 2. Update quorum threshold from 3/4 (75%) to 2/3 (66%)
 * 3. Trigger fragment distribution
 */
export function transitionK4ToK3(departedNodeId: string) {
  const { vertices, removeVertex } = useTetrahedronStore.getState();
  
  // Remove departed vertex
  removeVertex(departedNodeId);
  
  // Update quorum threshold
  const remainingVertices = vertices.filter(v => v.id !== departedNodeId);
  const newQuorum = Math.ceil((remainingVertices.length * 2) / 3); // 2/3 of remaining
  
  console.log(`[Memorial] Transitioned to K₃. New quorum: ${newQuorum}/${remainingVertices.length}`);
  
  return {
    remainingVertices,
    quorumThreshold: newQuorum,
  };
}

/**
 * Shamir's Secret Sharing (simplified implementation)
 * 
 * Splits data into 3 fragments that require all 3 to reconstruct.
 * In production, use a proper cryptographic library.
 */
export function splitIntoFragments(data: string, numFragments: number = 3): string[] {
  // Simplified: In production, use proper Shamir's Secret Sharing
  // This is a placeholder that demonstrates the concept
  const fragmentSize = Math.ceil(data.length / numFragments);
  const fragments: string[] = [];
  
  for (let i = 0; i < numFragments; i++) {
    const start = i * fragmentSize;
    const end = Math.min(start + fragmentSize, data.length);
    fragments.push(data.slice(start, end));
  }
  
  return fragments;
}

/**
 * Reconstruct data from fragments
 */
export function reconstructFromFragments(fragments: string[]): string {
  // Simplified: In production, use proper Shamir's Secret Sharing reconstruction
  if (fragments.length < 3) {
    throw new Error('All 3 fragments required for reconstruction');
  }
  
  return fragments.join('');
}

/**
 * Distribute fragments to remaining nodes
 */
export function distributeFragments(
  encryptedData: string,
  remainingNodeIds: string[]
): Map<string, string> {
  const fragments = splitIntoFragments(encryptedData, 3);
  const distribution = new Map<string, string>();
  
  // Distribute one fragment to each remaining node
  remainingNodeIds.slice(0, 3).forEach((nodeId, index) => {
    distribution.set(nodeId, fragments[index]);
  });
  
  return distribution;
}

/**
 * Memorial Protocol Handler
 * 
 * Called when a node is confirmed permanently offline.
 */
export function executeMemorialProtocol(departedNodeId: string, nodeData: string) {
  const { vertices } = useTetrahedronStore.getState();
  const remainingNodeIds = vertices
    .filter(v => v.id !== departedNodeId)
    .map(v => v.id);
  
  if (remainingNodeIds.length < 3) {
    console.error('[Memorial] Not enough nodes for K₃ transition');
    return null;
  }
  
  // 1. Transition geometry
  const { remainingVertices, quorumThreshold } = transitionK4ToK3(departedNodeId);
  
  // 2. Encrypt and fragment data
  // In production, use proper encryption
  const encryptedData = btoa(nodeData); // Placeholder encryption
  
  // 3. Distribute fragments
  const fragments = distributeFragments(encryptedData, remainingNodeIds);
  
  // 4. Broadcast memorial state
  const { broadcastStateChange } = useNetworkStore.getState();
  broadcastStateChange('memorial-protocol', {
    departedNodeId,
    transitionDate: Date.now(),
    quorumThreshold,
    fragmentOwners: Array.from(fragments.keys()),
  }, 'CRITICAL');
  
  return {
    memorialState: {
      isActive: true,
      departedNodeId,
      transitionDate: Date.now(),
      quorumThreshold,
      fragments,
    },
    remainingVertices,
  };
}

