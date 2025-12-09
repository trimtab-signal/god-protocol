'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/lib/store/userStore';
import { useSceneStore } from '@/lib/store/sceneStore';

/**
 * HOME PAGE - The Bridge
 * 
 * Phase 3 of the Genesis Ritual.
 * The main navigation hub after completing onboarding.
 * 
 * PREREQUISITES:
 * - Must have completed onboarding (hasOnboarded === true)
 * - Must have userId
 * 
 * FEATURES:
 * - Full tetrahedron visualization (via MasterScene)
 * - Tutorial guidance (via TutorialGuide)
 * - Navigation hints
 */
export default function HomePage() {
  const router = useRouter();
  const { hasOnboarded, userId } = useUserStore();
  const { enterMesh, isInside } = useSceneStore();

  // Redirect if not onboarded
  useEffect(() => {
    if (!hasOnboarded || !userId) {
      router.push('/');
    }
  }, [hasOnboarded, userId, router]);

  // Enter mesh on home once onboarded to show tetra
  useEffect(() => {
    if (hasOnboarded && userId && !isInside) {
      enterMesh();
    }
  }, [hasOnboarded, userId, isInside, enterMesh]);

  return (
    <>
      {/* 3D canvas is rendered by LayoutClient */}
      <main className="h-full w-full relative pointer-events-none bg-transparent" />
      
      {/* Navigation hint */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-toast pointer-events-none">
        <div className="bg-surface/80 backdrop-blur-sm border border-border-base rounded-lg px-4 py-2">
          <p className="text-xs text-text-muted text-center">
            <span className="text-primary font-bold">Click vertices</span> to navigate
            <span className="mx-2 text-border">•</span>
            <span className="text-primary font-bold">Center orb</span> → Customize
          </p>
        </div>
      </div>
    </>
  );
}



