'use client';

import { useEffect } from 'react';
import { useSceneStore } from '@/lib/store/sceneStore';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { DeviceStatus } from '@/components/interface/DeviceStatus';
import { DevMenu } from '@/components/interface/DevMenu';
import { SelfStatsButton } from '@/components/interface/SelfStatsButton';
import { ManualControls } from '@/components/interface/ManualControls';
import { useAppStore } from '@/lib/store/appStore';
import { useUserStore } from '@/lib/store/userStore';
import { usePathname } from 'next/navigation';
import { MousePointer2, Move3d } from 'lucide-react';

export function HUD() {
  const { isInside, adjustZoom, addRumble } = useSceneStore();
  const { hudScale } = useAppStore();
  const { hasOnboarded } = useUserStore();
  const pathname = usePathname();

  const isPlayMode = pathname?.startsWith('/view') ?? false;
  const isOnboarding = pathname?.startsWith('/genesis') ?? false;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '+' || e.key === '=') adjustZoom(-0.2);
      if (e.key === '-' || e.key === '_') adjustZoom(0.2);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [adjustZoom]);

  useEffect(() => {
    const handleInteraction = () => {
      if (!isOnboarding) addRumble(0.15);
    };
    window.addEventListener('pointerdown', handleInteraction);
    return () => window.removeEventListener('pointerdown', handleInteraction);
  }, [addRumble, isOnboarding]);

  useEffect(() => {
    const handleDoubleClick = () => {
      adjustZoom(0.4); // zoom out a bit on double click
    };
    window.addEventListener('dblclick', handleDoubleClick);
    return () => window.removeEventListener('dblclick', handleDoubleClick);
  }, [adjustZoom]);

  // Hide all HUD/menus during onboarding/genesis and until onboarding completes
  if (isOnboarding || !hasOnboarded) return null;

  return (
    <div className="fixed inset-0 z-[100] p-4 pointer-events-none flex flex-col justify-between" style={{ transform: `scale(${hudScale})`, transformOrigin: 'bottom left' }}>
      {/* TOP ROW */}
      <div className="flex justify-between items-start pointer-events-auto">
        <TrimtabButton />
        <DeviceStatus />
      </div>

      {/* BOTTOM ROW */}
      <div className="flex justify-between items-end pointer-events-auto gap-4 pr-2 pb-1">
        <div className="mb-1 flex items-center gap-2">
          <SelfStatsButton />
        </div>
        <div className="mb-1 flex items-center gap-2">
          <ManualControls />
          <DevMenu />
        </div>
      </div>
    </div>
  );
}

