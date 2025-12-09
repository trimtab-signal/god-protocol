'use client';

import { useRouter } from 'next/navigation';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { useProgressStore } from '@/lib/store/progressStore';
import { useNavigationStore } from '@/lib/store/navigationStore';
import { useSceneStore } from '@/lib/store/sceneStore';

/**
 * ONBOARDING: LAUNCH (GO)
 * 
 * Final confirmation before entering the mesh.
 */
export default function LaunchPage() {
  const router = useRouter();
  const { completeOnboarding, addHz } = useProgressStore();
  const { navigate } = useNavigationStore();
  const { enterMesh } = useSceneStore();

  const handleLaunch = () => {
    // Complete onboarding
    completeOnboarding();
    
    // Give starting Hz
    addHz(50); // Starting bonus
    
    // Unlock Mission vertex (base:0) - always unlocked
    const { unlockVertex } = useProgressStore.getState();
    unlockVertex('base:0');
    
    // Navigate to base tetrahedron
    navigate('base');
    
    // Enter the mesh (3D transition)
    enterMesh();
    
    // Navigate to home (/) - shows base tetrahedron, not dashboard
    router.push('/');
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
            <div className="text-2xl">🚀</div>
            <div>
              <h1 className="text-xl font-bold text-cyan-400">GO</h1>
              <p className="text-cyan-500 text-xs uppercase tracking-wider">Enter the Mesh</p>
            </div>
          </div>
          
          {/* Content */}
          <div className="flex-1 min-h-0">
          <div className="space-y-6">
            <p className="text-gray-400">
              You're ready to enter the G.O.D. Protocol. The tetrahedron awaits.
            </p>

            <div className="p-4 bg-cyan-900/20 border border-cyan-500/30 rounded">
              <p className="text-sm text-cyan-400">
                Starting bonus: <span className="font-bold">50 Hz</span>
              </p>
            </div>

            <button
              onClick={handleLaunch}
              className="w-full p-4 bg-cyan-600 hover:bg-cyan-500 rounded font-bold text-lg"
            >
              Launch
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}




