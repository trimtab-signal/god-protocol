'use client';

import { useState } from 'react';
import { Brain, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { analyzeDeadlock, type GovernanceProposal, type DiagnosticAnalysis } from '@/lib/diagnostics/diagnosticAgent';
import { useTetrahedronStore } from '@/lib/store/tetrahedronStore';
import { useGameStore } from '@/lib/store/gameStore';

/**
 * DIAGNOSTIC AGENT
 * 
 * The Fifth Element - AI-driven analysis for governance deadlocks.
 * Provides objective analysis without voting power.
 */
export function DiagnosticAgent() {
  const { vertices } = useTetrahedronStore.getState();
  const { currentVoltage } = useGameStore.getState();
  const [analysis, setAnalysis] = useState<DiagnosticAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Simulate a deadlock scenario
  const handleAnalyzeDeadlock = async () => {
    setIsAnalyzing(true);
    
    // Create a sample proposal with 2-2 deadlock
    const sampleProposal: GovernanceProposal = {
      id: 'proposal-123',
      title: 'Increase Resonance Threshold',
      description: 'Proposal to raise minimum resonance from 50Hz to 75Hz',
      votes: {
        for: vertices.slice(0, 2).map(v => v.id),
        against: vertices.slice(2, 4).map(v => v.id),
      },
      resonanceState: new Map(
        vertices.map(v => [v.id, currentVoltage])
      ),
      meshingStrength: 75,
    };
    
    const result = await analyzeDeadlock(sampleProposal);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="p-6 bg-black border border-purple-500/30 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <Brain size={24} className="text-purple-400" />
        <h2 className="text-xl font-bold text-purple-400">DIAGNOSTIC AGENT</h2>
      </div>
      
      <p className="text-sm text-gray-400 mb-4">
        The Fifth Element - Objective analysis for governance deadlocks.
        Provides rational intelligence to stabilize social consensus.
      </p>

      <button
        onClick={handleAnalyzeDeadlock}
        disabled={isAnalyzing}
        className="
          px-4 py-2
          bg-purple-600/20 hover:bg-purple-600/30
          border border-purple-500/50
          rounded
          text-purple-400 font-medium
          disabled:opacity-50
          transition-all
        "
      >
        {isAnalyzing ? 'Analyzing...' : 'Simulate Deadlock Analysis'}
      </button>

      {analysis && (
        <div className="mt-6 space-y-4">
          <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded">
            <div className="font-bold text-purple-400 mb-2">Analysis Result</div>
            <div className="text-sm text-gray-300">{analysis.reasoning}</div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* FOR Path */}
            <div className="p-4 bg-gray-900 border border-cyan-500/30 rounded">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="font-bold text-cyan-400">FOR Path</span>
              </div>
              <div className="text-sm space-y-1">
                <div className="text-gray-400">
                  Stability: <span className="text-cyan-400">{analysis.forPath.stability.toFixed(1)}%</span>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  <div className="font-bold">Benefits:</div>
                  {analysis.forPath.benefits.map((b, i) => (
                    <div key={i}>• {b}</div>
                  ))}
                </div>
                {analysis.forPath.risks.length > 0 && (
                  <div className="text-xs text-yellow-400 mt-2">
                    <div className="font-bold">Risks:</div>
                    {analysis.forPath.risks.map((r, i) => (
                      <div key={i}>• {r}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* AGAINST Path */}
            <div className="p-4 bg-gray-900 border border-red-500/30 rounded">
              <div className="flex items-center gap-2 mb-2">
                <XCircle size={16} className="text-red-400" />
                <span className="font-bold text-red-400">AGAINST Path</span>
              </div>
              <div className="text-sm space-y-1">
                <div className="text-gray-400">
                  Stability: <span className="text-red-400">{analysis.againstPath.stability.toFixed(1)}%</span>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  <div className="font-bold">Benefits:</div>
                  {analysis.againstPath.benefits.map((b, i) => (
                    <div key={i}>• {b}</div>
                  ))}
                </div>
                {analysis.againstPath.risks.length > 0 && (
                  <div className="text-xs text-yellow-400 mt-2">
                    <div className="font-bold">Risks:</div>
                    {analysis.againstPath.risks.map((r, i) => (
                      <div key={i}>• {r}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recommendation */}
          <div className={`
            p-4 rounded border-2
            ${analysis.recommendation === 'FOR' 
              ? 'bg-green-500/10 border-green-500' 
              : analysis.recommendation === 'AGAINST'
              ? 'bg-red-500/10 border-red-500'
              : 'bg-yellow-500/10 border-yellow-500'
            }
          `}>
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={20} className={
                analysis.recommendation === 'FOR' 
                  ? 'text-green-400' 
                  : analysis.recommendation === 'AGAINST'
                  ? 'text-red-400'
                  : 'text-yellow-400'
              } />
              <span className="font-bold text-white">Recommendation: {analysis.recommendation}</span>
            </div>
            <div className="text-sm text-gray-300">{analysis.reasoning}</div>
          </div>
        </div>
      )}
    </div>
  );
}

