'use client';

import { useRouter } from 'next/navigation';
import { TrimtabButton } from '@/components/core/TrimtabButton';

/**
 * ONBOARDING: TUTORIAL (LEARN)
 * 
 * Learn the basics of the G.O.D. Protocol.
 */
export default function TutorialPage() {
  const router = useRouter();

  const handleContinue = () => {
    router.push('/onboarding/launch');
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
            <div className="text-2xl">📚</div>
            <div>
              <h1 className="text-xl font-bold text-cyan-400">LEARN</h1>
              <p className="text-cyan-500 text-xs uppercase tracking-wider">The Basics</p>
            </div>
          </div>
          
          {/* Content */}
          <div className="flex-1 min-h-0">
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-cyan-400 mb-2">The Tetrahedron</h3>
                <p className="text-gray-400 text-sm">
                  Each room is a tetrahedron. Click vertices to navigate. Unlock new areas with Hz (Resonance).
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-cyan-400 mb-2">Earning Hz</h3>
                <p className="text-gray-400 text-sm">
                  Check in daily (+15 Hz), complete Morning Pulse (+15 Hz), perform Jitterbug (+100 Hz).
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-cyan-400 mb-2">Unlocking</h3>
                <p className="text-gray-400 text-sm">
                  Click locked vertices to unlock them. Each unlock costs Hz. Build your world one vertex at a time.
                </p>
              </div>
            </div>

            <button
              onClick={handleContinue}
              className="w-full p-3 bg-cyan-600 hover:bg-cyan-500 rounded font-bold"
            >
              Continue
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}




