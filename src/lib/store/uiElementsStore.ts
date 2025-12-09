import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UIElementId = 'fps-counter' | 'home-button';

export interface UIElementPosition {
  x: number; // pixels from left
  y: number; // pixels from top
}

interface UIElementsState {
  positions: Partial<Record<UIElementId, UIElementPosition>>;
  setPosition: (id: UIElementId, position: UIElementPosition) => void;
  resetPositions: () => void;
  getPosition: (id: UIElementId) => UIElementPosition;
}

// Default positions
const getDefaultPositions = (): Record<UIElementId, UIElementPosition> => {
  if (typeof window === 'undefined') {
    return {
      'fps-counter': { x: 200, y: 80 },
      'home-button': { x: 16, y: 16 },
    };
  }
  
  return {
    'fps-counter': { x: window.innerWidth - 100, y: 80 },
    'home-button': { x: 16, y: 16 },
  };
};

export const useUIElementsStore = create<UIElementsState>()(
  persist(
    (set, get) => ({
      positions: {},
      setPosition: (id, position) =>
        set((state) => ({
          positions: { ...state.positions, [id]: position },
        })),
      resetPositions: () => {
        const defaults = getDefaultPositions();
        set({ positions: defaults });
      },
      getPosition: (id) => {
        const state = get();
        if (state.positions[id]) {
          return state.positions[id]!;
        }
        const defaults = getDefaultPositions();
        return defaults[id];
      },
    }),
    {
      name: 'ui-elements-positions',
    }
  )
);

