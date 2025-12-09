/**
 * MODULE INTEGRATION EXAMPLE
 * 
 * Shows how to integrate gossip protocol into custom modules.
 * Use this pattern when building modules that need to broadcast state changes.
 */

import { useGossip } from '../hooks/useGossip';

/**
 * Example: Food Module
 * 
 * When food status changes, broadcast to all peers.
 */
export function useFoodModule() {
  const { broadcast } = useGossip();
  
  const setFoodStatus = (status: 'FULL' | 'EMPTY') => {
    // 1. Update local state
    // foodStore.setState({ status });
    
    // 2. Broadcast to mesh
    broadcast(
      'food',
      { status },
      status === 'EMPTY' ? 'CRITICAL' : 'MEDIUM'
    );
    
    // 3. Visual: Packet flies from your vertex
    // 4. Other vertices receive update within 500ms
    // 5. Their UI updates automatically
  };
  
  return { setFoodStatus };
}

/**
 * Example: Emergency Button
 * 
 * When emergency is triggered, broadcast with CRITICAL priority.
 */
export function useEmergencyModule() {
  const { broadcast } = useGossip();
  
  const triggerEmergency = () => {
    // 1. Update local state
    // emergencyStore.activate();
    
    // 2. Broadcast with CRITICAL priority
    broadcast(
      'emergency',
      { active: true, timestamp: Date.now() },
      'CRITICAL'
    );
    
    // 3. Visual: RED packet floods mesh
    // 4. All vertices light up RED
    // 5. All phones vibrate + sound alarm
    // 6. Immediate response (< 500ms)
  };
  
  return { triggerEmergency };
}

/**
 * Example: Status Module
 * 
 * Broadcast status updates with appropriate priority.
 */
export function useStatusModule() {
  const { broadcast } = useGossip();
  
  const updateStatus = (status: string, priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'MEDIUM') => {
    broadcast('status', { status, timestamp: Date.now() }, priority);
  };
  
  return { updateStatus };
}

