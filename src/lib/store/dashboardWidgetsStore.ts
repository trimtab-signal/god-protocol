import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type WidgetId = 'voltage' | 'streak' | 'system' | 'rank' | 'modules' | 'mission-log' | 'morning-pulse' | 'jitterbug';

export interface WidgetPosition {
  x: number; // pixels from left
  y: number; // pixels from top
}

interface DashboardWidgetsState {
  positions: Partial<Record<WidgetId, WidgetPosition>>;
  setPosition: (id: WidgetId, position: WidgetPosition) => void;
  resetPositions: () => void;
  getPosition: (id: WidgetId) => WidgetPosition;
}

// Default positions in pixels (absolute, will be calculated on first render)
const getDefaultPositions = (): Record<WidgetId, WidgetPosition> => {
  if (typeof window === 'undefined') {
    // SSR fallback
    return {
      voltage: { x: 64, y: 16 },
      streak: { x: 200, y: 16 },
      system: { x: 16, y: 100 },
      rank: { x: 200, y: 100 },
      modules: { x: 300, y: 100 },
      'mission-log': { x: 400, y: 200 },
      'morning-pulse': { x: 400, y: 200 },
      'jitterbug': { x: 400, y: 200 },
    };
  }
  
  return {
    voltage: { x: 64, y: 16 }, // top-left (after home button)
    streak: { x: window.innerWidth - 200, y: 16 }, // top-right
    system: { x: 16, y: window.innerHeight - 80 }, // bottom-left
    rank: { x: window.innerWidth - 120, y: window.innerHeight - 80 }, // bottom-right
    modules: { x: window.innerWidth / 2 - 60, y: window.innerHeight - 80 }, // bottom-center
    'mission-log': { x: window.innerWidth / 2 - 160, y: window.innerHeight / 2 - 200 }, // center (w-80 = 320px, so center is -160)
    'morning-pulse': { x: window.innerWidth / 2 - 160, y: window.innerHeight / 2 - 150 }, // center (w-80 = 320px)
    'jitterbug': { x: window.innerWidth / 2 - 192, y: window.innerHeight / 2 - 200 }, // center (w-96 = 384px, so center is -192)
  };
};

export const useDashboardWidgetsStore = create<DashboardWidgetsState>()(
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
      name: 'dashboard-widgets-positions',
    }
  )
);

