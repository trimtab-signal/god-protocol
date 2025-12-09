'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTetrahedronStore } from '@/lib/store/tetrahedronStore';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { formTetrahedron } from '@/lib/web3/contract';
import { createPodId } from '@/lib/types/core';
import { motion } from 'framer-motion';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { ModuleCard } from '@/components/core/ModuleCard';
import { useHaptics } from '@/lib/hooks/useHaptics';

/**
 * FORMATION SCREEN - The Pod Assembly
 * 
 * The VPI Process: Stage 2 - Flood with Resin
 * 
 * This is where 4 individuals come together to form a Tetrahedron (Pod).
 * The minimum structural unit for distributed resilience.
 * 
 * Journey: Individual (Wye) → Pod Formation (Delta) → Mesh (Fractal)
 */
export function FormationScreen() {
  const router = useRouter();
  const { trigger } = useHaptics();
  const { addPeer, peers } = useOnboardingStore();
  const { setPod } = useTetrahedronStore();
  const [isForming, setIsForming] = useState(false);
  const [formationError, setFormationError] = useState<string | null>(null);

  // Get local wallet address
  const localAddress = typeof window !== 'undefined' 
    ? localStorage.getItem('god-wallet-address') || ''
    : '';

  // Collect 4 addresses (local + 3 peers)
  const candidateAddresses = [
    localAddress,
    ...peers.slice(0, 3).map(p => p.address)
  ].filter(Boolean) as [string, string, string, string];

  const canForm = candidateAddresses.length === 4;

  const handleFormPod = async () => {
    if (!canForm) {
      setFormationError('Need exactly 4 vertices to form a Tetrahedron');
      return;
    }

    setIsForming(true);
    setFormationError(null);
    trigger('heavy');

    try {
      // Call smart contract to form tetrahedron
      const tetrahedronId = await formTetrahedron(candidateAddresses);
      
      // Create Pod structure in local store
      const podId = createPodId(tetrahedronId);
      const pod = {
        id: podId,
        vertices: [
          { id: candidateAddresses[0] as any, name: 'You', status: 'online' as const },
          { id: candidateAddresses[1] as any, name: peers[0]?.name || 'Vertex 1', status: 'online' as const },
          { id: candidateAddresses[2] as any, name: peers[1]?.name || 'Vertex 2', status: 'online' as const },
          { id: candidateAddresses[3] as any, name: peers[2]?.name || 'Vertex 3', status: 'online' as const },
        ] as const,
        edges: [
          { from: candidateAddresses[0] as any, to: candidateAddresses[1] as any, latency: 0 },
          { from: candidateAddresses[0] as any, to: candidateAddresses[2] as any, latency: 0 },
          { from: candidateAddresses[0] as any, to: candidateAddresses[3] as any, latency: 0 },
          { from: candidateAddresses[1] as any, to: candidateAddresses[2] as any, latency: 0 },
          { from: candidateAddresses[1] as any, to: candidateAddresses[3] as any, latency: 0 },
          { from: candidateAddresses[2] as any, to: candidateAddresses[3] as any, latency: 0 },
        ] as const,
        formationTimestamp: new Date(),
        lastPhysicalMeeting: null,
        meetingsThisMonth: 0,
      };

      setPod(pod);
      
      // Navigate to dashboard (inside the mesh)
      router.push('/dashboard');
    } catch (error) {
      console.error('Formation failed:', error);
      setFormationError(
        error instanceof Error 
          ? error.message 
          : 'Failed to form Tetrahedron. Check wallet connection.'
      );
      setIsForming(false);
    }
  };

  return (
    <div className="h-screen bg-black text-cyan-400 flex flex-col overflow-hidden">
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      <div className="flex-1 flex flex-col min-h-0 max-w-4xl mx-auto w-full px-4 py-4 pt-12">
        <ModuleCard
          title="Pod Formation"
          subtitle="The VPI Process: Stage 2"
          icon="⚡"
        >
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-cyan-400">
                Form Your Tetrahedron
              </h2>
              <p className="text-sm text-gray-400">
                The minimum structural unit for distributed resilience
              </p>
            </div>

            {/* Geometry Explanation */}
            <div className="p-4 bg-cyan-950/20 border border-cyan-500/30 rounded">
              <p className="text-xs text-gray-300 mb-2">
                <strong className="text-cyan-400">K₄ Complete Graph:</strong> 4 vertices, 6 edges.
              </p>
              <p className="text-xs text-gray-400">
                Every vertex connected to every other vertex. No center. No hub. Pure mesh.
              </p>
            </div>

            {/* Vertex Status */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-cyan-400">Vertices:</h3>
              <div className="grid grid-cols-2 gap-2">
                {candidateAddresses.map((addr, idx) => (
                  <div
                    key={idx}
                    className="p-2 bg-gray-900/50 border border-cyan-500/20 rounded text-xs"
                  >
                    <div className="font-mono text-cyan-400 truncate">
                      {idx === 0 ? 'You' : peers[idx - 1]?.name || `Vertex ${idx + 1}`}
                    </div>
                    <div className="text-gray-500 text-[10px] truncate">
                      {addr.slice(0, 10)}...
                    </div>
                  </div>
                ))}
                {candidateAddresses.length < 4 && (
                  <div className="p-2 bg-gray-900/20 border border-dashed border-gray-700 rounded text-xs text-gray-500">
                    Need {4 - candidateAddresses.length} more
                  </div>
                )}
              </div>
            </div>

            {/* Formation Button */}
            <button
              onClick={handleFormPod}
              disabled={!canForm || isForming}
              className={`
                w-full py-3 rounded font-bold text-sm transition-all
                ${canForm && !isForming
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                }
              `}
            >
              {isForming ? 'Forming Tetrahedron...' : canForm ? '⚡ Form Pod' : 'Need 4 Vertices'}
            </button>

            {/* Error Display */}
            {formationError && (
              <div className="p-3 bg-red-900/20 border border-red-500/30 rounded text-xs text-red-400">
                {formationError}
              </div>
            )}

            {/* Instructions */}
            <div className="p-3 bg-blue-900/20 border border-blue-500/30 rounded text-xs text-gray-300">
              <p className="font-bold text-blue-400 mb-1">The VPI Process:</p>
              <ol className="list-decimal list-inside space-y-1 text-[10px]">
                <li><strong>Vacuum:</strong> The Wye system is failing (you're here)</li>
                <li><strong>Resin:</strong> Form your Pod (this screen)</li>
                <li><strong>Pressure:</strong> Physical meetings (Jitterbug)</li>
                <li><strong>Cure:</strong> Abdication ceremony (immutable)</li>
              </ol>
            </div>
          </div>
        </ModuleCard>
      </div>
    </div>
  );
}




