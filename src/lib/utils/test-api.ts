'use client';

import { useEffect } from 'react';
import { totem } from '@/lib/sync/p2p-sync';
import { Mission } from '@/lib/sync/schema';
import { useUserStore } from '../store/userStore';

declare global {
  interface Window {
    yjsApi?: {
      addMission: (title: string) => void;
    };
    totem?: typeof totem;
  }
}

/**
 * Expose limited Yjs helpers to the browser for E2E/testing only.
 * No-op in production builds.
 */
export function useExposeYjsTestApi() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    if (typeof window === 'undefined') return;

    window.totem = totem;
    window.yjsApi = {
      addMission: (title: string) => {
        const missions = totem.missions;
        const newMission: Mission = {
          id: `test-${Date.now()}`,
          title,
          status: 'AVAILABLE',
          reward_hz: 100,
          description: 'E2E Test Mission',
          type: 'SYNC',
        };
        missions.push([newMission] as any);
      },
    };
    // Useful for tests to set user name/role quickly
    (window as any).setTestUser = (name: string, role: string) => {
      const { setUserName, setUserRole } = useUserStore.getState();
      setUserName(name);
      if (['OPERATOR', 'ARTIFICER', 'ARCHITECT', 'SPECTATOR'].includes(role)) {
        setUserRole(role as any);
      }
    };
    // eslint-disable-next-line no-console
    console.log('✅ Yjs Test API exposed globally.');
  }, []);
}


