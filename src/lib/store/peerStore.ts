'use client';

import { create } from 'zustand';

export interface PeerStats {
  status: 'ONLINE' | 'OFFLINE' | 'CONNECTING';
  rssi: number | null;    // dBm
  latency: number | null; // ms
  lastSeen: number;       // timestamp
}

interface PeerStore {
  peers: Record<string, PeerStats>;
  updatePeer: (id: string, stats: Partial<PeerStats>) => void;
  getPeer: (id: string) => PeerStats | undefined;
}

export const usePeerStore = create<PeerStore>((set, get) => ({
  peers: {},

  updatePeer: (id, stats) =>
    set((state) => ({
      peers: {
        ...state.peers,
        [id]: {
          ...(state.peers[id] || { status: 'OFFLINE', rssi: null, latency: null, lastSeen: 0 }),
          ...stats,
          lastSeen: Date.now(),
        },
      },
    })),

  getPeer: (id) => get().peers[id],
}));


