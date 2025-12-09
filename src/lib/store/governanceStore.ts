/**
 * GOVERNANCE STORE
 * 
 * Zustand store for managing voting and decision-making state.
 * Enforces quorum requirements (3 of 4).
 */

import { create } from 'zustand';
import type { AgentId, VertexIndex } from '../types/core';
import { GEOMETRY } from '../math/constants';

interface Vote {
  voter: AgentId;
  vertexIndex: VertexIndex;
  decision: 'approve' | 'reject' | 'abstain';
  timestamp: Date;
}

interface Proposal {
  id: string;
  title: string;
  description: string;
  votes: Vote[];
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  createdAt: Date;
  expiresAt: Date;
}

interface GovernanceStore {
  proposals: Proposal[];
  addProposal: (proposal: Omit<Proposal, 'id' | 'status' | 'votes' | 'createdAt'>) => string;
  vote: (proposalId: string, vote: Omit<Vote, 'timestamp'>) => void;
  checkQuorum: (proposalId: string) => boolean;
  getProposal: (proposalId: string) => Proposal | undefined;
}

export const useGovernanceStore = create<GovernanceStore>((set, get) => ({
  proposals: [],
  
  addProposal: (proposalData) => {
    const id = `proposal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const proposal: Proposal = {
      ...proposalData,
      id,
      status: 'pending',
      votes: [],
      createdAt: new Date(),
    };
    
    set((state) => ({
      proposals: [...state.proposals, proposal],
    }));
    
    return id;
  },
  
  vote: (proposalId, voteData) => {
    const { proposals } = get();
    const proposal = proposals.find(p => p.id === proposalId);
    if (!proposal) return;
    
    // Check if already voted
    const hasVoted = proposal.votes.some(v => v.voter === voteData.voter);
    if (hasVoted) {
      throw new Error('Agent has already voted on this proposal');
    }
    
    const vote: Vote = {
      ...voteData,
      timestamp: new Date(),
    };
    
    const updatedProposal: Proposal = {
      ...proposal,
      votes: [...proposal.votes, vote],
    };
    
    // Check if quorum reached
    const approveVotes = updatedProposal.votes.filter(v => v.decision === 'approve').length;
    const quorumThreshold = Math.ceil(GEOMETRY.TETRAHEDRON_SIZE * GEOMETRY.QUORUM_RATIO);
    
    if (approveVotes >= quorumThreshold) {
      updatedProposal.status = 'approved';
    } else if (updatedProposal.votes.length >= GEOMETRY.TETRAHEDRON_SIZE) {
      // All votes cast but quorum not reached
      updatedProposal.status = 'rejected';
    }
    
    set((state) => ({
      proposals: state.proposals.map(p => 
        p.id === proposalId ? updatedProposal : p
      ),
    }));
  },
  
  checkQuorum: (proposalId) => {
    const { proposals } = get();
    const proposal = proposals.find(p => p.id === proposalId);
    if (!proposal) return false;
    
    const approveVotes = proposal.votes.filter(v => v.decision === 'approve').length;
    const quorumThreshold = Math.ceil(GEOMETRY.TETRAHEDRON_SIZE * GEOMETRY.QUORUM_RATIO);
    
    return approveVotes >= quorumThreshold;
  },
  
  getProposal: (proposalId) => {
    const { proposals } = get();
    return proposals.find(p => p.id === proposalId);
  },
}));

