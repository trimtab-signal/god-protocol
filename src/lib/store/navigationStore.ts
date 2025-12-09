import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { TetrahedronId } from '@/lib/types/tetrahedron';

/**
 * NAVIGATION STORE - Fractal Navigation State
 * 
 * Tracks the user's position in the recursive tetrahedron structure.
 * Maintains history for back navigation.
 */
interface NavigationHistory {
  id: TetrahedronId;
  timestamp: number;
}

interface NavigationState {
  currentTetrahedronId: TetrahedronId;
  history: NavigationHistory[];
  
  navigate: (id: TetrahedronId) => void;
  back: () => void;
  goHome: () => void;
  canGoBack: () => boolean;
}

export const useNavigationStore = create<NavigationState>()(
  persist(
    (set, get) => ({
      currentTetrahedronId: 'onboarding', // Start at onboarding
      history: [{ id: 'onboarding', timestamp: Date.now() }],
      
      navigate: (id: TetrahedronId) => {
        const { currentTetrahedronId, history } = get();
        
        // Don't add to history if navigating to same tetrahedron
        if (id === currentTetrahedronId) return;
        
        set({
          currentTetrahedronId: id,
          history: [
            ...history,
            { id, timestamp: Date.now() },
          ],
        });
      },
      
      back: () => {
        const { history } = get();
        
        if (history.length <= 1) {
          // Can't go back from root
          return;
        }
        
        // Remove current from history
        const newHistory = history.slice(0, -1);
        const previous = newHistory[newHistory.length - 1];
        
        set({
          currentTetrahedronId: previous.id,
          history: newHistory,
        });
      },
      
      goHome: () => {
        set({
          currentTetrahedronId: 'base',
          history: [{ id: 'base', timestamp: Date.now() }],
        });
      },
      
      canGoBack: () => {
        return get().history.length > 1;
      },
    }),
    {
      name: 'god-navigation',
      storage: createJSONStorage(() => localStorage),
    }
  )
);




