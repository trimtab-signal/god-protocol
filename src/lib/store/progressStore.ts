import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { VertexId } from '@/lib/types/tetrahedron';

/**
 * PROGRESS STORE - Unlock State & Hz Management
 * 
 * Tracks:
 * - Onboarding completion
 * - Total Hz earned
 * - Unlocked vertices
 * - Achievements
 */
interface ProgressState {
  hasCompletedOnboarding: boolean;
  totalHzEarned: number;
  totalHzSpent: number;
  unlockedVertices: VertexId[]; // Store as array for persistence
  
  // Actions
  completeOnboarding: () => void;
  addHz: (amount: number) => void;
  spendHz: (amount: number) => boolean;
  unlockVertex: (vertexId: VertexId) => boolean;
  isUnlocked: (vertexId: VertexId) => boolean;
  canUnlock: (cost: number) => boolean;
  getAvailableHz: () => number;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      totalHzEarned: 0,
      totalHzSpent: 0,
      unlockedVertices: [], // Store as array for persistence
      
      completeOnboarding: () => {
        set({ hasCompletedOnboarding: true });
      },
      
      addHz: (amount: number) => {
        set(state => ({
          totalHzEarned: state.totalHzEarned + amount,
        }));
      },
      
      spendHz: (amount: number) => {
        const { getAvailableHz } = get();
        const available = getAvailableHz();
        
        if (available < amount) {
          return false; // Not enough Hz
        }
        
        set(state => ({
          totalHzSpent: state.totalHzSpent + amount,
        }));
        
        return true;
      },
      
      unlockVertex: (vertexId: VertexId) => {
        const { unlockedVertices } = get();
        
        // Already unlocked
        if (unlockedVertices.includes(vertexId)) {
          return true;
        }
        
        // Add to unlocked array
        set(state => ({
          unlockedVertices: [...state.unlockedVertices, vertexId],
        }));
        
        return true;
      },
      
      isUnlocked: (vertexId: VertexId) => {
        return get().unlockedVertices.includes(vertexId);
      },
      
      canUnlock: (cost: number) => {
        return get().getAvailableHz() >= cost;
      },
      
      getAvailableHz: () => {
        const { totalHzEarned, totalHzSpent } = get();
        return totalHzEarned - totalHzSpent;
      },
    }),
    {
      name: 'god-progress',
      storage: createJSONStorage(() => localStorage),
    }
  )
);




