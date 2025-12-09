'use client';

import { useEffect } from 'react';
import { useSceneStore } from '@/lib/store/sceneStore';
import { TrimtabButton } from '@/components/core/TrimtabButton';

export default function ArtifactViewer({ params }: { params: { artifact: string } }) {
  const { setViewMode } = useSceneStore();
  const artifact = params.artifact;

  useEffect(() => {
    if (artifact === 'orb') setViewMode('ORB');
    if (artifact === 'tetra') setViewMode('TETRA');

    return () => setViewMode(null);
  }, [artifact, setViewMode]);

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <div className="absolute top-4 left-4 pointer-events-auto">
        <TrimtabButton />
      </div>

      <div className="absolute bottom-12 w-full text-center pointer-events-none">
        <h1 className="text-4xl font-black text-primary/20 tracking-[1em] uppercase select-none glow-text">
          {artifact === 'orb' ? 'GENESIS ORB' : 'K4 TETRAHEDRON'}
        </h1>
        <p className="text-xs text-primary/40 font-mono mt-2">PLAY MODE ACTIVE</p>
      </div>
    </div>
  );
}


