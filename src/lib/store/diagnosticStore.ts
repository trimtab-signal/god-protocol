import { create } from 'zustand';

/**
 * DIAGNOSTIC STORE - The Geek Log
 * 
 * Central state for all system diagnostics:
 * - Performance (FPS, WebGL, draw calls)
 * - Network (P2P mesh, latency, packets)
 * - Geometry (Node health, quorum, jitterbug)
 */
export interface DiagnosticState {
  // UI State
  isModalOpen: boolean;

  // Performance & Graphics
  fps: number;
  glStatus: 'Active' | 'Lost' | 'Initializing';
  activeDrawCalls: number;
  memoryUsageMB: number;

  // Network (P2P Gossip)
  meshStatus: 'Online' | 'Degraded' | 'Offline';
  peerCount: number;
  avgLatencyMs: number;
  packetsPerSecond: number;
  lastJitterbug: string;

  // Geometry State
  nodeHealth: {
    vertex0: 'Healthy' | 'Degraded' | 'Offline';
    vertex1: 'Healthy' | 'Degraded' | 'Offline';
    vertex2: 'Healthy' | 'Degraded' | 'Offline';
    vertex3: 'Healthy' | 'Degraded' | 'Offline';
  };
  quorumStatus: 'Active' | 'Insufficient' | 'N/A';
  lastJitterbugTimestamp: number;

  // Actions
  toggleModal: (open?: boolean) => void;
  updatePerformance: (data: {
    fps?: number;
    drawCalls?: number;
    glStatus?: DiagnosticState['glStatus'];
    memoryUsageMB?: number;
  }) => void;
  updateNetwork: (data: {
    meshStatus?: DiagnosticState['meshStatus'];
    peerCount?: number;
    avgLatencyMs?: number;
    packetsPerSecond?: number;
    lastJitterbug?: string;
  }) => void;
  updateGeometry: (data: {
    nodeHealth?: Partial<DiagnosticState['nodeHealth']>;
    quorumStatus?: DiagnosticState['quorumStatus'];
    lastJitterbugTimestamp?: number;
  }) => void;
}

export const useDiagnosticStore = create<DiagnosticState>((set) => ({
  // Initial State
  isModalOpen: false,
  fps: 0,
  glStatus: 'Initializing',
  activeDrawCalls: 0,
  memoryUsageMB: 0,
  meshStatus: 'Offline',
  peerCount: 0,
  avgLatencyMs: 0,
  packetsPerSecond: 0,
  lastJitterbug: 'N/A',
  nodeHealth: {
    vertex0: 'Offline',
    vertex1: 'Offline',
    vertex2: 'Offline',
    vertex3: 'Offline',
  },
  quorumStatus: 'N/A',
  lastJitterbugTimestamp: 0,

  // Actions
  toggleModal: (open) => set((state) => ({ 
    isModalOpen: open !== undefined ? open : !state.isModalOpen 
  })),

  updatePerformance: (data) => set((state) => ({
    ...state,
    ...data,
  })),

  updateNetwork: (data) => set((state) => ({
    ...state,
    ...data,
  })),

  updateGeometry: (data) => set((state) => ({
    ...state,
    nodeHealth: { ...state.nodeHealth, ...data.nodeHealth },
    quorumStatus: data.quorumStatus ?? state.quorumStatus,
    lastJitterbugTimestamp: data.lastJitterbugTimestamp ?? state.lastJitterbugTimestamp,
  })),
}));





