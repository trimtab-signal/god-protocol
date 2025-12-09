/**
 * NETWORK TYPES - P2P GOSSIP PROTOCOL
 * 
 * Defines message types, connection types, and packet visualization
 * for the peer-to-peer gossip protocol (Operation Synapse).
 */

import type { AgentId, VertexIndex } from './core';

// Re-export for convenience
export type { AgentId, VertexIndex };

/**
 * Message types in the gossip protocol
 */
export type MessageType = 
  | 'PULSE'           // Heartbeat (every 5s)
  | 'STATE_UPDATE'    // Module state changed
  | 'ACK'             // Acknowledgment
  | 'SYNC_REQUEST'    // Request full state sync
  | 'SYNC_RESPONSE';  // Full state response

/**
 * Base message structure
 */
export interface GossipMessage {
  id: string;                    // Unique message ID
  type: MessageType;
  from: AgentId;
  fromIndex: VertexIndex;
  timestamp: number;
  signature: string;             // Cryptographic signature
  ttl: number;                   // Time-to-live (hop count)
}

/**
 * Pulse message (heartbeat)
 */
export interface PulseMessage extends GossipMessage {
  type: 'PULSE';
  resonance: number;             // Current Hz level (0-100)
  status: 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'EMERGENCY';
  lastActivity: number;          // Last user interaction
}

/**
 * State update message (critical change)
 */
export interface StateUpdateMessage extends GossipMessage {
  type: 'STATE_UPDATE';
  module: string;                // Which module changed
  state: any;                    // New state (encrypted)
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

/**
 * Acknowledgment message
 */
export interface AckMessage extends GossipMessage {
  type: 'ACK';
  messageId: string;             // ID of message being acknowledged
  receivedAt: number;
}

/**
 * Sync request message
 */
export interface SyncRequestMessage extends GossipMessage {
  type: 'SYNC_REQUEST';
}

/**
 * Sync response message
 */
export interface SyncResponseMessage extends GossipMessage {
  type: 'SYNC_RESPONSE';
  state: any;                    // Full state export
}

/**
 * Connection state
 */
export interface Connection {
  peerId: AgentId;
  peerIndex: VertexIndex;
  channel: RTCDataChannel | null;
  state: 'CONNECTING' | 'CONNECTED' | 'DISCONNECTED' | 'FAILED';
  latency: number;               // Round-trip time in ms
  lastPulse: number;             // Last heartbeat received
  packetsIn: number;             // Received packet count
  packetsOut: number;            // Sent packet count
}

/**
 * Network topology state
 */
export interface NetworkState {
  localVertex: AgentId | null;
  localIndex: VertexIndex | null;
  connections: Map<AgentId, Connection>;
  messageQueue: GossipMessage[];
  messageHistory: Map<string, GossipMessage>;
  isOnline: boolean;
  resonance: number;             // Current Hz level
  status: 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'EMERGENCY';
  lastActivity: number;
}

/**
 * Packet visualization data
 */
export interface PacketVisualization {
  id: string;
  type: MessageType;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  fromIndex: VertexIndex;
  toIndex: VertexIndex | -1;    // -1 = broadcast to all
  progress: number;              // 0-1 along edge
  createdAt: number;
  color: string;                 // Hex color
  speed: number;                 // Animation speed multiplier
}

/**
 * Alert data
 */
export interface Alert {
  id: string;
  type: 'CRITICAL' | 'WARNING' | 'INFO';
  message: string;
  timestamp: number;
  module?: string;
}

