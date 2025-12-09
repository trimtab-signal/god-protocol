'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useWorldStore } from '@/lib/store/worldStore';

/**
 * FLIGHT PAGE
 * Triggers the warp/flight transition, then lands at the spatial tetrahedron (/home).
 */
export default function FlightPage() {
  const router = useRouter();
  const { pendingFlight, setPendingFlight } = useSceneStore();
  const { startTransition, navigation } = useWorldStore();
  const { enterMesh } = useSceneStore.getState();

  // Redirect away if no flight is pending
  useEffect(() => {
    if (!pendingFlight) {
      router.replace('/home');
    }
  }, [pendingFlight, router]);

  // Kick off warp + mesh view, then route home
  useEffect(() => {
    if (!pendingFlight) return;
    // Start warp transition toward current world
    const targetId = navigation.currentWorldId;
    startTransition('IN', targetId);
    // For Gateway Orb landing, keep mesh inactive; home will set viewMode/exitMesh
    enterMesh();
    setPendingFlight(false);
    const timer = setTimeout(() => {
      router.replace('/home');
    }, 1800);
    return () => clearTimeout(timer);
  }, [pendingFlight, navigation.currentWorldId, startTransition, setPendingFlight, router]);

  return (
    <div className="fixed inset-0 z-[9999] bg-black">
      {/* Warp/flight is handled by WorldTransition via startTransition; nothing else to render here */}
    </div>
  );
}

