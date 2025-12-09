/**
 * RECOVERY QUORUM
 * 
 * Social key mechanism for accessing fragmented archive of memorialized node.
 * Requires unanimous agreement, physical meeting, and shared passphrase.
 */

export interface RecoveryVote {
  nodeId: string;
  vote: 'AGREE' | 'ABSTAIN';
  timestamp: number;
  proximityVerified: boolean; // Must be physically present at Jitterbug
}

export interface RecoverySession {
  id: string;
  departedNodeId: string;
  initiatedBy: string;
  votes: Map<string, RecoveryVote>;
  passphraseAttempts: number;
  maxAttempts: number;
  status: 'PENDING' | 'VOTING' | 'PASSPHRASE' | 'COMPLETE' | 'FAILED';
  createdAt: number;
}

export interface FragmentReconstruction {
  fragments: Map<string, string>; // nodeId -> fragment
  passphrase: string;
  reconstructed: boolean;
  data?: string;
}

/**
 * Initiate recovery session
 */
export function initiateRecovery(
  departedNodeId: string,
  initiatorNodeId: string
): RecoverySession {
  return {
    id: `recovery-${Date.now()}`,
    departedNodeId,
    initiatedBy: initiatorNodeId,
    votes: new Map(),
    passphraseAttempts: 0,
    maxAttempts: 3,
    status: 'PENDING',
    createdAt: Date.now(),
  };
}

/**
 * Submit recovery vote
 */
export function submitRecoveryVote(
  session: RecoverySession,
  nodeId: string,
  vote: 'AGREE' | 'ABSTAIN',
  proximityVerified: boolean
): RecoverySession {
  const newVotes = new Map(session.votes);
  newVotes.set(nodeId, {
    nodeId,
    vote,
    timestamp: Date.now(),
    proximityVerified,
  });

  // Check if all 3 nodes have voted
  const allVoted = newVotes.size === 3;
  const allAgree = Array.from(newVotes.values())
    .every(v => v.vote === 'AGREE' && v.proximityVerified);

  let newStatus = session.status;
  if (allVoted && allAgree) {
    newStatus = 'PASSPHRASE'; // Move to passphrase phase
  } else if (allVoted && !allAgree) {
    newStatus = 'FAILED'; // Not unanimous
  } else {
    newStatus = 'VOTING';
  }

  return {
    ...session,
    votes: newVotes,
    status: newStatus,
  };
}

/**
 * Verify passphrase and reconstruct fragments
 */
export function attemptReconstruction(
  session: RecoverySession,
  fragments: Map<string, string>,
  passphrase: string,
  correctPassphrase: string
): {
  session: RecoverySession;
  reconstructed: boolean;
  data?: string;
} {
  if (session.passphraseAttempts >= session.maxAttempts) {
    return {
      session: { ...session, status: 'FAILED' },
      reconstructed: false,
    };
  }

  const newAttempts = session.passphraseAttempts + 1;
  const isCorrect = passphrase === correctPassphrase;

  if (isCorrect && fragments.size === 3) {
    // Reconstruct data from fragments
    const fragmentArray = Array.from(fragments.values());
    const reconstructed = reconstructFromFragments(fragmentArray);

    return {
      session: {
        ...session,
        passphraseAttempts: newAttempts,
        status: 'COMPLETE',
      },
      reconstructed: true,
      data: reconstructed,
    };
  }

  return {
    session: {
      ...session,
      passphraseAttempts: newAttempts,
      status: newAttempts >= session.maxAttempts ? 'FAILED' : 'PASSPHRASE',
    },
    reconstructed: false,
  };
}

/**
 * Reconstruct data from fragments (Shamir's Secret Sharing)
 */
function reconstructFromFragments(fragments: string[]): string {
  if (fragments.length < 3) {
    throw new Error('All 3 fragments required for reconstruction');
  }

  // Simplified reconstruction (in production, use proper Shamir's Secret Sharing)
  // This assumes fragments are simply concatenated pieces
  return fragments.join('');
}

/**
 * Check if all nodes are physically present (Jitterbug proximity)
 */
export function verifyPhysicalPresence(
  nodeIds: string[],
  jitterbugLocation?: { lat: number; lng: number; radius: number }
): Map<string, boolean> {
  const presence = new Map<string, boolean>();
  
  // In production, this would check actual proximity via Bluetooth/NFC
  // For now, simulate based on Jitterbug location
  nodeIds.forEach(nodeId => {
    // If Jitterbug location exists, assume all nodes are present
    presence.set(nodeId, !!jitterbugLocation);
  });
  
  return presence;
}

/**
 * Generate recovery ceremony summary
 */
export function generateCeremonySummary(session: RecoverySession): {
  stage: string;
  progress: number;
  requirements: string[];
  completed: string[];
} {
  const requirements: string[] = [
    'All 3 nodes agree (Governance vote)',
    'Physical meeting (Jitterbug proximity)',
    'Shared recovery passphrase',
  ];

  const completed: string[] = [];

  // Check vote completion
  if (session.votes.size === 3) {
    const allAgree = Array.from(session.votes.values())
      .every(v => v.vote === 'AGREE');
    const allPresent = Array.from(session.votes.values())
      .every(v => v.proximityVerified);

    if (allAgree) completed.push(requirements[0]);
    if (allPresent) completed.push(requirements[1]);
  }

  // Check passphrase
  if (session.status === 'COMPLETE') {
    completed.push(requirements[2]);
  }

  let stage = 'PENDING';
  if (session.status === 'VOTING') stage = 'VOTING';
  else if (session.status === 'PASSPHRASE') stage = 'PASSPHRASE';
  else if (session.status === 'COMPLETE') stage = 'COMPLETE';
  else if (session.status === 'FAILED') stage = 'FAILED';

  return {
    stage,
    progress: (completed.length / requirements.length) * 100,
    requirements,
    completed,
  };
}

