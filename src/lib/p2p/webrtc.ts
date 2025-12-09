/**
 * WEBRTC CONNECTION MANAGER
 * 
 * Manages peer-to-peer WebRTC data channel connections.
 * Handles connection establishment, NAT traversal, and reconnection.
 * 
 * Note: For production, integrate with STUN/TURN servers for NAT traversal.
 */

import type { AgentId, VertexIndex } from '../types/core';

/**
 * WebRTC connection manager
 */
export class WebRTCManager {
  private connections: Map<AgentId, RTCPeerConnection>;
  private dataChannels: Map<AgentId, RTCDataChannel>;
  private onMessage: ((peerId: AgentId, message: string) => void) | null = null;
  private onConnectionChange: ((peerId: AgentId, state: string) => void) | null = null;
  
  constructor(_localVertex: AgentId, _localIndex: VertexIndex) {
    // Parameters stored for potential future use (logging, debugging)
    this.connections = new Map();
    this.dataChannels = new Map();
  }
  
  /**
   * Set message handler
   */
  setMessageHandler(handler: (peerId: AgentId, message: string) => void): void {
    this.onMessage = handler;
  }
  
  /**
   * Set connection state change handler
   */
  setConnectionChangeHandler(handler: (peerId: AgentId, state: string) => void): void {
    this.onConnectionChange = handler;
  }
  
  /**
   * Create offer for peer connection
   */
  async createOffer(peerId: AgentId): Promise<RTCSessionDescriptionInit> {
    const pc = new RTCPeerConnection({
      iceServers: [
        // In production, add STUN/TURN servers here
        { urls: 'stun:stun.l.google.com:19302' },
      ],
    });
    
    // Create data channel
    const channel = pc.createDataChannel('gossip', {
      ordered: true,
    });
    
    this.setupDataChannel(peerId, channel);
    this.setupPeerConnection(peerId, pc);
    
    this.connections.set(peerId, pc);
    this.dataChannels.set(peerId, channel);
    
    // Create offer
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    
    return offer;
  }
  
  /**
   * Handle incoming offer
   */
  async handleOffer(peerId: AgentId, offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
      ],
    });
    
    // Handle incoming data channel
    pc.ondatachannel = (event) => {
      this.setupDataChannel(peerId, event.channel);
    };
    
    this.setupPeerConnection(peerId, pc);
    
    this.connections.set(peerId, pc);
    
    // Set remote description and create answer
    await pc.setRemoteDescription(offer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    
    return answer;
  }
  
  /**
   * Handle incoming answer
   */
  async handleAnswer(peerId: AgentId, answer: RTCSessionDescriptionInit): Promise<void> {
    const pc = this.connections.get(peerId);
    if (!pc) {
      throw new Error(`No connection found for peer ${peerId}`);
    }
    
    await pc.setRemoteDescription(answer);
  }
  
  /**
   * Handle ICE candidate
   */
  async handleIceCandidate(peerId: AgentId, candidate: RTCIceCandidateInit): Promise<void> {
    const pc = this.connections.get(peerId);
    if (!pc) {
      console.warn(`No connection found for peer ${peerId}, ignoring ICE candidate`);
      return;
    }
    
    await pc.addIceCandidate(candidate);
  }
  
  /**
   * Setup data channel handlers
   */
  private setupDataChannel(peerId: AgentId, channel: RTCDataChannel): void {
    channel.onopen = () => {
      console.log(`[WebRTC] Data channel open with ${peerId}`);
      if (this.onConnectionChange) {
        this.onConnectionChange(peerId, 'CONNECTED');
      }
    };
    
    channel.onclose = () => {
      console.log(`[WebRTC] Data channel closed with ${peerId}`);
      if (this.onConnectionChange) {
        this.onConnectionChange(peerId, 'DISCONNECTED');
      }
    };
    
    channel.onerror = (error) => {
      console.error(`[WebRTC] Data channel error with ${peerId}:`, error);
      if (this.onConnectionChange) {
        this.onConnectionChange(peerId, 'FAILED');
      }
    };
    
    channel.onmessage = (event) => {
      if (this.onMessage) {
        this.onMessage(peerId, event.data);
      }
    };
  }
  
  /**
   * Setup peer connection handlers
   */
  private setupPeerConnection(peerId: AgentId, pc: RTCPeerConnection): void {
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        // In production, send ICE candidate to peer via signaling server
        // For now, log it
        console.log(`[WebRTC] ICE candidate for ${peerId}:`, event.candidate);
      }
    };
    
    pc.onconnectionstatechange = () => {
      console.log(`[WebRTC] Connection state with ${peerId}: ${pc.connectionState}`);
      if (this.onConnectionChange) {
        this.onConnectionChange(peerId, pc.connectionState.toUpperCase());
      }
    };
    
    pc.oniceconnectionstatechange = () => {
      console.log(`[WebRTC] ICE connection state with ${peerId}: ${pc.iceConnectionState}`);
    };
  }
  
  /**
   * Send message to peer
   */
  send(peerId: AgentId, message: string): void {
    const channel = this.dataChannels.get(peerId);
    if (!channel || channel.readyState !== 'open') {
      console.warn(`[WebRTC] Cannot send to ${peerId}, channel not open`);
      return;
    }
    
    channel.send(message);
  }
  
  /**
   * Close connection to peer
   */
  close(peerId: AgentId): void {
    const pc = this.connections.get(peerId);
    const channel = this.dataChannels.get(peerId);
    
    if (channel) {
      channel.close();
      this.dataChannels.delete(peerId);
    }
    
    if (pc) {
      pc.close();
      this.connections.delete(peerId);
    }
  }
  
  /**
   * Close all connections
   */
  closeAll(): void {
    for (const peerId of this.connections.keys()) {
      this.close(peerId);
    }
  }
  
  /**
   * Get connection state
   */
  getConnectionState(peerId: AgentId): string | null {
    const pc = this.connections.get(peerId);
    if (!pc) return null;
    return pc.connectionState;
  }
  
  /**
   * Get data channel
   */
  getDataChannel(peerId: AgentId): RTCDataChannel | null {
    return this.dataChannels.get(peerId) || null;
  }
}

