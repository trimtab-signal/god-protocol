'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGossip } from '@/lib/hooks/useGossip';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { MonolithIcon } from '@/components/core/GeometricIcons';

/**
 * THE MONOLITH - PURE DECISION ENGINE
 * 
 * The ultimate governance module that enforces:
 * - One Decision Maker (Math)
 * - The Tetrahedron (Geometry)
 * - G.O.D. (Geometric Objective Determinism)
 * 
 * 3/4 Quorum = Immediate Decision
 * 2/2 Deadlock = Invoke The Fifth Element (LLM Arbiter)
 */

type VoteState = 'FOR' | 'AGAINST' | null;
type DecisionState = 'VOTING' | 'DEADLOCK' | 'RESOLVED' | 'FINAL';

interface Vote {
  vertexId: number;
  vote: VoteState;
  timestamp: number;
}

interface Proposal {
  id: string;
  title: string;
  description: string;
  createdAt: number;
}

// Vertex names based on K₄ tetrahedron
const VERTEX_NAMES = ['ALPHA', 'BETA', 'GAMMA', 'DELTA'];
const VERTEX_COLORS = {
  FOR: '#22c55e',      // Green
  AGAINST: '#ef4444',  // Red
  null: '#374151',     // Gray
};

export default function MonolithPage() {
  const { broadcast } = useGossip();
  
  // Proposal state
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [proposalInput, setProposalInput] = useState('');
  const [descriptionInput, setDescriptionInput] = useState('');
  
  // Vote state
  const [votes, setVotes] = useState<Record<number, VoteState>>({
    0: null, 1: null, 2: null, 3: null
  });
  const [currentVertex, setCurrentVertex] = useState<number>(0);
  const [decisionState, setDecisionState] = useState<DecisionState>('VOTING');
  const [finalDecision, setFinalDecision] = useState<'FOR' | 'AGAINST' | null>(null);
  
  // LLM Arbiter state
  const [llmPrompt, setLlmPrompt] = useState('');
  const [llmResponse, setLlmResponse] = useState('');
  const [showLlmInput, setShowLlmInput] = useState(false);
  
  // Animation state
  const [pulseActive, setPulseActive] = useState(true);
  
  // Calculate vote counts
  const forCount = Object.values(votes).filter(v => v === 'FOR').length;
  const againstCount = Object.values(votes).filter(v => v === 'AGAINST').length;
  const totalVotes = forCount + againstCount;
  const consensusPercent = Math.max(forCount, againstCount) / 4 * 100;
  
  // Generate LLM prompt for deadlock resolution
  const generateLlmPrompt = useCallback(() => {
    if (!proposal) return;
    
    const prompt = `## THE FIFTH ELEMENT - DEADLOCK ARBITER

You are the impartial arbiter for the G.O.D. Protocol (Geometric Operations Decentralized).

### CONTEXT:
A 2-2 deadlock has occurred in the Tetrahedron governance structure.
Your role is to break the tie with pure objectivity.

### PROPOSAL:
"${proposal.title}"

${proposal.description}

### CURRENT VOTES:
- ALPHA (Vertex 0): ${votes[0] || 'Abstained'}
- BETA (Vertex 1): ${votes[1] || 'Abstained'}
- GAMMA (Vertex 2): ${votes[2] || 'Abstained'}
- DELTA (Vertex 3): ${votes[3] || 'Abstained'}

### YOUR TASK:
Analyze this proposal objectively. Consider:
1. Does this serve the collective good of all 4 vertices?
2. Does this maintain geometric balance?
3. Does this preserve the integrity of the tetrahedron?

### YOUR RESPONSE:
Respond with EXACTLY one word: "FOR" or "AGAINST"
Then provide a brief (2-3 sentence) objective justification.

THE MATH DEMANDS YOUR ANSWER.`;

    setLlmPrompt(prompt);
    setShowLlmInput(true);
  }, [proposal, votes]);
  
  // Check quorum and deadlock
  const checkDecision = useCallback(() => {
    if (forCount >= 3) {
      setDecisionState('FINAL');
      setFinalDecision('FOR');
      setPulseActive(false);
      broadcast('monolith-decision', { decision: 'FOR', quorum: true }, 'CRITICAL');
      return true;
    }
    if (againstCount >= 3) {
      setDecisionState('FINAL');
      setFinalDecision('AGAINST');
      setPulseActive(false);
      broadcast('monolith-decision', { decision: 'AGAINST', quorum: true }, 'CRITICAL');
      return true;
    }
    if (forCount === 2 && againstCount === 2) {
      setDecisionState('DEADLOCK');
      generateLlmPrompt();
      return false;
    }
    return false;
  }, [forCount, againstCount, broadcast, generateLlmPrompt]);
  
  // Handle vote submission
  const submitVote = (vertexId: number, vote: VoteState) => {
    if (decisionState === 'FINAL') return;
    
    setVotes(prev => ({ ...prev, [vertexId]: vote }));
    broadcast('monolith-vote', { vertexId, vote }, 'HIGH');
  };
  
  // Handle LLM response
  const processLlmResponse = () => {
    const response = llmResponse.trim().toUpperCase();
    
    if (response.includes('FOR')) {
      setFinalDecision('FOR');
      setDecisionState('FINAL');
      setPulseActive(false);
      broadcast('monolith-decision', { decision: 'FOR', arbiter: true }, 'CRITICAL');
    } else if (response.includes('AGAINST')) {
      setFinalDecision('AGAINST');
      setDecisionState('FINAL');
      setPulseActive(false);
      broadcast('monolith-decision', { decision: 'AGAINST', arbiter: true }, 'CRITICAL');
    }
  };
  
  // Start new proposal
  const startProposal = () => {
    if (!proposalInput.trim()) return;
    
    setProposal({
      id: crypto.randomUUID(),
      title: proposalInput.trim(),
      description: descriptionInput.trim(),
      createdAt: Date.now(),
    });
    setVotes({ 0: null, 1: null, 2: null, 3: null });
    setDecisionState('VOTING');
    setFinalDecision(null);
    setPulseActive(true);
    setShowLlmInput(false);
    setLlmResponse('');
    
    broadcast('monolith-proposal', { title: proposalInput.trim() }, 'HIGH');
  };
  
  // Reset everything
  const reset = () => {
    setProposal(null);
    setProposalInput('');
    setDescriptionInput('');
    setVotes({ 0: null, 1: null, 2: null, 3: null });
    setDecisionState('VOTING');
    setFinalDecision(null);
    setPulseActive(true);
    setShowLlmInput(false);
    setLlmResponse('');
  };
  
  // Check decision whenever votes change
  useEffect(() => {
    if (totalVotes === 4) {
      checkDecision();
    }
  }, [votes, totalVotes, checkDecision]);

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden">
      {/* Background Grid */}
      <div className="fixed inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(6, 182, 212, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6, 182, 212, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }} />
      </div>
      
      {/* Header */}
      <header className="relative z-10 px-4 py-3 flex items-center justify-between border-b border-gray-800 shrink-0">
        <TrimtabButton target="/" size="sm" />
        <div className="flex items-center gap-2">
          <MonolithIcon className="w-6 h-6 text-cyan-400" />
          <h1 className="text-lg sm:text-xl font-bold tracking-[0.15em] text-cyan-400">
            MONOLITH
          </h1>
        </div>
        <div className="text-[10px] text-gray-500 font-mono">
          GOV L3
        </div>
      </header>
      
      <main className="relative z-10 flex-1 flex flex-col max-w-4xl mx-auto w-full px-4 py-2 min-h-0">
        
        {/* No Active Proposal */}
        {!proposal && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full space-y-4"
          >
            <div className="text-center space-y-2">
              <MonolithIcon className="w-12 h-12 sm:w-16 sm:h-16 text-cyan-400 mx-auto" />
              <h2 className="text-lg sm:text-2xl font-bold text-gray-300">
                INITIATE DECISION
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Submit a proposal. The Math will decide.
              </p>
            </div>
            
            <div className="w-full max-w-md space-y-2">
              <input
                type="text"
                value={proposalInput}
                onChange={(e) => setProposalInput(e.target.value)}
                placeholder="Enter proposal title..."
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none text-sm"
              />
              <textarea
                value={descriptionInput}
                onChange={(e) => setDescriptionInput(e.target.value)}
                placeholder="Description (optional)..."
                rows={2}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none resize-none text-sm"
              />
              <motion.button
                onClick={startProposal}
                disabled={!proposalInput.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-bold text-sm transition-colors"
              >
                SUBMIT TO THE TETRAHEDRON
              </motion.button>
            </div>
          </motion.div>
        )}
        
        {/* Active Proposal */}
        {proposal && (
          <div className="flex-1 flex flex-col min-h-0 space-y-4 sm:space-y-6">
            
            {/* Proposal Display */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center space-y-2"
            >
              <div className="text-xs text-gray-500 font-mono tracking-widest">
                PROPOSAL
              </div>
              <h2 className="text-3xl font-bold text-white">
                "{proposal.title}"
              </h2>
              {proposal.description && (
                <p className="text-gray-400 max-w-2xl mx-auto">
                  {proposal.description}
                </p>
              )}
            </motion.div>
            
            {/* Tetrahedron Vote Display */}
            <div className="relative h-64 sm:h-80 flex items-center justify-center shrink-0">
              {/* Center - Consensus Display */}
              <motion.div
                animate={pulseActive ? { scale: [1, 1.05, 1] } : {}}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute z-20 w-32 h-32 rounded-full flex flex-col items-center justify-center"
                style={{
                  background: decisionState === 'FINAL' 
                    ? (finalDecision === 'FOR' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)')
                    : 'rgba(6, 182, 212, 0.2)',
                  border: `2px solid ${decisionState === 'FINAL' 
                    ? (finalDecision === 'FOR' ? '#22c55e' : '#ef4444')
                    : '#06b6d4'}`,
                }}
              >
                <div className="text-4xl font-bold">
                  {consensusPercent.toFixed(0)}%
                </div>
                <div className="text-xs text-gray-400">CONSENSUS</div>
              </motion.div>
              
              {/* Vertices */}
              {[0, 1, 2, 3].map((vertexId) => {
                const angle = (vertexId * 90 + 45) * (Math.PI / 180);
                const radius = 120;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                const vote = votes[vertexId];
                
                return (
                  <motion.div
                    key={vertexId}
                    initial={{ scale: 0 }}
                    animate={{ 
                      scale: 1,
                      boxShadow: pulseActive && !vote 
                        ? ['0 0 20px rgba(6, 182, 212, 0.5)', '0 0 40px rgba(6, 182, 212, 0.8)', '0 0 20px rgba(6, 182, 212, 0.5)']
                        : 'none'
                    }}
                    transition={{ 
                      scale: { delay: vertexId * 0.1 },
                      boxShadow: { repeat: Infinity, duration: 1.5 }
                    }}
                    className="absolute flex flex-col items-center"
                    style={{
                      transform: `translate(${x}px, ${y}px)`,
                    }}
                  >
                    {/* Vertex Circle */}
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold border-2 transition-all duration-300"
                      style={{
                        backgroundColor: vote ? `${VERTEX_COLORS[vote]}20` : 'rgba(55, 65, 81, 0.5)',
                        borderColor: VERTEX_COLORS[vote],
                      }}
                    >
                      {vote === 'FOR' ? '✓' : vote === 'AGAINST' ? '✗' : '?'}
                    </div>
                    
                    {/* Vertex Label */}
                    <div className="mt-2 text-xs font-mono text-gray-400">
                      {VERTEX_NAMES[vertexId]}
                    </div>
                    
                    {/* Vote Indicator */}
                    <div className="text-xs font-bold mt-1" style={{ color: VERTEX_COLORS[vote] }}>
                      {vote || 'PENDING'}
                    </div>
                  </motion.div>
                );
              })}
              
              {/* Edge Lines (connecting vertices) */}
              <svg className="absolute w-full h-full pointer-events-none" style={{ transform: 'translate(-50%, -50%)', left: '50%', top: '50%' }}>
                {[[0,1], [1,2], [2,3], [3,0], [0,2], [1,3]].map(([a, b], i) => {
                  const angleA = (a * 90 + 45) * (Math.PI / 180);
                  const angleB = (b * 90 + 45) * (Math.PI / 180);
                  const radius = 120;
                  const x1 = 160 + Math.cos(angleA) * radius;
                  const y1 = 160 + Math.sin(angleA) * radius;
                  const x2 = 160 + Math.cos(angleB) * radius;
                  const y2 = 160 + Math.sin(angleB) * radius;
                  
                  return (
                    <line
                      key={i}
                      x1={x1} y1={y1} x2={x2} y2={y2}
                      stroke="rgba(6, 182, 212, 0.3)"
                      strokeWidth="1"
                    />
                  );
                })}
              </svg>
            </div>
            
            {/* Voting Controls */}
            {decisionState === 'VOTING' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="text-center text-gray-400">
                  Select vertex and cast vote
                </div>
                
                {/* Vertex Selector */}
                <div className="flex justify-center gap-4">
                  {[0, 1, 2, 3].map((id) => (
                    <button
                      key={id}
                      onClick={() => setCurrentVertex(id)}
                      className={`px-4 py-2 rounded-lg font-mono text-sm transition-all ${
                        currentVertex === id
                          ? 'bg-cyan-600 text-white'
                          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                      }`}
                    >
                      {VERTEX_NAMES[id]}
                    </button>
                  ))}
                </div>
                
                {/* Vote Buttons */}
                <div className="flex justify-center gap-6">
                  <motion.button
                    onClick={() => submitVote(currentVertex, 'FOR')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    animate={pulseActive ? { 
                      boxShadow: ['0 0 20px rgba(34, 197, 94, 0.3)', '0 0 40px rgba(34, 197, 94, 0.6)', '0 0 20px rgba(34, 197, 94, 0.3)']
                    } : {}}
                    transition={{ boxShadow: { repeat: Infinity, duration: 1.5 } }}
                    className="px-12 py-6 bg-green-600 hover:bg-green-500 rounded-xl text-2xl font-bold transition-colors"
                  >
                    ✓ FOR
                  </motion.button>
                  
                  <motion.button
                    onClick={() => submitVote(currentVertex, 'AGAINST')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    animate={pulseActive ? { 
                      boxShadow: ['0 0 20px rgba(239, 68, 68, 0.3)', '0 0 40px rgba(239, 68, 68, 0.6)', '0 0 20px rgba(239, 68, 68, 0.3)']
                    } : {}}
                    transition={{ boxShadow: { repeat: Infinity, duration: 1.5 } }}
                    className="px-12 py-6 bg-red-600 hover:bg-red-500 rounded-xl text-2xl font-bold transition-colors"
                  >
                    ✗ AGAINST
                  </motion.button>
                </div>
                
                {/* Vote Count */}
                <div className="flex justify-center gap-8 text-lg">
                  <div className="text-green-400">
                    FOR: <span className="font-bold">{forCount}/4</span>
                  </div>
                  <div className="text-gray-500">|</div>
                  <div className="text-red-400">
                    AGAINST: <span className="font-bold">{againstCount}/4</span>
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* Deadlock State */}
            {decisionState === 'DEADLOCK' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="text-center space-y-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                    className="text-6xl"
                  >
                    ⚡
                  </motion.div>
                  <h3 className="text-2xl font-bold text-yellow-400">
                    DEADLOCK DETECTED
                  </h3>
                  <p className="text-gray-400">
                    2-2 Split. Invoking The Fifth Element...
                  </p>
                </div>
                
                {showLlmInput && (
                  <div className="max-w-2xl mx-auto space-y-4">
                    <div className="p-4 bg-gray-900 border border-yellow-500/30 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-yellow-400 font-mono">LLM ARBITER PROMPT</span>
                        <button
                          onClick={() => navigator.clipboard.writeText(llmPrompt)}
                          className="text-xs px-3 py-1 bg-yellow-600 hover:bg-yellow-500 rounded"
                        >
                          COPY PROMPT
                        </button>
                      </div>
                      <pre className="text-xs text-gray-400 whitespace-pre-wrap max-h-48">
                        {llmPrompt}
                      </pre>
                    </div>
                    
                    <div className="text-center text-sm text-gray-500">
                      Copy the prompt above → Paste into any LLM → Paste response below
                    </div>
                    
                    <textarea
                      value={llmResponse}
                      onChange={(e) => setLlmResponse(e.target.value)}
                      placeholder="Paste LLM response here..."
                      rows={4}
                      className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-yellow-500 focus:outline-none resize-none"
                    />
                    
                    <motion.button
                      onClick={processLlmResponse}
                      disabled={!llmResponse.trim()}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-4 bg-yellow-600 hover:bg-yellow-500 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-bold text-lg transition-colors"
                    >
                      ACCEPT THE ARBITER'S DECISION
                    </motion.button>
                  </div>
                )}
              </motion.div>
            )}
            
            {/* Final Decision */}
            {decisionState === 'FINAL' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-6"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 10 }}
                  className={`inline-block px-12 py-6 rounded-xl text-4xl font-bold ${
                    finalDecision === 'FOR'
                      ? 'bg-green-600/20 border-2 border-green-500 text-green-400'
                      : 'bg-red-600/20 border-2 border-red-500 text-red-400'
                  }`}
                >
                  {finalDecision === 'FOR' ? '✓ APPROVED' : '✗ REJECTED'}
                </motion.div>
                
                <div className="space-y-2">
                  <div className="text-2xl font-mono text-cyan-400 tracking-widest">
                    THE MATH IS FINAL
                  </div>
                  <div className="text-gray-500">
                    {forCount >= 3 || againstCount >= 3 
                      ? '3/4 QUORUM ACHIEVED'
                      : 'ARBITER DECISION APPLIED'}
                  </div>
                </div>
                
                <motion.button
                  onClick={reset}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-bold transition-colors"
                >
                  NEW PROPOSAL
                </motion.button>
              </motion.div>
            )}
            
          </div>
        )}
        
      </main>
      
      {/* Footer - The Thesis */}
      <footer className="relative z-10 py-3 text-center border-t border-gray-800 bg-black/90 shrink-0">
        <div className="text-[10px] sm:text-xs text-gray-600 font-mono tracking-widest">
          ONE DECISION MAKER (MATH) + THE TETRAHEDRON = G.O.D.
        </div>
      </footer>
    </div>
  );
}



