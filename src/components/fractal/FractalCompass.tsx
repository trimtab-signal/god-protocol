'use client';

import { useState } from 'react';
import { useTetrahedronStore } from '@/lib/store/tetrahedronStore';
import { generateSierpinskiStructure, getTargetTetrahedrons, type TetrahedronCluster } from '@/lib/fractal/sierpinski';
import { Network, Layers } from 'lucide-react';

/**
 * FRACTAL COMPASS
 * 
 * Visualizes the Sierpinski Gasket scaling structure.
 * Shows the user's current tetrahedron and surrounding ghost tetrahedrons.
 * Enables awareness of the next hierarchical layer for mesh expansion.
 */
export function FractalCompass() {
  const { vertices } = useTetrahedronStore.getState();
  const [showSierpinski, setShowSierpinski] = useState(false);
  const [cluster, setCluster] = useState<TetrahedronCluster | null>(null);

  const currentTetrahedronId = 'current-tetra';
  const currentVertexIds = vertices.map(v => v.id);

  const handleToggleView = () => {
    if (!showSierpinski) {
      // Generate Sierpinski structure
      const structure = generateSierpinskiStructure(
        currentTetrahedronId,
        currentVertexIds,
        2 // Order 2
      );
      setCluster(structure);
    }
    setShowSierpinski(!showSierpinski);
  };

  const targetTetrahedrons = cluster ? getTargetTetrahedrons(cluster) : [];

  return (
    <div className="p-6 bg-black border border-cyan-500/30 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-cyan-400">FRACTAL COMPASS</h2>
        <button
          onClick={handleToggleView}
          className="px-3 py-1 bg-cyan-600/20 border border-cyan-500/50 rounded text-cyan-400 text-sm hover:bg-cyan-600/30"
        >
          {showSierpinski ? 'Hide' : 'Show'} Sierpinski View
        </button>
      </div>

      {!showSierpinski ? (
        <div className="text-center py-8 text-gray-400">
          <Layers size={48} className="mx-auto mb-4 text-cyan-500/50" />
          <p className="text-sm">Current: Order 1 Tetrahedron</p>
          <p className="text-xs mt-2">4 vertices • 6 edges</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Center Tetrahedron */}
          <div className="p-4 bg-cyan-500/10 border-2 border-cyan-500 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Network size={20} className="text-cyan-400" />
              <span className="font-bold text-cyan-400">Center Tetrahedron (Order 1)</span>
            </div>
            <div className="text-sm text-gray-400">
              <div>Vertices: {vertices.length}</div>
              <div>Status: <span className="text-green-400">ACTIVE</span></div>
            </div>
          </div>

          {/* Surrounding Ghost Tetrahedrons */}
          <div>
            <div className="text-sm font-bold text-gray-400 mb-2">
              Surrounding Tetrahedrons (Order 2 Target)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {cluster?.surroundingTetrahedrons.map((tetra, index) => (
                <div
                  key={tetra.id}
                  className="p-3 bg-gray-900 border border-gray-700 rounded text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-gray-500">Tetra {index + 1}</span>
                    <span className="text-yellow-400">GHOST</span>
                  </div>
                  <div className="text-gray-600">
                    {tetra.vertices.length} vertices
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Target List */}
          {targetTetrahedrons.length > 0 && (
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded">
              <div className="text-sm font-bold text-yellow-400 mb-2">
                Target List (Link 3 to form Order 2 Cluster)
              </div>
              <div className="text-xs text-gray-400 space-y-1">
                {targetTetrahedrons.map((id, index) => (
                  <div key={id} className="flex items-center gap-2">
                    <span className="text-yellow-400">→</span>
                    <span>Tetrahedron {index + 1}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-xs text-cyan-400">
                Order 2 Cluster: 16 vertices • 4 tetrahedrons
              </div>
            </div>
          )}

          {/* Scaling Info */}
          <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded text-xs text-gray-400">
            <div className="font-bold text-purple-400 mb-1">Scaling Blueprint</div>
            <div>Your K₄ unit is a single vertex in a higher-order structure.</div>
            <div className="mt-1 text-purple-400">
              Goal: Build the star fleet (Order 2+ clusters)
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

