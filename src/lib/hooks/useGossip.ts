/**
 * GOSSIP HOOK
 * 
 * Provides easy access to gossip protocol for broadcasting state changes.
 */

import { useEffect, useRef } from 'react';
import { useNetworkStore } from '../store/networkStore';

type MessageHandler = (message: { topic: string; payload: any; priority: string }) => void;

/**
 * Hook to broadcast state changes via gossip protocol
 */
export function useGossip() {
  const { broadcastStateChange, getGossipProtocol, messageQueue } = useNetworkStore();
  
  /**
   * Broadcast module state change
   */
  const broadcast = (
    module: string,
    state: any,
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'MEDIUM'
  ) => {
    broadcastStateChange(module, state, priority);
  };
  
  /**
   * Check if gossip protocol is online
   */
  const isOnline = () => {
    const protocol = getGossipProtocol();
    return protocol !== null;
  };
  
  /**
   * Subscribe to messages on a specific topic
   * Returns an unsubscribe function
   */
  const subscribe = (topic: string, handler: MessageHandler) => {
    const protocol = getGossipProtocol();
    if (!protocol) {
      return () => {}; // No-op unsubscribe if protocol not available
    }
    
    // Create a message listener
    const listener = (message: any) => {
      if (message.topic === topic || message.module === topic) {
        handler({
          topic: message.topic || message.module,
          payload: message.state || message.payload || message,
          priority: message.priority || 'MEDIUM',
        });
      }
    };
    
    // Register listener (this would be implemented in GossipProtocol)
    // For now, we'll use a polling approach with messageQueue
    const intervalId = setInterval(() => {
      const queue = useNetworkStore.getState().messageQueue;
      queue.forEach((msg: any) => {
        if (msg.topic === topic || msg.module === topic) {
          listener(msg);
        }
      });
    }, 100);
    
    // Return unsubscribe function
    return () => {
      clearInterval(intervalId);
    };
  };
  
  return {
    broadcast,
    subscribe,
    isOnline,
  };
}

