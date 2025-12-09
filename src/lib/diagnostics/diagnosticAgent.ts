/**
 * DIAGNOSTIC AGENT
 * 
 * The Fifth Element - AI-driven system analysis for governance deadlocks.
 * Provides objective analysis without voting power.
 */

export interface GovernanceProposal {
  id: string;
  title: string;
  description: string;
  votes: {
    for: string[]; // Node IDs
    against: string[];
  };
  resonanceState: Map<string, number>; // Node ID -> Resonance score
  meshingStrength: number; // Overall network health
}

export interface DiagnosticAnalysis {
  proposalId: string;
  deadlockDetected: boolean;
  forPath: {
    stability: number; // Percentage
    risks: string[];
    benefits: string[];
    resonanceImpact: Map<string, number>; // Node ID -> change
  };
  againstPath: {
    stability: number;
    risks: string[];
    benefits: string[];
    meshingStrengthChange: number; // Percentage change
  };
  recommendation: 'FOR' | 'AGAINST' | 'NEUTRAL';
  reasoning: string;
}

/**
 * Analyze a governance deadlock (2-2 vote)
 * 
 * This simulates an LLM analysis. In production, this would call
 * an actual LLM API (like Gemini) with the encrypted logs.
 */
export async function analyzeDeadlock(
  proposal: GovernanceProposal
): Promise<DiagnosticAnalysis> {
  // Simulate LLM analysis (in production, call actual API)
  const forVotes = proposal.votes.for.length;
  const againstVotes = proposal.votes.against.length;
  const totalVotes = forVotes + againstVotes;
  
  // Calculate stability metrics
  const forStability = calculateStability(proposal, 'FOR');
  const againstStability = calculateStability(proposal, 'AGAINST');
  
  // Calculate resonance impacts
  const forResonanceImpact = calculateResonanceImpact(proposal, 'FOR');
  const againstResonanceImpact = calculateResonanceImpact(proposal, 'AGAINST');
  
  // Calculate meshing strength change
  const meshingStrengthChange = calculateMeshingStrengthChange(proposal, 'AGAINST');
  
  // Generate risks and benefits
  const forRisks = identifyRisks(proposal, 'FOR');
  const forBenefits = identifyBenefits(proposal, 'FOR');
  const againstRisks = identifyRisks(proposal, 'AGAINST');
  const againstBenefits = identifyBenefits(proposal, 'AGAINST');
  
  // Generate recommendation
  const recommendation = generateRecommendation(
    forStability,
    againstStability,
    forRisks,
    againstRisks
  );
  
  // Generate reasoning
  const reasoning = generateReasoning(
    proposal,
    forStability,
    againstStability,
    recommendation
  );
  
  return {
    proposalId: proposal.id,
    deadlockDetected: forVotes === 2 && againstVotes === 2,
    forPath: {
      stability: forStability,
      risks: forRisks,
      benefits: forBenefits,
      resonanceImpact: forResonanceImpact,
    },
    againstPath: {
      stability: againstStability,
      risks: againstRisks,
      benefits: againstBenefits,
      meshingStrengthChange: meshingStrengthChange,
    },
    recommendation,
    reasoning,
  };
}

function calculateStability(proposal: GovernanceProposal, path: 'FOR' | 'AGAINST'): number {
  // Simulate stability calculation based on resonance and meshing strength
  const baseStability = proposal.meshingStrength;
  const resonanceAvg = Array.from(proposal.resonanceState.values())
    .reduce((a, b) => a + b, 0) / proposal.resonanceState.size;
  
  if (path === 'FOR') {
    // FOR path typically increases activity, may stress low-resonance nodes
    return Math.min(100, baseStability + (resonanceAvg * 0.1));
  } else {
    // AGAINST path maintains status quo, may reduce meshing strength
    return Math.max(0, baseStability - 12);
  }
}

function calculateResonanceImpact(
  proposal: GovernanceProposal,
  path: 'FOR' | 'AGAINST'
): Map<string, number> {
  const impact = new Map<string, number>();
  
  proposal.resonanceState.forEach((resonance, nodeId) => {
    if (path === 'FOR') {
      // FOR votes may increase activity for voting nodes, stress non-voters
      const isVoter = proposal.votes.for.includes(nodeId);
      impact.set(nodeId, isVoter ? resonance * 0.05 : -resonance * 0.1);
    } else {
      // AGAINST maintains current state
      impact.set(nodeId, 0);
    }
  });
  
  return impact;
}

function calculateMeshingStrengthChange(
  proposal: GovernanceProposal,
  path: 'AGAINST'
): number {
  if (path === 'AGAINST') {
    // AGAINST path may reduce overall network activity
    return -12; // 12% reduction
  }
  return 0;
}

function identifyRisks(proposal: GovernanceProposal, path: 'FOR' | 'AGAINST'): string[] {
  const risks: string[] = [];
  
  if (path === 'FOR') {
    // Find nodes with low resonance that might be stressed
    proposal.resonanceState.forEach((resonance, nodeId) => {
      if (resonance < 50 && !proposal.votes.for.includes(nodeId)) {
        risks.push(`Node ${nodeId.substring(0, 8)}... may experience resonance stress`);
      }
    });
  } else {
    risks.push('Maintains status quo but reduces overall Meshing Strength by 12%');
    risks.push('May delay critical network improvements');
  }
  
  return risks;
}

function identifyBenefits(proposal: GovernanceProposal, path: 'FOR' | 'AGAINST'): string[] {
  const benefits: string[] = [];
  
  if (path === 'FOR') {
    benefits.push('Increases network activity and engagement');
    benefits.push('Improves overall stability by ~5-10%');
    benefits.push('Rewards active nodes with resonance boost');
  } else {
    benefits.push('Maintains current node schedules');
    benefits.push('Preserves existing resonance levels');
    benefits.push('Reduces risk of over-commitment');
  }
  
  return benefits;
}

function generateRecommendation(
  forStability: number,
  againstStability: number,
  forRisks: string[],
  againstRisks: string[]
): 'FOR' | 'AGAINST' | 'NEUTRAL' {
  // Simple heuristic: prefer higher stability, fewer risks
  const forScore = forStability - (forRisks.length * 10);
  const againstScore = againstStability - (againstRisks.length * 10);
  
  if (forScore > againstScore + 5) return 'FOR';
  if (againstScore > forScore + 5) return 'AGAINST';
  return 'NEUTRAL';
}

function generateReasoning(
  proposal: GovernanceProposal,
  forStability: number,
  againstStability: number,
  recommendation: 'FOR' | 'AGAINST' | 'NEUTRAL'
): string {
  return `Vote '${recommendation}' results in ${recommendation === 'FOR' ? forStability : againstStability}% stability. ` +
    `The ${recommendation === 'FOR' ? 'FOR' : 'AGAINST'} path ${recommendation === 'FOR' 
      ? 'improves network engagement but may stress low-resonance nodes.' 
      : 'maintains current schedules but reduces Meshing Strength by 12%.'}`;
}

