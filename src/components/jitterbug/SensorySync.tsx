'use client';

import { useState, useEffect } from 'react';
import { Heart, Volume2, Sun, TrendingUp } from 'lucide-react';
import { 
  collectPhysiologicalState, 
  calculateConvergenceScore,
  exchangePhysiologicalStates,
  type PhysiologicalState,
  type ConvergenceScore 
} from '@/lib/jitterbug/sensorySync';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { useGameStore } from '@/lib/store/gameStore';

/**
 * SENSORY SYNC
 * 
 * Displays physiological state convergence during Jitterbug physical meeting.
 * Measures collective calm and awards resonance based on convergence score.
 */
export function SensorySync() {
  const { walletAddress } = useOnboardingStore.getState();
  const { addResonance } = useGameStore.getState();
  const [localState, setLocalState] = useState<PhysiologicalState | null>(null);
  const [peerStates, setPeerStates] = useState<PhysiologicalState[]>([]);
  const [convergenceScore, setConvergenceScore] = useState<ConvergenceScore | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (!walletAddress) return;

    // Collect local physiological state
    const state = collectPhysiologicalState(walletAddress);
    setLocalState(state);

    // Simulate receiving peer states (in production, via Gossip during Jitterbug)
    const simulatePeerStates = () => {
      const peers = useOnboardingStore.getState().peers;
      const simulatedStates = peers.slice(0, 3).map(peer => 
        collectPhysiologicalState(peer.address)
      );
      setPeerStates(simulatedStates);
    };

    simulatePeerStates();
    const interval = setInterval(simulatePeerStates, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, [walletAddress]);

  useEffect(() => {
    if (!localState || peerStates.length < 3) return;

    // Exchange states and calculate convergence
    const allStates = exchangePhysiologicalStates(localState, peerStates);
    if (allStates.length === 4) {
      const score = calculateConvergenceScore(allStates);
      setConvergenceScore(score);
    }
  }, [localState, peerStates]);

  const handleSync = () => {
    setIsSyncing(true);
    
    // In production, this would broadcast local state and wait for all 4
    setTimeout(() => {
      if (localState && peerStates.length >= 3) {
        const allStates = exchangePhysiologicalStates(localState, peerStates);
        if (allStates.length === 4) {
          const score = calculateConvergenceScore(allStates);
          setConvergenceScore(score);
          
          // Award resonance
          if (score.rewardEarned > 0) {
            addResonance(score.rewardEarned);
          }
        }
      }
      setIsSyncing(false);
    }, 2000);
  };

  const getStressColor = (stress: string) => {
    switch (stress) {
      case 'LOW': return 'text-green-400';
      case 'MEDIUM': return 'text-yellow-400';
      case 'HIGH': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400 border-green-500';
    if (score >= 60) return 'text-cyan-400 border-cyan-500';
    if (score >= 40) return 'text-yellow-400 border-yellow-500';
    return 'text-red-400 border-red-500';
  };

  return (
    <div className="p-6 bg-black border border-cyan-500/30 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={24} className="text-cyan-400" />
        <h2 className="text-xl font-bold text-cyan-400">SENSORY SYNC</h2>
      </div>

      <p className="text-sm text-gray-400 mb-4">
        Physiological state exchange during Jitterbug. Achieve collective calm for maximum resonance reward.
      </p>

      {/* Local State */}
      {localState && (
        <div className="p-4 bg-gray-900 rounded border border-cyan-500/30 mb-4">
          <div className="text-sm font-bold text-cyan-400 mb-2">Your State</div>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <div className="flex items-center gap-1 text-gray-400 mb-1">
                <Heart size={14} />
                <span>HRV</span>
              </div>
              <div className="text-cyan-400 font-mono">{localState.hrv} ms</div>
              <div className={`text-xs ${getStressColor(localState.stressLevel)}`}>
                {localState.stressLevel} stress
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-gray-400 mb-1">
                <Volume2 size={14} />
                <span>Noise</span>
              </div>
              <div className="text-cyan-400 font-mono">{localState.ambientNoise} dB</div>
            </div>
            <div>
              <div className="flex items-center gap-1 text-gray-400 mb-1">
                <Sun size={14} />
                <span>Light</span>
              </div>
              <div className="text-cyan-400 font-mono">{localState.lightLevel} lux</div>
            </div>
          </div>
        </div>
      )}

      {/* Convergence Score */}
      {convergenceScore && (
        <div className={`p-4 rounded-lg border-2 ${getScoreColor(convergenceScore.score)} mb-4`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold">Convergence Score</span>
            <span className={`text-3xl font-bold ${getScoreColor(convergenceScore.score)}`}>
              {convergenceScore.score}%
            </span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2 mb-3">
            <div
              className={`h-2 rounded-full transition-all ${
                convergenceScore.score >= 80 ? 'bg-green-500' :
                convergenceScore.score >= 60 ? 'bg-cyan-500' :
                convergenceScore.score >= 40 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${convergenceScore.score}%` }}
            />
          </div>
          <div className="text-xs text-gray-400 mb-2">{convergenceScore.interpretation}</div>
          <div className="text-sm font-bold text-cyan-400">
            Reward: +{convergenceScore.rewardEarned} Hz Resonance
          </div>
        </div>
      )}

      {/* Breakdown */}
      {convergenceScore && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="p-3 bg-gray-900 rounded border border-cyan-500/20">
            <div className="text-xs text-gray-400">HRV Alignment</div>
            <div className="text-lg font-bold text-cyan-400">{convergenceScore.breakdown.hrvAlignment}</div>
          </div>
          <div className="p-3 bg-gray-900 rounded border border-cyan-500/20">
            <div className="text-xs text-gray-400">Noise Level</div>
            <div className="text-lg font-bold text-cyan-400">{convergenceScore.breakdown.noiseLevel}</div>
          </div>
          <div className="p-3 bg-gray-900 rounded border border-cyan-500/20">
            <div className="text-xs text-gray-400">Light Level</div>
            <div className="text-lg font-bold text-cyan-400">{convergenceScore.breakdown.lightLevel}</div>
          </div>
          <div className="p-3 bg-gray-900 rounded border border-cyan-500/20">
            <div className="text-xs text-gray-400">Stress Alignment</div>
            <div className="text-lg font-bold text-cyan-400">{convergenceScore.breakdown.stressAlignment}</div>
          </div>
        </div>
      )}

      <button
        onClick={handleSync}
        disabled={isSyncing || !localState}
        className="
          w-full px-4 py-3
          bg-cyan-600/20 hover:bg-cyan-600/30
          border border-cyan-500/50
          rounded
          text-cyan-400 font-medium
          disabled:opacity-50
        "
      >
        {isSyncing ? 'Syncing...' : 'Calculate Convergence'}
      </button>
    </div>
  );
}

