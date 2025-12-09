'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { useProgressStore } from '@/lib/store/progressStore';

/**
 * ONBOARDING: IDENTITY (WHO)
 * 
 * Create your BioLock and choose your vertex color.
 */
export default function IdentityPage() {
  const router = useRouter();
  const { completeOnboarding } = useProgressStore();
  const [name, setName] = useState('');
  const [color, setColor] = useState('#06b6d4');

  const handleComplete = () => {
    // Save identity
    localStorage.setItem('user_name', name);
    localStorage.setItem('vertex_color', color);
    
    // Mark onboarding step complete
    // (Full onboarding completion happens after all 4 steps)
    
    router.push('/onboarding/network');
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
            <div className="text-2xl">👤</div>
            <div>
              <h1 className="text-xl font-bold text-cyan-400">WHO</h1>
              <p className="text-cyan-500 text-xs uppercase tracking-wider">Create Your Identity</p>
            </div>
          </div>
          
          {/* Content */}
          <div className="flex-1 min-h-0">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-cyan-400 mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full p-3 bg-black/40 border border-gray-700 rounded text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-cyan-400 mb-2">
                Vertex Color
              </label>
              <div className="flex gap-4">
                {['#06b6d4', '#f59e0b', '#ef4444', '#8b5cf6'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-16 h-16 rounded-full border-2 ${
                      color === c ? 'border-white scale-110' : 'border-gray-700'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={handleComplete}
              disabled={!name.trim()}
              className="w-full p-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:cursor-not-allowed rounded font-bold"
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




