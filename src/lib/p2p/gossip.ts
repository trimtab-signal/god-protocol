/**
 * GOSSIP PROTOCOL ENGINE
 * 
 * Implements epidemic broadcast with eventual consistency.
 * Messages spread through the mesh like a virus.
 */

import { v4 as uuidv4 } from 'uuid';
import type {
  GossipMessage,
  PulseMessage,
  StateUpdateMessage,
  AckMessage,
  Connection,
} from '../types/network';
import type { AgentId, VertexIndex } from '../types/core';
import { encrypt, decrypt, sign, verify } from './crypto';
import { WebRTCManager } from './webrtc';
import { useGameStore } from '../store/gameStore';
import GOD_CONFIG from '@/god.config';

/**
 * GOSSIP PROTOCOL ENGINE
 * 
 * Implements epidemic broadcast with eventual consistency
 * Messages spread through the mesh like a virus
 */
export class GossipProtocol {
  private localVertex: AgentId;
  private localIndex: VertexIndex;
  private connections: Map<AgentId, Connection>;
  private messageHistory: Map<string, GossipMessage>;
  private pulseInterval: NodeJS.Timeout | null = null;
  private deadConnectionCleanup: NodeJS.Timeout | null = null;
  private webrtc: WebRTCManager;
  
  // Callbacks
  private onPacketVisualization: ((packet: any) => void) | null = null;
  private onAlert: ((alert: any) => void) | null = null;
  
  // Constants (from config)
  private readonly PULSE_INTERVAL = GOD_CONFIG.network.heartbeatInterval;
  private readonly MESSAGE_TTL = 10;          // Max 10 hops
  private readonly DEAD_THRESHOLD = GOD_CONFIG.network.deadThreshold;
  
  constructor(localVertex: AgentId, localIndex: VertexIndex) {
    this.localVertex = localVertex;
    this.localIndex = localIndex;
    this.connections = new Map();
    this.messageHistory = new Map();
    this.webrtc = new WebRTCManager(localVertex, localIndex);
    
    // Setup WebRTC handlers
    this.webrtc.setMessageHandler((peerId, message) => {
      this.receive(peerId as AgentId, message);
    });
    
    this.webrtc.setConnectionChangeHandler((peerId, state) => {
      this.handleConnectionStateChange(peerId as AgentId, state);
    });
  }
  
  /**
   * Set packet visualization callback
   */
  setPacketVisualizationCallback(callback: (packet: any) => void): void {
    this.onPacketVisualization = callback;
  }
  
  /**
   * Set alert callback
   */
  setAlertCallback(callback: (alert: any) => void): void {
    this.onAlert = callback;
  }
  
  /**
   * Start the gossip protocol
   */
  start(): void {
    console.log('[Gossip] Starting protocol...');
    
    // Start heartbeat
    this.startPulse();
    
    // Start dead connection cleanup
    this.startDeadConnectionCleanup();
    
    console.log('[Gossip] Protocol online');
  }
  
  /**
   * Stop the gossip protocol
   */
  stop(): void {
    console.log('[Gossip] Stopping protocol...');
    
    if (this.pulseInterval) {
      clearInterval(this.pulseInterval);
      this.pulseInterval = null;
    }
    
    if (this.deadConnectionCleanup) {
      clearInterval(this.deadConnectionCleanup);
      this.deadConnectionCleanup = null;
    }
    
    this.webrtc.closeAll();
    
    console.log('[Gossip] Protocol offline');
  }
  
  /**
   * Add connection
   */
  addConnection(connection: Connection): void {
    this.connections.set(connection.peerId, connection);
  }
  
  /**
   * Remove connection
   */
  removeConnection(peerId: AgentId): void {
    this.connections.delete(peerId);
    this.webrtc.close(peerId);
  }
  
  /**
   * Start sending heartbeat pulses
   */
  private startPulse(): void {
    // Send initial pulse immediately
    this.sendPulse();
    
    // Then every 5 seconds
    this.pulseInterval = setInterval(() => {
      this.sendPulse();
    }, this.PULSE_INTERVAL);
  }
  
  /**
   * Send heartbeat pulse to all connected peers
   */
  private sendPulse(): void {
    const gameState = useGameStore.getState();
    
    const message: PulseMessage = {
      id: uuidv4(),
      type: 'PULSE',
      from: this.localVertex,
      fromIndex: this.localIndex,
      timestamp: Date.now(),
      signature: '', // Will be signed below
      ttl: this.MESSAGE_TTL,
      resonance: gameState.currentVoltage,
      status: this.getStatusFromVoltage(gameState.currentVoltage),
      lastActivity: gameState.lastActivity.getTime(),
    };
    
    // Sign message
    message.signature = sign(message);
    
    // Broadcast to all peers (async, fire and forget)
    this.broadcast(message).catch(err => {
      console.error('[Gossip] Broadcast failed:', err);
    });
    
    // Visual: Show pulse along all edges
    this.visualizePulse(message);
  }
  
  /**
   * Get status from voltage
   */
  private getStatusFromVoltage(voltage: number): 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'EMERGENCY' {
    if (voltage >= 80) return 'HEALTHY';
    if (voltage >= 40) return 'WARNING';
    if (voltage > 0) return 'CRITICAL';
    return 'EMERGENCY';
  }
  
  /**
   * Broadcast message to all connected peers
   */
  async broadcast(message: GossipMessage): Promise<void> {
    // Decrement TTL
    message.ttl--;
    
    // Don't broadcast if TTL exhausted
    if (message.ttl <= 0) {
      console.warn('[Gossip] Message TTL exhausted, dropping:', message.id);
      return;
    }
    
    // Add to history (prevent re-broadcast)
    this.messageHistory.set(message.id, message);
    
    // Send to all connected peers
    const sendPromises: Promise<void>[] = [];
    for (const [_peerId, connection] of this.connections) {
      if (connection.state === 'CONNECTED' && connection.channel) {
        sendPromises.push(this.send(connection, message));
      }
    }
    await Promise.all(sendPromises);
  }
  
  /**
   * Send message to specific peer
   */
  private async send(connection: Connection, message: GossipMessage): Promise<void> {
    try {
      // Get addresses for encryption
      const localAddress = this.localVertex as string; // AgentId is branded string
      const peerAddress = connection.peerId as string;
      
      // Encrypt message (CONSTITUTIONAL: All messages MUST be encrypted)
      const encrypted = await encrypt(JSON.stringify(message), localAddress, peerAddress);
      
      // Send via WebRTC data channel
      if (connection.channel && connection.channel.readyState === 'open') {
        connection.channel.send(encrypted);
        connection.packetsOut++;
        console.log(`[Gossip] Sent encrypted ${message.type} to ${connection.peerId}`);
      } else {
        // Fallback: use WebRTC manager
        this.webrtc.send(connection.peerId, encrypted);
        connection.packetsOut++;
      }
    } catch (err) {
      console.error('[Gossip] Send failed:', err);
      this.handleConnectionFailure(connection);
    }
  }
  
  /**
   * Handle incoming message from peer
   */
  async receive(fromPeer: AgentId, encrypted: string): Promise<void> {
    try {
      // Get addresses for decryption
      const localAddress = this.localVertex as string; // AgentId is branded string
      const peerAddress = fromPeer as string;
      
      // Decrypt message (CONSTITUTIONAL: All messages MUST be decrypted)
      const decrypted = await decrypt(encrypted, localAddress, peerAddress);
      const message = JSON.parse(decrypted) as GossipMessage;
      
      // Verify signature
      if (!verify(message)) {
        console.error('[Gossip] Invalid signature, dropping message');
        return;
      }
      
      // Check if we've seen this message before
      if (this.messageHistory.has(message.id)) {
        console.log('[Gossip] Duplicate message, ignoring:', message.id);
        return;
      }
      
      // Update connection stats
      const connection = this.connections.get(fromPeer);
      if (connection) {
        connection.packetsIn++;
        connection.lastPulse = Date.now();
      }
      
      // Process message by type
      await this.processMessage(message, fromPeer);
      
      // Re-broadcast to other peers (epidemic spread)
      if (message.ttl > 0) {
        this.rebroadcast(message, fromPeer);
      }
      
    } catch (err) {
      console.error('[Gossip] Receive failed:', err);
    }
  }
  
  /**
   * Process message based on type
   */
  private async processMessage(
    message: GossipMessage,
    fromPeer: AgentId
  ): Promise<void> {
    switch (message.type) {
      case 'PULSE':
        this.handlePulse(message as PulseMessage, fromPeer);
        break;
        
      case 'STATE_UPDATE':
        await this.handleStateUpdate(message as StateUpdateMessage, fromPeer);
        break;
        
      case 'ACK':
        this.handleAck(message as AckMessage);
        break;
        
      case 'SYNC_REQUEST':
        this.handleSyncRequest(fromPeer);
        break;
        
      case 'SYNC_RESPONSE':
        this.handleSyncResponse(message);
        break;
    }
  }
  
  /**
   * Handle pulse (heartbeat) message
   */
  private handlePulse(message: PulseMessage, fromPeer: AgentId): void {
    console.log(`[Gossip] Pulse from ${fromPeer}: ${message.resonance} Hz`);
    
    // Update connection
    const connection = this.connections.get(fromPeer);
    if (connection) {
      connection.lastPulse = Date.now();
    }
    
    // Visual: Show pulse along edge
    this.visualizePulse(message);
    
    // Send ACK
    this.sendAck(message.id, fromPeer);
  }
  
  /**
   * Handle state update (critical change)
   */
  private async handleStateUpdate(
    message: StateUpdateMessage,
    fromPeer: AgentId
  ): Promise<void> {
    console.log(`[Gossip] State update from ${fromPeer}:`, message.module);
    
    // Visual: Show packet along edge (color by priority)
    this.visualizeStateUpdate(message);
    
    // If CRITICAL priority, trigger alert
    if (message.priority === 'CRITICAL') {
      this.triggerAlert(message);
    }
    
    // Send ACK
    this.sendAck(message.id, fromPeer);
  }
  
  /**
   * Handle acknowledgment
   */
  private handleAck(message: AckMessage): void {
    console.log(`[Gossip] ACK received for message ${message.messageId}`);
    
    // Calculate latency
    const original = this.messageHistory.get(message.messageId);
    if (original) {
      const latency = message.timestamp - original.timestamp;
      this.updateLatency(message.from, latency);
    }
  }
  
  /**
   * Send acknowledgment
   */
  private sendAck(messageId: string, toPeer: AgentId): void {
    const connection = this.connections.get(toPeer);
    if (!connection) return;
    
    const ack: AckMessage = {
      id: uuidv4(),
      type: 'ACK',
      from: this.localVertex,
      fromIndex: this.localIndex,
      timestamp: Date.now(),
      signature: '', // Will be signed
      ttl: 1, // ACKs don't propagate
      messageId,
      receivedAt: Date.now(),
    };
    
    ack.signature = sign(ack);
    
    this.send(connection, ack);
  }
  
  /**
   * Re-broadcast message to other peers (epidemic spread)
   */
  private rebroadcast(message: GossipMessage, skipPeer: AgentId): void {
    for (const [peerId, connection] of this.connections) {
      // Don't send back to origin
      if (peerId === skipPeer) continue;
      
      if (connection.state === 'CONNECTED') {
        this.send(connection, message);
      }
    }
  }
  
  /**
   * Clean up dead connections
   */
  private startDeadConnectionCleanup(): void {
    this.deadConnectionCleanup = setInterval(() => {
      const now = Date.now();
      
      for (const [peerId, connection] of this.connections) {
        const timeSinceLastPulse = now - connection.lastPulse;
        
        if (timeSinceLastPulse > this.DEAD_THRESHOLD) {
          console.warn(`[Gossip] Peer ${peerId} is dead, removing`);
          this.handleConnectionFailure(connection);
        }
      }
    }, 5000); // Check every 5 seconds
  }
  
  /**
   * Handle connection failure
   */
  private handleConnectionFailure(connection: Connection): void {
    console.error('[Gossip] Connection failed:', connection.peerId);
    
    // Update connection state
    connection.state = 'FAILED';
    
    // Visual: Show edge turning red/grey
    this.visualizeConnectionFailure(connection);
  }
  
  /**
   * Handle connection state change
   */
  private handleConnectionStateChange(peerId: AgentId, state: string): void {
    const connection = this.connections.get(peerId);
    if (connection) {
      connection.state = state as Connection['state'];
    }
  }
  
  /**
   * Update latency measurement
   */
  private updateLatency(peerId: AgentId, latency: number): void {
    const connection = this.connections.get(peerId);
    if (connection) {
      // Exponential moving average
      connection.latency = connection.latency * 0.7 + latency * 0.3;
      
      console.log(`[Gossip] Latency to ${peerId}: ${connection.latency.toFixed(2)}ms`);
    }
  }
  
  /**
   * Visualize pulse along edges
   */
  private visualizePulse(message: PulseMessage): void {
    if (!this.onPacketVisualization) return;
    
    // Broadcast to all connected peers
    for (const [_peerId, connection] of this.connections) {
      if (connection.state === 'CONNECTED') {
        this.onPacketVisualization({
          id: message.id,
          type: 'PULSE',
          priority: 'LOW',
          fromIndex: message.fromIndex,
          toIndex: connection.peerIndex,
          progress: 0,
          createdAt: Date.now(),
          color: GOD_CONFIG.colors.primary, // Primary color
          speed: 1.0,
        });
      }
    }
  }
  
  /**
   * Visualize state update packet
   */
  private visualizeStateUpdate(message: StateUpdateMessage): void {
    if (!this.onPacketVisualization) return;
    
    // Determine color by priority (from config)
    const color = {
      LOW: GOD_CONFIG.colors.primary,      // Primary
      MEDIUM: GOD_CONFIG.colors.info,      // Info
      HIGH: GOD_CONFIG.colors.warning,     // Warning
      CRITICAL: GOD_CONFIG.colors.alert,   // Alert
    }[message.priority];
    
    const speed = message.priority === 'CRITICAL' ? 2.0 : 1.0;
    
    // Broadcast to all connected peers
    for (const [_peerId, connection] of this.connections) {
      if (connection.state === 'CONNECTED') {
        this.onPacketVisualization({
          id: message.id,
          type: 'STATE_UPDATE',
          priority: message.priority,
          fromIndex: message.fromIndex,
          toIndex: connection.peerIndex,
          progress: 0,
          createdAt: Date.now(),
          color,
          speed,
        });
      }
    }
  }
  
  /**
   * Visualize connection failure
   */
  private visualizeConnectionFailure(connection: Connection): void {
    // Edge state will be updated by network store
    console.log(`[Gossip] Visualizing connection failure: ${connection.peerId}`);
  }
  
  /**
   * Trigger alert for critical state change
   */
  private triggerAlert(message: StateUpdateMessage): void {
    console.log('[Gossip] 🚨 CRITICAL ALERT:', message);
    
    if (this.onAlert) {
      this.onAlert({
        id: message.id,
        type: 'CRITICAL',
        message: `Critical state change in ${message.module}`,
        timestamp: Date.now(),
        module: message.module,
      });
    }
    
    // Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('G.O.D. Protocol Alert', {
        body: `Critical state change in ${message.module}`,
        icon: '/icon-emergency.png',
        tag: message.id,
      });
    }
    
    // Play alert sound (if available)
    try {
      const audio = new Audio('/sounds/alert.wav');
      audio.play().catch(() => {
        // Ignore audio errors
      });
    } catch {
      // Ignore audio errors
    }
  }
  
  /**
   * Broadcast state change to mesh
   */
  broadcastStateChange(
    module: string,
    state: any,
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'MEDIUM'
  ): void {
    const message: StateUpdateMessage = {
      id: uuidv4(),
      type: 'STATE_UPDATE',
      from: this.localVertex,
      fromIndex: this.localIndex,
      timestamp: Date.now(),
      signature: '',
      ttl: this.MESSAGE_TTL,
      module,
      state,
      priority,
    };
    
    message.signature = sign(message);
    
    // Broadcast (async, fire and forget)
    this.broadcast(message).catch(err => {
      console.error('[Gossip] Broadcast failed:', err);
    });
  }
  
  /**
   * Handle sync request
   */
  private handleSyncRequest(fromPeer: AgentId): void {
    console.log(`[Gossip] Sync requested by ${fromPeer}`);
    // Sync response implementation would go here
  }
  
  /**
   * Handle sync response
   */
  private handleSyncResponse(_message: any): void {
    console.log('[Gossip] Received sync response');
    // State import would go here
  }
  
  /**
   * Get WebRTC manager (for external connection setup)
   */
  getWebRTCManager(): WebRTCManager {
    return this.webrtc;
  }
}

