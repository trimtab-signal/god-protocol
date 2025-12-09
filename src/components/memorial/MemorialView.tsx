'use client';

import { useTetrahedronStore } from '@/lib/store/tetrahedronStore';
import { useNetworkStore } from '@/lib/store/networkStore';
import { useEffect, useState } from 'react';

/**
 * MEMORIAL VIEW
 * 
 * Visualizes the K₃ triangle after a node has been memorialized.
 * Shows the graceful degradation of the mesh.
 */
export function MemorialView() {
  const { vertices } = useTetrahedronStore.getState();
  const { connections } = useNetworkStore.getState();
  const [memorialState, setMemorialState] = useState<any>(null);

  useEffect(() => {
    // Subscribe to memorial protocol updates
    const checkMemorial = () => {
      // Check if we're in K₃ state (3 vertices instead of 4)
      if (vertices.length === 3) {
        setMemorialState({
          isActive: true,
          quorumThreshold: 2, // 2/3 for K₃
        });
      } else {
        setMemorialState(null);
      }
    };

    checkMemorial();
    const interval = setInterval(checkMemorial, 5000);
    return () => clearInterval(interval);
  }, [vertices.length]);

  if (!memorialState) {
    return null; // Not in memorial state
  }

  return (
    <div className="p-6 bg-black border border-purple-500/30 rounded-lg">
      <h2 className="text-xl font-bold text-purple-400 mb-4">MEMORIAL PROTOCOL ACTIVE</h2>
      
      <div className="space-y-3 text-sm">
        <div className="text-gray-400">
          <div className="font-bold text-purple-400 mb-2">K₃ Triangle (Degraded State)</div>
          <div>Active Vertices: {vertices.length}</div>
          <div>Quorum Threshold: {memorialState.quorumThreshold}/{vertices.length} (66%)</div>
        </div>
        
        <div className="mt-4 p-3 bg-purple-500/10 border border-purple-500/30 rounded">
          <div className="text-purple-400 font-bold mb-1">Fragment Status</div>
          <div className="text-gray-400 text-xs">
            Data fragments distributed across remaining nodes.
            All 3 fragments required for reconstruction.
          </div>
        </div>
        
        <div className="text-yellow-400 text-xs mt-2">
          ⚠️ Governance security reduced. Mesh remains functional.
        </div>
      </div>
    </div>
  );
}

