'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * SETTINGS STORE - User Identity & Configuration
 * 
 * Manages:
 * - Cryptographic identity (nodeId, keys)
 * - Onboarding state
 * - User class (Operator/Artificer/Architect)
 * - K₄ tetrahedron formation status
 * - LLM configuration
 * 
 * Constitutional Compliance:
 * - Article I (Privacy): Keys stored locally, never transmitted raw
 * - Article II (Topology): K₄ formation tracked
 */

export type UserClass = 'OPERATOR' | 'ARTIFICER' | 'ARCHITECT';

interface LLMSettings {
  endpointUrl: string;
  apiKey: string;
  modelName: string;
  isEnabled: boolean;
}

interface SettingsState {
  // ═══════════════════════════════════════════════════════════════════
  // IDENTITY (Genesis Phase 1)
  // ═══════════════════════════════════════════════════════════════════
  nodeId: string | null;          // Public identifier (hash)
  privateKey: string | null;      // Private key (base64, should be encrypted)
  publicKey: string | null;       // Public key (base64)
  genesisTimestamp: number | null; // When identity was created
  
  // ═══════════════════════════════════════════════════════════════════
  // ONBOARDING STATE
  // ═══════════════════════════════════════════════════════════════════
  hasCompletedOnboarding: boolean;  // Full ritual complete
  hasCompletedClassSelection: boolean;
  userClass: UserClass | null;
  
  // ═══════════════════════════════════════════════════════════════════
  // K₄ FORMATION (Genesis Phase 2)
  // ═══════════════════════════════════════════════════════════════════
  tetrahedronFormed: boolean;
  tetrahedronId: string | null;
  peerNodeIds: string[];          // The other 3 nodes in the K₄
  
  // ═══════════════════════════════════════════════════════════════════
  // LLM SETTINGS
  // ═══════════════════════════════════════════════════════════════════
  llm: LLMSettings;
  
  // ═══════════════════════════════════════════════════════════════════
  // ACTIONS - Identity
  // ═══════════════════════════════════════════════════════════════════
  setNodeId: (id: string) => void;
  setPrivateKey: (key: string) => void;
  setPublicKey: (key: string) => void;
  setGenesisTimestamp: (ts: number) => void;
  
  // ═══════════════════════════════════════════════════════════════════
  // ACTIONS - Onboarding
  // ═══════════════════════════════════════════════════════════════════
  setUserClass: (userClass: UserClass) => void;
  completeClassSelection: () => void;
  completeOnboarding: () => void;
  resetClassSelection: () => void;
  
  // ═══════════════════════════════════════════════════════════════════
  // ACTIONS - K₄ Formation
  // ═══════════════════════════════════════════════════════════════════
  setTetrahedronFormed: (formed: boolean) => void;
  setTetrahedronId: (id: string) => void;
  addPeerNodeId: (nodeId: string) => void;
  
  // ═══════════════════════════════════════════════════════════════════
  // ACTIONS - LLM
  // ═══════════════════════════════════════════════════════════════════
  updateLLM: (settings: Partial<LLMSettings>) => void;
  
  // ═══════════════════════════════════════════════════════════════════
  // RESET
  // ═══════════════════════════════════════════════════════════════════
  reset: () => void;
}

const initialState = {
  // Identity
  nodeId: null,
  privateKey: null,
  publicKey: null,
  genesisTimestamp: null,
  
  // Onboarding
  hasCompletedOnboarding: false,
  hasCompletedClassSelection: true,
  userClass: 'ARCHITECT' as UserClass,
  
  // K₄ Formation
  tetrahedronFormed: false,
  tetrahedronId: null,
  peerNodeIds: [],
  
  // LLM
  llm: {
    endpointUrl: '',
    apiKey: '',
    modelName: 'llama3-8b',
    isEnabled: false,
  },
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...initialState,
      
      // Identity Actions
      setNodeId: (nodeId) => set({ nodeId }),
      setPrivateKey: (privateKey) => set({ privateKey }),
      setPublicKey: (publicKey) => set({ publicKey }),
      setGenesisTimestamp: (genesisTimestamp) => set({ genesisTimestamp }),
      
      // Onboarding Actions
      setUserClass: (userClass) => set({ userClass }),
      completeClassSelection: () => set({ hasCompletedClassSelection: true }),
      completeOnboarding: () => set({ hasCompletedOnboarding: true }),
      resetClassSelection: () => set({ 
        userClass: null, 
        hasCompletedClassSelection: false 
      }),
      
      // K₄ Formation Actions
      setTetrahedronFormed: (tetrahedronFormed) => set({ tetrahedronFormed }),
      setTetrahedronId: (tetrahedronId) => set({ tetrahedronId }),
      addPeerNodeId: (nodeId) => set((state) => ({
        peerNodeIds: state.peerNodeIds.includes(nodeId)
          ? state.peerNodeIds
          : [...state.peerNodeIds, nodeId].slice(0, 3) // Max 3 peers
      })),
      
      // LLM Actions
      updateLLM: (settings) => set((state) => ({ 
        llm: { ...state.llm, ...settings } 
      })),
      
      // Reset
      reset: () => set(initialState),
    }),
    {
      name: 'god-settings-v2',
      storage: createJSONStorage(() => localStorage),
      // NOTE: In production, privateKey should be encrypted before storage
      // or stored in a secure enclave/IndexedDB with encryption
    }
  )
);


