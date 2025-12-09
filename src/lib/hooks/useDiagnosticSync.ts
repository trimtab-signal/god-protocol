'use client';

import { useEffect } from 'react';
import { useNetworkStore } from '@/lib/store/networkStore';
import { useDiagnosticStore } from '@/lib/store/diagnosticStore';
import { useOnboardingStore } from '@/lib/store/onboardingStore';

/**
 * DIAGNOSTIC SYNC HOOK
 * 
 * Syncs network, gossip, and system data to the diagnostic store.
 * Runs continuously to keep The Geek Log up-to-date.
 */
export function useDiagnosticSync() {
  const { connections, isOnline, messageQueue } = useNetworkStore();
  const { peers } = useOnboardingStore();
  const { updateNetwork, updateGeometry } = useDiagnosticStore();

  useEffect(() => {
    // Calculate network metrics
    const peerCount = connections.size;
    const connectedPeers = Array.from(connections.values()).filter(
      conn => conn.state === 'CONNECTED'
    );
    
    // Calculate average latency
    const latencies = connectedPeers.map(conn => conn.latency).filter(l => l > 0);
    const avgLatency = latencies.length > 0
      ? latencies.reduce((a, b) => a + b, 0) / latencies.length
      : 0;

    // Calculate packets per second (rough estimate from message queue)
    const packetsPerSecond = messageQueue.length * 0.1; // Rough estimate

    // Determine mesh status
    let meshStatus: 'Online' | 'Degraded' | 'Offline' = 'Offline';
    if (isOnline && peerCount >= 3) {
      meshStatus = 'Online';
    } else if (isOnline && peerCount > 0) {
      meshStatus = 'Degraded';
    }

    // Update network diagnostics
    updateNetwork({
      meshStatus,
      peerCount,
      avgLatencyMs: avgLatency,
      packetsPerSecond,
      lastJitterbug: connectedPeers.length > 0 ? 'Active' : 'N/A',
    });

    // Update geometry state (node health based on connections)
    const nodeHealth = {
      vertex0: connectedPeers.some(c => c.peerIndex === 0) ? 'Healthy' as const : 'Offline' as const,
      vertex1: connectedPeers.some(c => c.peerIndex === 1) ? 'Healthy' as const : 'Offline' as const,
      vertex2: connectedPeers.some(c => c.peerIndex === 2) ? 'Healthy' as const : 'Offline' as const,
      vertex3: connectedPeers.some(c => c.peerIndex === 3) ? 'Healthy' as const : 'Offline' as const,
    };

    const quorumStatus = peerCount >= 3 ? 'Active' as const : peerCount > 0 ? 'Insufficient' as const : 'N/A' as const;

    updateGeometry({
      nodeHealth,
      quorumStatus,
      lastJitterbugTimestamp: connectedPeers.length > 0 ? Date.now() : 0,
    });
  }, [connections, isOnline, messageQueue.length, peers, updateNetwork, updateGeometry]);
}





