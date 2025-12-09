/**
 * ENTROPY PREDICTOR
 * 
 * Tracks network metrics and predicts collapse before it happens.
 * Automatically schedules maintenance when entropy threshold is reached.
 */

import { useGameStore } from '../store/gameStore';
import { useNetworkStore } from '../store/networkStore';
import { useOnboardingStore } from '../store/onboardingStore';

export interface EntropyMetrics {
  resonanceDecay: number; // Average resonance loss per day
  lastJitterbug: number; // Days since last physical meeting
  connectionLatency: number; // Average latency in ms
  messageDeliveryRate: number; // Percentage of messages delivered
  nodeActivity: Map<string, number>; // Node ID -> days since last activity
}

export interface EntropyScore {
  score: number; // 0-100, higher = more entropy (closer to collapse)
  breakdown: {
    resonance: number;
    physical: number;
    network: number;
    activity: number;
  };
  threshold: number; // Score at which maintenance is triggered
  recommendation: string;
}

const ENTROPY_THRESHOLD = 70; // Trigger maintenance at 70% entropy

/**
 * Calculate entropy score from network metrics
 */
export function calculateEntropyScore(metrics: EntropyMetrics): EntropyScore {
  // Resonance decay component (0-25 points)
  const resonanceScore = Math.min(25, metrics.resonanceDecay * 2.5);
  
  // Physical meeting component (0-25 points)
  // More days since Jitterbug = higher entropy
  const physicalScore = Math.min(25, metrics.lastJitterbug * 2);
  
  // Network health component (0-25 points)
  const latencyScore = Math.min(12.5, metrics.connectionLatency / 10);
  const deliveryScore = Math.min(12.5, (1 - metrics.messageDeliveryRate) * 25);
  const networkScore = latencyScore + deliveryScore;
  
  // Node activity component (0-25 points)
  const avgDaysInactive = Array.from(metrics.nodeActivity.values())
    .reduce((a, b) => a + b, 0) / metrics.nodeActivity.size;
  const activityScore = Math.min(25, avgDaysInactive * 1.5);
  
  const totalScore = resonanceScore + physicalScore + networkScore + activityScore;
  
  let recommendation = '';
  if (totalScore >= ENTROPY_THRESHOLD) {
    recommendation = 'CRITICAL: Schedule Jitterbug immediately';
  } else if (totalScore >= 50) {
    recommendation = 'WARNING: Schedule Jitterbug within 7 days';
  } else if (totalScore >= 30) {
    recommendation = 'MONITOR: Consider scheduling Jitterbug soon';
  } else {
    recommendation = 'HEALTHY: Network stability maintained';
  }
  
  return {
    score: Math.round(totalScore),
    breakdown: {
      resonance: Math.round(resonanceScore),
      physical: Math.round(physicalScore),
      network: Math.round(networkScore),
      activity: Math.round(activityScore),
    },
    threshold: ENTROPY_THRESHOLD,
    recommendation,
  };
}

/**
 * Collect current network metrics
 */
export function collectMetrics(): EntropyMetrics {
  const { currentVoltage, getResonanceLevel } = useGameStore.getState();
  const { connections, messageQueue, messageHistory } = useNetworkStore.getState();
  const { peers } = useOnboardingStore.getState();
  
  // Calculate resonance decay (simplified: assume -10 Hz per day if not maintained)
  const resonanceDecay = currentVoltage < 50 ? 10 : 5;
  
  // Calculate days since last Jitterbug (would come from game store)
  const lastJitterbug = 7; // Placeholder - would be tracked in game store
  
  // Calculate connection latency (average of all connections)
  let totalLatency = 0;
  let activeConnections = 0;
  connections.forEach((conn) => {
    if (conn.state === 'CONNECTED' && conn.latency) {
      totalLatency += conn.latency;
      activeConnections++;
    }
  });
  const connectionLatency = activeConnections > 0 ? totalLatency / activeConnections : 0;
  
  // Calculate message delivery rate
  const totalMessages = messageHistory.size;
  const deliveredMessages = Array.from(messageHistory.values())
    .filter(msg => msg.delivered).length;
  const messageDeliveryRate = totalMessages > 0 ? deliveredMessages / totalMessages : 1.0;
  
  // Calculate node activity (days since last activity)
  const nodeActivity = new Map<string, number>();
  peers.forEach((peer) => {
    // Placeholder: would track actual last activity timestamp
    nodeActivity.set(peer.address, 2);
  });
  
  return {
    resonanceDecay,
    lastJitterbug,
    connectionLatency,
    messageDeliveryRate,
    nodeActivity,
  };
}

/**
 * Check if maintenance should be automatically scheduled
 */
export function shouldScheduleMaintenance(entropyScore: EntropyScore): boolean {
  return entropyScore.score >= entropyScore.threshold;
}

/**
 * Automatically create Jitterbug mission when entropy threshold is reached
 */
export function autoScheduleJitterbug(entropyScore: EntropyScore): void {
  if (!shouldScheduleMaintenance(entropyScore)) {
    return;
  }
  
  // Create Jitterbug mission in shared calendar
  // This would integrate with the Chronos calendar system
  const mission = {
    id: `jitterbug-auto-${Date.now()}`,
    type: 'JITTERBUG',
    title: 'Auto-Scheduled: Physical Mesh Sync',
    description: `Entropy score reached ${entropyScore.score}%. Physical meeting required to restore network stability.`,
    scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    priority: 'HIGH' as const,
    autoGenerated: true,
    entropyScore: entropyScore.score,
  };
  
  // Store in calendar (would use Chronos store)
  const existingMissions = JSON.parse(localStorage.getItem('chronos-missions') || '[]');
  existingMissions.push(mission);
  localStorage.setItem('chronos-missions', JSON.stringify(mission));
  
  console.log('[Entropy] Auto-scheduled Jitterbug mission:', mission);
}

