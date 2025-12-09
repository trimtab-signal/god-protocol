import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ConnectionStatus, MeshMessage, MeshNode, PhenixStatus } from '../meshtastic/types';

/**
 * PHENIX STORE
 * 
 * Global state management for Phenix Communicator.
 * Tracks connection status, messages, nodes, and settings.
 */

interface PhenixState {
  // Connection
  connectionStatus: ConnectionStatus;
  deviceStatus: PhenixStatus;
  
  // Mesh network
  nodes: MeshNode[];
  messages: MeshMessage[];
  unreadCount: number;
  
  // Settings
  hapticIntensity: number;
  currentChannel: string;
  familyChannelKey: string | null;
  
  // Emergency
  isSOSActive: boolean;
  lastCheckIn: number | null;
  
  // Actions
  setConnectionStatus: (status: ConnectionStatus) => void;
  setDeviceStatus: (status: PhenixStatus) => void;
  addNode: (node: MeshNode) => void;
  removeNode: (nodeId: string) => void;
  addMessage: (message: MeshMessage) => void;
  markMessagesRead: () => void;
  setHapticIntensity: (intensity: number) => void;
  setCurrentChannel: (channel: string) => void;
  setFamilyChannelKey: (key: string | null) => void;
  setSOSActive: (active: boolean) => void;
  recordCheckIn: () => void;
  clearMessages: () => void;
}

export const usePhenixStore = create<PhenixState>()(
  persist(
    (set, get) => ({
      // Initial state
      connectionStatus: 'disconnected',
      deviceStatus: {
        connected: false,
        battery: 100,
        voltage: 4.2,
        meshNodes: 0,
        lastSeen: 0,
        signalStrength: 0,
        channelUtilization: 0,
      },
      nodes: [],
      messages: [],
      unreadCount: 0,
      hapticIntensity: 0.8,
      currentChannel: 'LongFast',
      familyChannelKey: null,
      isSOSActive: false,
      lastCheckIn: null,
      
      // Actions
      setConnectionStatus: (status) => set({ connectionStatus: status }),
      
      setDeviceStatus: (status) => set({ deviceStatus: status }),
      
      addNode: (node) => set((state) => {
        const existing = state.nodes.findIndex(n => n.id === node.id);
        if (existing >= 0) {
          const nodes = [...state.nodes];
          nodes[existing] = node;
          return { nodes };
        }
        return { nodes: [...state.nodes, node] };
      }),
      
      removeNode: (nodeId) => set((state) => ({
        nodes: state.nodes.filter(n => n.id !== nodeId),
      })),
      
      addMessage: (message) => set((state) => ({
        messages: [message, ...state.messages].slice(0, 100), // Keep last 100
        unreadCount: state.unreadCount + 1,
      })),
      
      markMessagesRead: () => set({ unreadCount: 0 }),
      
      setHapticIntensity: (intensity) => set({ 
        hapticIntensity: Math.max(0, Math.min(1, intensity)) 
      }),
      
      setCurrentChannel: (channel) => set({ currentChannel: channel }),
      
      setFamilyChannelKey: (key) => set({ familyChannelKey: key }),
      
      setSOSActive: (active) => set({ isSOSActive: active }),
      
      recordCheckIn: () => set({ lastCheckIn: Date.now() }),
      
      clearMessages: () => set({ messages: [], unreadCount: 0 }),
    }),
    {
      name: 'god-phenix',
      partialize: (state) => ({
        hapticIntensity: state.hapticIntensity,
        currentChannel: state.currentChannel,
        familyChannelKey: state.familyChannelKey,
        lastCheckIn: state.lastCheckIn,
      }),
    }
  )
);




