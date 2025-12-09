import { create } from 'zustand';

export type WorldTheme = 'GENESIS' | 'PRODUCTIVITY' | 'ENTERTAINMENT' | 'COMMUNITY';
export type ControlMode = 'SCENE' | 'INTERFACE';
export type ViewMode = 'ORB' | 'TETRA' | null;

/**
 * SCENE STORE - The Single Truth (SPATIAL OS)
 */
interface SceneState {
  // The Single Truth: Are we "Outside" (Orb) or "Inside" (Mesh)?
  isInside: boolean;
  isTransitioning: boolean; // Triggers the Warp
  isIdle: boolean; // When idle, show starfield only
  
  // Progression
  currentLevel: number; // Replaces fractalLevel (1=Pod, 2=Cluster...)
  currentTheme: WorldTheme;
  
  // Camera Control State
  isControlEnabled: boolean;
  toggleControl: () => void;

  // New: explicit control mode (scene vs page)
  controlMode: ControlMode;
  setControlMode: (mode: ControlMode) => void;
  toggleControlMode: () => void;

  // Play Mode override
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  // Visual tuning
  starSize: number;
  setStarSize: (size: number) => void;

  // Camera zoom
  zoomLevel: number;
  adjustZoom: (delta: number) => void;

  // Adrenaline / rumble
  rumble: number;
  addRumble: (amount: number) => void;
  // Pressure response
  pressure: number;
  addPressure: (amount: number) => void;
  resetPressure: () => void;
  // Orb hover signal
  isOrbHovered: boolean;
  setOrbHovered: (hovered: boolean) => void;
  // Orb activation persistence
  isOrbActivated: boolean;
  setOrbActivated: (activated: boolean) => void;

  // Orb visibility (hide after fly-away)
  isOrbVisible: boolean;
  setOrbVisible: (visible: boolean) => void;
  
  // Idle handling
  setIdle: (idle: boolean) => void;
  
  // Actions
  enterMesh: () => void;
  exitMesh: () => void;
  
  startTransition: (nextTheme: WorldTheme) => void;
  completeTransition: () => void;
  goToLevel: (level: 1 | 2 | 3, theme?: WorldTheme) => void;
  
  // Alias for compatibility
  setFractalLevel: (level: number) => void;

  // Pending flight flag to trigger tetra view on next non-genesis page
  pendingFlight: boolean;
  setPendingFlight: (pending: boolean) => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  isInside: false,
  isTransitioning: false,
  isIdle: false,
  currentLevel: 0,
  currentTheme: 'GENESIS',
  isControlEnabled: true,
  controlMode: 'INTERFACE',
  viewMode: null,
  starSize: 0.15,
  zoomLevel: 1,
  rumble: 0,
  pressure: 0,
  isOrbHovered: false,
  isOrbActivated: false,
  isOrbVisible: true,
  
  toggleControl: () => set((state) => ({ isControlEnabled: !state.isControlEnabled })),
  setControlMode: (mode) => set({ controlMode: mode }),
  toggleControlMode: () => set((state) => ({
    controlMode: state.controlMode === 'INTERFACE' ? 'SCENE' : 'INTERFACE'
  })),
  setViewMode: (mode) => set({ viewMode: mode }),
  setStarSize: (size) => set({ starSize: size }),
  adjustZoom: (delta) => set((state) => ({
    zoomLevel: Math.max(0.2, Math.min(8, state.zoomLevel + delta)),
  })),
  addRumble: (amount) => set((state) => ({
    rumble: Math.min(1, state.rumble + amount),
  })),
  addPressure: (amount) => set((state) => ({
    pressure: Math.min(1, state.pressure + amount),
  })),
  resetPressure: () => set({ pressure: 0 }),
  setOrbHovered: (hovered) => set({ isOrbHovered: hovered }),
  setOrbActivated: (activated) => set({ isOrbActivated: activated }),
  pendingFlight: false,
  setPendingFlight: (pending) => set({ pendingFlight: pending }),
  setOrbVisible: (visible) => set({ isOrbVisible: visible }),
  setIdle: (idle) => set({ isIdle: idle }),
  
  // Enhanced enterMesh
  enterMesh: () => set({ 
    isInside: true, 
    currentLevel: 1, 
    currentTheme: 'PRODUCTIVITY',
    controlMode: 'SCENE',
    isControlEnabled: true,
    zoomLevel: 0.8,
  }),
  
  exitMesh: () => set({ 
    isInside: false, 
    isControlEnabled: false, 
    currentLevel: 1, 
    currentTheme: 'GENESIS' 
  }),
  
  startTransition: (nextTheme) => set({ 
    isTransitioning: true, 
    currentTheme: nextTheme 
  }),
  
  completeTransition: () => set((state) => ({ 
    isTransitioning: false, 
    currentLevel: state.currentLevel + 1 
  })),

  goToLevel: (level, theme) => set((state) => ({
    isInside: true,
    isTransitioning: false,
    currentLevel: level,
    currentTheme: theme ?? state.currentTheme,
    controlMode: 'SCENE',
    isControlEnabled: true,
  })),
  
  // Legacy support / Direct control
  setFractalLevel: (level) => set({ currentLevel: level }),
}));


