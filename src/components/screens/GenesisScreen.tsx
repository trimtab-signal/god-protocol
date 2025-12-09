'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { motion } from 'framer-motion';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { ModuleCard } from '@/components/core/ModuleCard';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { QRDisplay } from '@/components/genesis/QRDisplay';
import { QRScanner } from '@/components/genesis/QRScanner';

/**
 * GENESIS SCREEN - The Ignition Sequence
 * 
 * The VPI Process: Stage 1 - Pull Vacuum
 * 
 * This is where individuals connect to form the initial mesh.
 * QR code exchange establishes the cryptographic foundation.
 * 
 * Journey: Individual → Connect → Formation → Mesh
 */
export function GenesisScreen() {
  const router = useRouter();
  const { trigger } = useHaptics();
  const { wallet, addPeer, peers } = useOnboardingStore();
  const [mode, setMode] = useState<'display' | 'scan'>('display');

  const handlePeerAdded = (peerData: { address: string; name: string; qrData: string }) => {
    addPeer(peerData);
    trigger('success');
    
    // If we have 3 peers, navigate to formation
    if (peers.length >= 2) { // +1 local = 4 total
      setTimeout(() => {
        router.push('/formation');
      }, 1000);
    }
  };

  return (
    <div className="h-screen bg-black text-cyan-400 flex flex-col overflow-hidden">
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      <div className="flex-1 flex flex-col min-h-0 max-w-4xl mx-auto w-full px-4 py-4 pt-12">
        <ModuleCard
          title="Genesis"
          subtitle="The Ignition Sequence"
          icon="⚡"
        >
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-cyan-400">
                Establish Your Identity
              </h2>
              <p className="text-sm text-gray-400">
                Connect with 3 others to form your Tetrahedron
              </p>
            </div>

            {/* Mode Toggle */}
            <div className="flex gap-2">
              <button
                onClick={() => setMode('display')}
                className={`
                  flex-1 py-2 rounded text-xs font-bold transition-all
                  ${mode === 'display'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }
                `}
              >
                Show QR
              </button>
              <button
                onClick={() => setMode('scan')}
                className={`
                  flex-1 py-2 rounded text-xs font-bold transition-all
                  ${mode === 'scan'
                    ? 'bg-cyan-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }
                `}
              >
                Scan QR
              </button>
            </div>

            {/* QR Display or Scanner */}
            <div className="flex-1 min-h-0 flex items-center justify-center">
              {mode === 'display' ? (
                <QRDisplay />
              ) : (
                <QRScanner onPeerAdded={handlePeerAdded} />
              )}
            </div>

            {/* Peer Status */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-cyan-400">
                Connected: {peers.length} / 3
              </h3>
              {peers.length > 0 && (
                <div className="space-y-1">
                  {peers.map((peer, idx) => (
                    <div
                      key={idx}
                      className="p-2 bg-gray-900/50 border border-cyan-500/20 rounded text-xs"
                    >
                      <div className="text-cyan-400">{peer.name}</div>
                      <div className="text-gray-500 text-[10px] font-mono truncate">
                        {peer.address.slice(0, 20)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Progress Indicator */}
            {peers.length >= 3 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-green-900/20 border border-green-500/30 rounded text-center"
              >
                <p className="text-sm font-bold text-green-400">
                  ✓ Ready to Form Pod
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Navigate to Formation to complete the Tetrahedron
                </p>
              </motion.div>
            )}

            {/* Instructions */}
            <div className="p-3 bg-purple-900/20 border border-purple-500/30 rounded text-xs text-gray-300">
              <p className="font-bold text-purple-400 mb-1">The Protocol:</p>
              <ol className="list-decimal list-inside space-y-1 text-[10px]">
                <li>Show your QR code to others</li>
                <li>Scan their QR codes to connect</li>
                <li>Form your Tetrahedron (4 vertices)</li>
                <li>Begin the Jitterbug cycle (physical meetings)</li>
              </ol>
            </div>
          </div>
        </ModuleCard>
      </div>
    </div>
  );
}




