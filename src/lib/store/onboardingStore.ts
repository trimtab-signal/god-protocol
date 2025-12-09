/**
 * ONBOARDING STORE - GENESIS STATE MACHINE
 * 
 * Tracks the user's progress from VOID to STABILIZED.
 * Manages the onboarding flow state.
 */

import { create } from 'zustand';
import { useNetworkStore } from './networkStore';
import { createAgentId } from '../types/core';

/**
 * Genesis state progression:
 * VOID → BOOTING → SCANNING → LINKING → STABILIZED
 */
export type GenesisState = 
  | 'VOID'          // 0. Initial state (no identity)
  | 'BOOTING'       // 1. Generating Wallet/Key (Bio-Lock)
  | 'SCANNING'      // 2. Camera open, looking for QR codes
  | 'LINKING'       // 3. Handshaking with peers
  | 'STABILIZED';   // 4. K₄ Graph complete, redirect to Dashboard

/**
 * User class determines tutorial complexity and language
 */
export type UserClass = 
  | 'OPERATOR'    // Beginner/Child - Simple language, gamified
  | 'ARTIFICER'   // Builder/Teen - Technical language, fabrication focus
  | 'ARCHITECT';  // Expert/Adult - Strategic language, governance focus

/**
 * Peer connection data
 */
export interface PeerConnection {
  id: string;
  address: string;
  name?: string;
  scannedAt: Date;
  qrData: string;
}

interface OnboardingStore {
  // State
  currentState: GenesisState;
  progress: number; // 0-100
  
  // Identity
  walletAddress: string | null;
  bioSignature: string | null; // Encrypted private key (hidden from user)
  userClass: UserClass | null; // Selected operator class
  classSelected: boolean; // Has user chosen their class?
  
  // Tutorial state
  tutorialStep: number; // Current tutorial step
  tutorialComplete: boolean;
  showTutorial: boolean;
  
  // Peer connections
  peers: PeerConnection[];
  
  // Actions
  setState: (state: GenesisState) => void;
  setProgress: (progress: number) => void;
  setWallet: (address: string, signature: string) => void;
  setUserClass: (userClass: UserClass) => void;
  setTutorialStep: (step: number) => void;
  completeTutorial: () => void;
  setShowTutorial: (show: boolean) => void;
  addPeer: (peer: Omit<PeerConnection, 'id' | 'scannedAt'>) => void;
  removePeer: (peerId: string) => void;
  reset: () => void;
  
  // Computed
  canStabilize: () => boolean; // True when 4 vertices (including self)
  getVertexCount: () => number; // Total vertices (1 self + peers)
}

const initialState = {
  currentState: 'VOID' as GenesisState,
  progress: 0,
  walletAddress: null,
  bioSignature: null,
  userClass: null,
  classSelected: false,
  tutorialStep: 0,
  tutorialComplete: false,
  showTutorial: true,
  peers: [],
};

export const useOnboardingStore = create<OnboardingStore>((set, get) => ({
  ...initialState,
  
  setState: (state) => {
    set({ currentState: state });
    
    // Auto-progress to next state when conditions are met
    if (state === 'BOOTING' && get().walletAddress) {
      setTimeout(() => {
        set({ currentState: 'SCANNING' });
      }, 1000);
    }
    
    // Check if we can stabilize
    if (state === 'LINKING' && get().canStabilize()) {
      setTimeout(() => {
        set({ currentState: 'STABILIZED' });
        
        // Initialize network when stabilized
        const { walletAddress, peers } = get();
        if (walletAddress) {
          // Initialize network store with local vertex
          const localVertex = createAgentId(walletAddress);
          const localIndex = 0 as const; // User is always vertex 0
          
          useNetworkStore.getState().initialize(localVertex, localIndex);
          
          // Add peer connections (simplified - in production, establish WebRTC)
          peers.forEach((peer, index) => {
            const peerVertex = createAgentId(peer.address);
            const peerIndex = (index + 1) as 0 | 1 | 2 | 3;
            
            // Create connection (simplified - WebRTC setup would happen here)
            const connection = {
              peerId: peerVertex,
              peerIndex,
              channel: null, // WebRTC channel would be set up here
              state: 'CONNECTED' as const,
              latency: 50, // Default latency
              lastPulse: Date.now(),
              packetsIn: 0,
              packetsOut: 0,
            };
            
            useNetworkStore.getState().addConnection(connection);
          });
        }
      }, 500);
    }
  },
  
  setProgress: (progress) => {
    set({ progress: Math.max(0, Math.min(100, progress)) });
  },
  
  setWallet: (address, signature) => {
    set({ 
      walletAddress: address,
      bioSignature: signature,
    });
    
    // Auto-advance to scanning if in booting state
    if (get().currentState === 'BOOTING') {
      setTimeout(() => {
        set({ currentState: 'SCANNING' });
      }, 1000);
    }
  },
  
  setUserClass: (userClass) => {
    set({ userClass, classSelected: true });
    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('god-user-class', userClass);
    }
  },
  
  setTutorialStep: (step) => {
    set({ tutorialStep: step });
  },
  
  completeTutorial: () => {
    set({ tutorialComplete: true, showTutorial: false });
    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('god-tutorial-complete', 'true');
    }
  },
  
  setShowTutorial: (show) => {
    set({ showTutorial: show });
  },
  
  addPeer: (peerData) => {
    const peer: PeerConnection = {
      ...peerData,
      id: `peer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      scannedAt: new Date(),
    };
    
    set((state) => ({
      peers: [...state.peers, peer],
    }));
    
    // Play scan success sound
    playScanSuccessSound();
    
    // Check if we can stabilize
    if (get().canStabilize()) {
      setTimeout(() => {
        set({ currentState: 'LINKING' });
      }, 500);
    }
  },
  
  removePeer: (peerId) => {
    set((state) => ({
      peers: state.peers.filter(p => p.id !== peerId),
    }));
  },
  
  reset: () => {
    set(initialState);
  },
  
  canStabilize: () => {
    const { walletAddress, peers } = get();
    // Need 4 total vertices: 1 self + 3 peers
    return walletAddress !== null && peers.length >= 3;
  },
  
  getVertexCount: () => {
    const { walletAddress, peers } = get();
    return (walletAddress ? 1 : 0) + peers.length;
  },
}));

/**
 * Play scan success sound (high pitch chirp)
 */
function playScanSuccessSound() {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.setValueAtTime(1200, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(1800, audioContext.currentTime + 0.1);
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.15);
}

