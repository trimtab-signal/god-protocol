'use client';

import { useRouter } from 'next/navigation';
import { TrimtabButton } from '@/components/core/TrimtabButton';

/**
 * ONBOARDING: NETWORK (LINK)
 * 
 * Connect to your pod or choose solo mode.
 */
export default function NetworkPage() {
  const router = useRouter();

  const handleSolo = () => {
    router.push('/onboarding/tutorial');
  };

  const handleConnect = () => {
    router.push('/genesis'); // Use existing genesis flow
  };

  return (
    <div className="h-screen bg-transparent text-cyan-400 flex flex-col overflow-hidden">
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      <div className="flex-1 flex flex-col min-h-0 max-w-4xl mx-auto w-full px-4 py-4 pt-12">
        <div className="
          bg-black/10 backdrop-blur-md
          border border-cyan-500/30 
          rounded-xl p-6
          flex flex-col
          flex-1 min-h-0
        ">
          {/* Header */}
          <div className="flex items-center gap-2 mb-4 shrink-0">
            <div className="text-2xl">🔗</div>
            <div>
              <h1 className="text-xl font-bold text-cyan-400">LINK</h1>
              <p className="text-cyan-500 text-xs uppercase tracking-wider">Connect to Your Pod</p>
            </div>
          </div>
          
          {/* Content */}
          <div className="flex-1 min-h-0">
          <div className="space-y-6">
            <p className="text-gray-400">
              Connect to your tetrahedron pod or start in solo mode.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleConnect}
                className="p-6 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/50 rounded-lg text-cyan-400 font-bold"
              >
                Connect to Pod
              </button>

              <button
                onClick={handleSolo}
                className="p-6 bg-gray-700/20 hover:bg-gray-700/30 border border-gray-600/50 rounded-lg text-gray-400 font-bold"
              >
                Solo Mode
              </button>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}



