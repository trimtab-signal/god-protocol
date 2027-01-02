'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type UserClass = 'OPERATOR' | 'ARTIFICER' | 'ARCHITECT';
export type UserRole = 'OPERATOR' | 'ARTIFICER' | 'ARCHITECT' | 'SPECTATOR';
export type UserId = string;

interface UserState {
  // Identity & crypto
  userId: UserId | null;
  publicKey: string | null;
  privateKey: string | null;
  genesisTimestamp: number | null;

  // Human-facing identity
  userName: string;
  userRole: UserRole;
  nodeId: string;
  hasCompletedGenesis: boolean;

  // Classification & ritual
  userClass: UserClass | null;
  hasOnboarded: boolean;
  hasSelectedClass: boolean;

  // K₄ formation
  tetrahedronId: string | null;
  peerIds: UserId[];
  isFormed: boolean;

  // Actions
  setUserId: (id: UserId) => void;
  setPublicKey: (key: string) => void;
  setPrivateKey: (key: string) => void;
  setGenesisTimestamp: (ts: number) => void;
  setUserClass: (c: UserClass) => void;
  selectClass: () => void;
  completeOnboarding: () => void;
  setTetrahedronId: (id: string) => void;
  addPeerId: (id: UserId) => void;
  formTetrahedron: () => void;

  setUserName: (name: string) => void;
  setUserRole: (role: UserRole) => void;
  completeGenesis: () => void;

  reset: () => void;
}

const defaultNodeId =
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `node-${Date.now()}`;

// ═══════════════════════════════════════════════════════════════════
// INITIAL STATE (Default values for an uninitialized user)
// ═══════════════════════════════════════════════════════════════════
const initialState: UserState = {
  // Identity
  userId: null,
  publicKey: null,
  privateKey: null,
  genesisTimestamp: null,

  // Human-facing identity
  userName: '',
  userRole: 'OPERATOR',
  nodeId: defaultNodeId,
  hasCompletedGenesis: false,

  // Classification - MUST START NULL/false
  userClass: null,
  hasOnboarded: false,
  hasSelectedClass: false,

  // K₄ Formation
  tetrahedronId: null,
  peerIds: [],
  isFormed: false,

  // Default Action implementations...
  setUserId: () => {},
  setPublicKey: () => {},
  setPrivateKey: () => {},
  setGenesisTimestamp: () => {},
  setUserClass: () => {},
  selectClass: () => {},
  completeOnboarding: () => {},
  setTetrahedronId: () => {},
  addPeerId: () => {},
  formTetrahedron: () => {},

  setUserName: () => {},
  setUserRole: () => {},
  completeGenesis: () => {},

  reset: () => {},
};

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      ...initialState,
      setUserId: (id) => set({ userId: id }),
      setPublicKey: (key) => set({ publicKey: key }),
      setPrivateKey: (key) => set({ privateKey: key }),
      setGenesisTimestamp: (ts) => set({ genesisTimestamp: ts }),
      setUserClass: (c) => set({ userClass: c }),
      selectClass: () => set({ hasSelectedClass: true }),
      completeOnboarding: () => set({ hasOnboarded: true }),
      setTetrahedronId: (id) => set({ tetrahedronId: id }),
      addPeerId: (id) => set((state) => ({ peerIds: [...state.peerIds, id] })),
      formTetrahedron: () => set({ isFormed: true }),

      setUserName: (name) => set({ userName: name }),
      setUserRole: (role) => set({ userRole: role }),
      completeGenesis: () => set({ hasCompletedGenesis: true }),

      reset: () =>
        set({
          ...initialState,
          nodeId: defaultNodeId,
          hasSelectedClass: false,
          isFormed: false,
        }),
    }),
    {
      name: 'god-protocol-identity-core',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) =>
        Object.fromEntries(
          Object.entries(state).filter(
            ([key]) =>
              ![
                'setUserId',
                'setPublicKey',
                'setPrivateKey',
                'setGenesisTimestamp',
                'setUserClass',
                'selectClass',
                'completeOnboarding',
                'setTetrahedronId',
                'addPeerId',
                'formTetrahedron',
                'reset',
                'setUserName',
                'setUserRole',
                'completeGenesis',
                'privateKey',
              ].includes(key)
          )
        ) as UserState,
    }
  )
);
