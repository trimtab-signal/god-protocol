/**
 * SENSORY SYNC
 * 
 * Physiological state exchange during Jitterbug physical meetings.
 * Measures convergence score for collective calm.
 */

export interface PhysiologicalState {
  nodeId: string;
  timestamp: number;
  hrv: number; // Heart Rate Variability (ms)
  ambientNoise: number; // Decibels
  lightLevel: number; // Lux
  stressLevel: 'LOW' | 'MEDIUM' | 'HIGH'; // Calculated from HRV
}

export interface ConvergenceScore {
  score: number; // 0-100, higher = more aligned/calm
  breakdown: {
    hrvAlignment: number; // How similar HRV values are
    noiseLevel: number; // Lower noise = higher score
    lightLevel: number; // Optimal light = higher score
    stressAlignment: number; // How similar stress levels are
  };
  interpretation: string;
  rewardEarned: number; // Resonance (Hz) earned
}

/**
 * Calculate stress level from HRV
 * 
 * Higher HRV = lower stress (more calm)
 */
export function calculateStressLevel(hrv: number): 'LOW' | 'MEDIUM' | 'HIGH' {
  if (hrv >= 50) return 'LOW'; // Calm, relaxed
  if (hrv >= 30) return 'MEDIUM'; // Moderate stress
  return 'HIGH'; // High stress
}

/**
 * Calculate convergence score from four nodes' physiological states
 */
export function calculateConvergenceScore(
  states: PhysiologicalState[]
): ConvergenceScore {
  if (states.length !== 4) {
    return {
      score: 0,
      breakdown: {
        hrvAlignment: 0,
        noiseLevel: 0,
        lightLevel: 0,
        stressAlignment: 0,
      },
      interpretation: 'All 4 nodes required for convergence calculation',
      rewardEarned: 0,
    };
  }

  // HRV Alignment (0-25 points)
  // Calculate standard deviation - lower = more aligned
  const hrvValues = states.map(s => s.hrv);
  const hrvMean = hrvValues.reduce((a, b) => a + b, 0) / hrvValues.length;
  const hrvVariance = hrvValues.reduce((sum, val) => sum + Math.pow(val - hrvMean, 2), 0) / hrvValues.length;
  const hrvStdDev = Math.sqrt(hrvVariance);
  const hrvAlignment = Math.max(0, 25 - (hrvStdDev / 2)); // Lower std dev = higher score

  // Noise Level (0-25 points)
  // Lower average noise = higher score
  const avgNoise = states.reduce((sum, s) => sum + s.ambientNoise, 0) / states.length;
  const noiseLevel = Math.max(0, 25 - (avgNoise / 4)); // 0 dB = 25 points, 100 dB = 0 points

  // Light Level (0-25 points)
  // Optimal range (100-1000 lux) = higher score
  const avgLight = states.reduce((sum, s) => sum + s.lightLevel, 0) / states.length;
  let lightLevel = 0;
  if (avgLight >= 100 && avgLight <= 1000) {
    lightLevel = 25; // Optimal range
  } else if (avgLight >= 50 && avgLight < 100) {
    lightLevel = 20; // Slightly dim
  } else if (avgLight > 1000 && avgLight <= 5000) {
    lightLevel = 15; // Slightly bright
  } else {
    lightLevel = 5; // Too dim or too bright
  }

  // Stress Alignment (0-25 points)
  // All nodes with LOW stress = highest score
  const stressLevels = states.map(s => s.stressLevel);
  const lowStressCount = stressLevels.filter(s => s === 'LOW').length;
  const stressAlignment = (lowStressCount / 4) * 25; // All LOW = 25 points

  const totalScore = hrvAlignment + noiseLevel + lightLevel + stressAlignment;

  // Calculate reward based on score
  let rewardEarned = 0;
  let interpretation = '';
  
  if (totalScore >= 80) {
    rewardEarned = 100; // Full reward for high convergence
    interpretation = 'Excellent convergence! All nodes achieved collective calm. Full resonance reward earned.';
  } else if (totalScore >= 60) {
    rewardEarned = 75;
    interpretation = 'Good convergence. Most nodes are calm. Partial reward earned.';
  } else if (totalScore >= 40) {
    rewardEarned = 50;
    interpretation = 'Moderate convergence. Some nodes show stress. Reduced reward.';
  } else {
    rewardEarned = 25;
    interpretation = 'Low convergence. High stress detected. Minimal reward. Consider rescheduling.';
  }

  return {
    score: Math.round(totalScore),
    breakdown: {
      hrvAlignment: Math.round(hrvAlignment),
      noiseLevel: Math.round(noiseLevel),
      lightLevel: Math.round(lightLevel),
      stressAlignment: Math.round(stressAlignment),
    },
    interpretation,
    rewardEarned,
  };
}

/**
 * Collect physiological state from device sensors
 * 
 * In production, this would interface with:
 * - Smart watch (HRV via heart rate sensor)
 * - Device microphone (ambient noise)
 * - Device light sensor (light level)
 */
export function collectPhysiologicalState(nodeId: string): PhysiologicalState {
  // Simulated sensor data (in production, read from actual sensors)
  const hrv = 45 + Math.random() * 20; // 45-65 ms (simulated)
  const ambientNoise = 30 + Math.random() * 40; // 30-70 dB (simulated)
  const lightLevel = 200 + Math.random() * 800; // 200-1000 lux (simulated)

  return {
    nodeId,
    timestamp: Date.now(),
    hrv: Math.round(hrv),
    ambientNoise: Math.round(ambientNoise),
    lightLevel: Math.round(lightLevel),
    stressLevel: calculateStressLevel(hrv),
  };
}

/**
 * Exchange physiological states during Jitterbug
 */
export function exchangePhysiologicalStates(
  localState: PhysiologicalState,
  receivedStates: PhysiologicalState[]
): PhysiologicalState[] {
  // Combine local state with received states
  const allStates = [localState, ...receivedStates];
  
  // Ensure we have exactly 4 states (one per node)
  // In production, would wait for all 4 nodes to send their states
  return allStates.slice(0, 4);
}

