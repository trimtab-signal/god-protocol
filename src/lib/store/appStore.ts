'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type UserRole = 'OPERATOR' | 'ARTIFICER' | 'ARCHITECT' | 'SPECTATOR';

interface AppState {
  hasCompletedWelcome: boolean;
  hasCompletedTutorial: boolean;
  tutorialEnabled: boolean;
  showHoverCards: boolean;
  zoomStep: number;
  hudScale: number;
  userName: string;
  userRole: UserRole;
  firstRunDate: number;

  completeWelcome: () => void;
  completeTutorial: () => void;
  toggleTutorial: (enabled: boolean) => void;
  toggleHoverCards: (enabled: boolean) => void;
  setZoomStep: (step: number) => void;
  setHudScale: (scale: number) => void;
  setUserInfo: (name: string, role: UserRole) => void;
  resetTutorial: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasCompletedWelcome: false,
      hasCompletedTutorial: false,
      tutorialEnabled: true,
      showHoverCards: true,
      zoomStep: 0.2,
      hudScale: 1,
      userName: '',
      userRole: 'OPERATOR',
      firstRunDate: 0,

      completeWelcome: () =>
        set({
          hasCompletedWelcome: true,
          firstRunDate: Date.now(),
        }),
      completeTutorial: () => set({ hasCompletedTutorial: true }),
      toggleTutorial: (enabled: boolean) => set({ tutorialEnabled: enabled }),
      toggleHoverCards: (enabled: boolean) => set({ showHoverCards: enabled }),
      setZoomStep: (step: number) => set({ zoomStep: Math.max(0.05, Math.min(step, 2)) }),
      setHudScale: (scale: number) => set({ hudScale: Math.max(0.6, Math.min(scale, 1.6)) }),
      setUserInfo: (name: string, role: UserRole) =>
        set({ userName: name, userRole: role }),
      resetTutorial: () => set({ hasCompletedTutorial: false, tutorialEnabled: true }),
    }),
    {
      name: 'god-app-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);


