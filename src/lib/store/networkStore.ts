/**
 * NETWORK STORE - P2P GOSSIP STATE
 * 
 * Manages network state: connections, messages, packets, alerts.
 */

import { create } from 'zustand';
import type {
  NetworkState,
  Connection,
  PacketVisualization,
  AgentId,
  VertexIndex,
  Alert,
} from '../types/network';
import { GossipProtocol } from '../p2p/gossip';

interface NetworkStore extends NetworkState {
  // Additional state
  packets: Map<string, PacketVisualization>;
  alerts: Alert[];
  
  // Actions
  initialize: (localVertex: AgentId, localIndex: VertexIndex) => void;
  addConnection: (connection: Connection) => void;
  removeConnection: (peerId: AgentId) => void;
  updatePeerState: (peerId: AgentId, state: any) => void;
  applyStateUpdate: (message: any) => void;
  addPacketVisualization: (packet: PacketVisualization) => void;
  removePacketVisualization: (id: string) => void;
  setEdgeState: (from: VertexIndex, to: VertexIndex, state: string) => void;
  markConnectionDead: (peerId: AgentId) => void;
  confirmDelivery: (messageId: string) => void;
  addAlert: (alert: Alert) => void;
  removeAlert: (id: string) => void;
  exportState: () => any;
  importState: (state: any) => void;
  getGossipProtocol: () => GossipProtocol | null;
  broadcastStateChange: (module: string, state: any, priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') => void;
}

let gossipProtocol: GossipProtocol | null = null;

export const useNetworkStore = create<NetworkStore>((set, get) => ({
  // Initial state
  localVertex: null,
  localIndex: null,
  connections: new Map(),
  messageQueue: [],
  messageHistory: new Map(),
  isOnline: false,
  resonance: 50,
  status: 'HEALTHY',
  lastActivity: Date.now(),
  
  // Packet visualizations (stored in state)
  packets: new Map<string, PacketVisualization>(),
  
  // Alerts
  alerts: [] as Alert[],
  
  // Initialize network
  initialize: (localVertex, localIndex) => {
    // Create gossip protocol instance
    gossipProtocol = new GossipProtocol(localVertex, localIndex);
    
    // Setup packet visualization callback
    gossipProtocol.setPacketVisualizationCallback((packet) => {
      get().addPacketVisualization(packet);
    });
    
    // Setup alert callback
    gossipProtocol.setAlertCallback((alert) => {
      get().addAlert(alert);
    });
    
    // Start protocol
    gossipProtocol.start();
    
    set({
      localVertex,
      localIndex,
      isOnline: true,
    });
  },
  
  // Add connection
  addConnection: (connection) => {
    set((state) => {
      const newConnections = new Map(state.connections);
      newConnections.set(connection.peerId, connection);
      
      // Add to gossip protocol
      if (gossipProtocol) {
        gossipProtocol.addConnection(connection);
      }
      
      return { connections: newConnections };
    });
  },
  
  // Remove connection
  removeConnection: (peerId) => {
    set((state) => {
      const newConnections = new Map(state.connections);
      newConnections.delete(peerId);
      
      // Remove from gossip protocol
      if (gossipProtocol) {
        gossipProtocol.removeConnection(peerId);
      }
      
      return { connections: newConnections };
    });
  },
  
  // Update peer state
  updatePeerState: (peerId, peerState) => {
    console.log(`[Network] Peer ${peerId} state updated:`, peerState);
    // Update peer state in tetrahedron store if needed
  },
  
  // Apply state update
  applyStateUpdate: (message) => {
    console.log('[Network] Applying state update:', message);
    // Apply state change to local store (module-specific)
  },
  
  // Add packet visualization
  addPacketVisualization: (packet) => {
    set((state) => {
      const newPackets = new Map(state.packets || new Map());
      newPackets.set(packet.id, packet);
      return { packets: newPackets };
    });
    
    // Auto-remove after animation completes (5 seconds)
    setTimeout(() => {
      get().removePacketVisualization(packet.id);
    }, 5000);
  },
  
  // Remove packet visualization
  removePacketVisualization: (id) => {
    set((state) => {
      const newPackets = new Map(state.packets || new Map());
      newPackets.delete(id);
      return { packets: newPackets };
    });
  },
  
  // Set edge state
  setEdgeState: (from, to, state) => {
    console.log(`[Network] Edge ${from}→${to} state: ${state}`);
    // Update edge in tetrahedron store
  },
  
  // Mark connection dead
  markConnectionDead: (peerId) => {
    console.log(`[Network] Connection to ${peerId} marked dead`);
    get().removeConnection(peerId);
  },
  
  // Confirm delivery
  confirmDelivery: (messageId) => {
    console.log(`[Network] Message ${messageId} delivered`);
  },
  
  // Add alert
  addAlert: (alert) => {
    set((state) => ({
      alerts: [...state.alerts, alert],
    }));
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
      get().removeAlert(alert.id);
    }, 10000);
  },
  
  // Remove alert
  removeAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.filter(a => a.id !== id),
    }));
  },
  
  // Export state
  exportState: () => {
    return {
      // Full state export for sync
    };
  },
  
  // Import state
  importState: (state) => {
    console.log('[Network] Importing state:', state);
  },
  
  // Get gossip protocol instance
  getGossipProtocol: () => {
    return gossipProtocol;
  },
  
  // Broadcast state change
  broadcastStateChange: (module, state, priority = 'MEDIUM') => {
    if (gossipProtocol) {
      gossipProtocol.broadcastStateChange(module, state, priority);
    } else {
      console.warn('[Network] Gossip protocol not initialized');
    }
  },
}));

