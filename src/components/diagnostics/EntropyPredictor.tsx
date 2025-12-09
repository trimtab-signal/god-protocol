'use client';

import { useEffect, useState } from 'react';
import { Gauge, AlertTriangle, Calendar } from 'lucide-react';
import { collectMetrics, calculateEntropyScore, autoScheduleJitterbug, type EntropyScore } from '@/lib/diagnostics/entropyPredictor';

/**
 * ENTROPY PREDICTOR
 * 
 * Tracks network metrics and predicts collapse before it happens.
 * Automatically schedules maintenance when entropy threshold is reached.
 */
export function EntropyPredictor() {
  const [entropyScore, setEntropyScore] = useState<EntropyScore | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    const updateEntropy = () => {
      const metrics = collectMetrics();
      const score = calculateEntropyScore(metrics);
      setEntropyScore(score);
      setLastUpdate(new Date());

      // Auto-schedule Jitterbug if threshold reached
      if (score.score >= score.threshold) {
        autoScheduleJitterbug(score);
      }
    };

    // Update immediately
    updateEntropy();

    // Update every 30 seconds
    const interval = setInterval(updateEntropy, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!entropyScore) {
    return (
      <div className="p-6 bg-black border border-cyan-500/30 rounded-lg">
        <div className="text-gray-400">Calculating entropy...</div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-red-400';
    if (score >= 50) return 'text-yellow-400';
    if (score >= 30) return 'text-cyan-400';
    return 'text-green-400';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 70) return 'bg-red-500/20 border-red-500';
    if (score >= 50) return 'bg-yellow-500/20 border-yellow-500';
    if (score >= 30) return 'bg-cyan-500/20 border-cyan-500';
    return 'bg-green-500/20 border-green-500';
  };

  return (
    <div className="p-6 bg-black border border-cyan-500/30 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <Gauge size={24} className="text-cyan-400" />
        <h2 className="text-xl font-bold text-cyan-400">ENTROPY PREDICTOR</h2>
      </div>

      {/* Main Score */}
      <div className={`p-4 rounded-lg border-2 ${getScoreBgColor(entropyScore.score)} mb-4`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Entropy Score</span>
          <span className={`text-3xl font-bold ${getScoreColor(entropyScore.score)}`}>
            {entropyScore.score}%
          </span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-2 mb-2">
          <div
            className={`h-2 rounded-full transition-all ${
              entropyScore.score >= 70 ? 'bg-red-500' :
              entropyScore.score >= 50 ? 'bg-yellow-500' :
              entropyScore.score >= 30 ? 'bg-cyan-500' :
              'bg-green-500'
            }`}
            style={{ width: `${entropyScore.score}%` }}
          />
        </div>
        <div className="text-xs text-gray-400">
          Threshold: {entropyScore.threshold}% • Last update: {lastUpdate.toLocaleTimeString()}
        </div>
      </div>

      {/* Breakdown */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="p-3 bg-gray-900 rounded border border-cyan-500/20">
          <div className="text-xs text-gray-400">Resonance</div>
          <div className="text-lg font-bold text-cyan-400">{entropyScore.breakdown.resonance}</div>
        </div>
        <div className="p-3 bg-gray-900 rounded border border-cyan-500/20">
          <div className="text-xs text-gray-400">Physical</div>
          <div className="text-lg font-bold text-cyan-400">{entropyScore.breakdown.physical}</div>
        </div>
        <div className="p-3 bg-gray-900 rounded border border-cyan-500/20">
          <div className="text-xs text-gray-400">Network</div>
          <div className="text-lg font-bold text-cyan-400">{entropyScore.breakdown.network}</div>
        </div>
        <div className="p-3 bg-gray-900 rounded border border-cyan-500/20">
          <div className="text-xs text-gray-400">Activity</div>
          <div className="text-lg font-bold text-cyan-400">{entropyScore.breakdown.activity}</div>
        </div>
      </div>

      {/* Recommendation */}
      <div className={`
        p-3 rounded border
        ${entropyScore.score >= 70 
          ? 'bg-red-500/10 border-red-500/50' 
          : entropyScore.score >= 50
          ? 'bg-yellow-500/10 border-yellow-500/50'
          : 'bg-green-500/10 border-green-500/50'
        }
      `}>
        <div className="flex items-center gap-2 mb-1">
          {entropyScore.score >= 70 && <AlertTriangle size={16} className="text-red-400" />}
          {entropyScore.score >= 50 && entropyScore.score < 70 && <Calendar size={16} className="text-yellow-400" />}
          <span className={`text-sm font-bold ${
            entropyScore.score >= 70 ? 'text-red-400' :
            entropyScore.score >= 50 ? 'text-yellow-400' :
            'text-green-400'
          }`}>
            {entropyScore.recommendation}
          </span>
        </div>
        {entropyScore.score >= 70 && (
          <div className="text-xs text-red-400 mt-1">
            Jitterbug mission auto-scheduled in Chronos calendar
          </div>
        )}
      </div>
    </div>
  );
}

