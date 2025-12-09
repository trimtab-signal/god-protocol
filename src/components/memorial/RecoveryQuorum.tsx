'use client';

import { useState } from 'react';
import { Lock, Users, Key, CheckCircle, XCircle } from 'lucide-react';
import { 
  initiateRecovery, 
  submitRecoveryVote, 
  attemptReconstruction,
  generateCeremonySummary,
  type RecoverySession 
} from '@/lib/memorial/recoveryQuorum';
import { useTetrahedronStore } from '@/lib/store/tetrahedronStore';
import { useOnboardingStore } from '@/lib/store/onboardingStore';

/**
 * RECOVERY QUORUM
 * 
 * Ritual of Trust for accessing memorialized node's fragmented archive.
 * Requires unanimous agreement, physical meeting, and shared passphrase.
 */
export function RecoveryQuorum() {
  const { vertices } = useTetrahedronStore.getState();
  const { walletAddress } = useOnboardingStore.getState();
  const [session, setSession] = useState<RecoverySession | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [departedNodeId, setDepartedNodeId] = useState('');

  const handleInitiateRecovery = () => {
    if (!departedNodeId || !walletAddress) return;
    
    const newSession = initiateRecovery(departedNodeId, walletAddress);
    setSession(newSession);
  };

  const handleVote = (vote: 'AGREE' | 'ABSTAIN') => {
    if (!session || !walletAddress) return;
    
    // Simulate proximity verification (in production, check actual Jitterbug)
    const proximityVerified = true; // Would check actual proximity
    
    const updated = submitRecoveryVote(session, walletAddress, vote, proximityVerified);
    setSession(updated);
  };

  const handleReconstruct = () => {
    if (!session || !passphrase) return;
    
    // Get fragments from storage (would come from memorial protocol)
    const fragments = new Map<string, string>();
    // In production, fragments would be retrieved from each node's storage
    fragments.set('node1', 'fragment1');
    fragments.set('node2', 'fragment2');
    fragments.set('node3', 'fragment3');
    
    // Correct passphrase (in production, would be stored securely)
    const correctPassphrase = 'shared-recovery-secret';
    
    const result = attemptReconstruction(session, fragments, passphrase, correctPassphrase);
    setSession(result.session);
    
    if (result.reconstructed) {
      alert('Archive successfully reconstructed!');
    } else {
      alert(`Incorrect passphrase. ${session.maxAttempts - result.session.passphraseAttempts} attempts remaining.`);
    }
  };

  const summary = session ? generateCeremonySummary(session) : null;

  return (
    <div className="p-6 bg-black border border-purple-500/30 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <Lock size={24} className="text-purple-400" />
        <h2 className="text-xl font-bold text-purple-400">RECOVERY QUORUM</h2>
      </div>

      <p className="text-sm text-gray-400 mb-4">
        Ritual of Trust - Reconstruct memorialized node's archive through unanimous social ceremony.
      </p>

      {!session ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-cyan-400 mb-2">
              Departed Node ID
            </label>
            <input
              type="text"
              value={departedNodeId}
              onChange={(e) => setDepartedNodeId(e.target.value)}
              placeholder="Enter memorialized node ID"
              className="
                w-full px-3 py-2
                bg-black border border-cyan-500/30
                text-cyan-400 rounded
                focus:outline-none focus:border-cyan-500
              "
            />
          </div>
          <button
            onClick={handleInitiateRecovery}
            className="
              px-4 py-2
              bg-purple-600/20 hover:bg-purple-600/30
              border border-purple-500/50
              rounded
              text-purple-400 font-medium
            "
          >
            Initiate Recovery Ceremony
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Progress Summary */}
          {summary && (
            <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded">
              <div className="text-sm font-bold text-purple-400 mb-2">
                Ceremony Progress: {summary.stage}
              </div>
              <div className="w-full bg-gray-800 rounded-full h-2 mb-3">
                <div
                  className="bg-purple-500 h-2 rounded-full transition-all"
                  style={{ width: `${summary.progress}%` }}
                />
              </div>
              <div className="text-xs space-y-1">
                {summary.requirements.map((req, i) => (
                  <div key={i} className="flex items-center gap-2">
                    {summary.completed.includes(req) ? (
                      <CheckCircle size={14} className="text-green-400" />
                    ) : (
                      <XCircle size={14} className="text-gray-600" />
                    )}
                    <span className={summary.completed.includes(req) ? 'text-green-400' : 'text-gray-500'}>
                      {req}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Voting Phase */}
          {session.status === 'VOTING' || session.status === 'PENDING' ? (
            <div className="p-4 bg-gray-900 rounded border border-cyan-500/30">
              <div className="flex items-center gap-2 mb-3">
                <Users size={20} className="text-cyan-400" />
                <span className="font-bold text-cyan-400">Governance Vote</span>
              </div>
              <div className="text-sm text-gray-400 mb-3">
                All 3 remaining nodes must agree to proceed with recovery.
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleVote('AGREE')}
                  className="
                    flex-1 px-4 py-2
                    bg-green-600/20 hover:bg-green-600/30
                    border border-green-500/50
                    rounded
                    text-green-400 font-medium
                  "
                >
                  Agree
                </button>
                <button
                  onClick={() => handleVote('ABSTAIN')}
                  className="
                    flex-1 px-4 py-2
                    bg-gray-600/20 hover:bg-gray-600/30
                    border border-gray-500/50
                    rounded
                    text-gray-400 font-medium
                  "
                >
                  Abstain
                </button>
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Votes: {session.votes.size}/3
              </div>
            </div>
          ) : null}

          {/* Passphrase Phase */}
          {session.status === 'PASSPHRASE' ? (
            <div className="p-4 bg-gray-900 rounded border border-purple-500/30">
              <div className="flex items-center gap-2 mb-3">
                <Key size={20} className="text-purple-400" />
                <span className="font-bold text-purple-400">Shared Recovery Passphrase</span>
              </div>
              <div className="text-sm text-gray-400 mb-3">
                Enter the long-term secret known only to the original four nodes.
              </div>
              <input
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter recovery passphrase"
                className="
                  w-full px-3 py-2 mb-2
                  bg-black border border-purple-500/30
                  text-purple-400 rounded
                  focus:outline-none focus:border-purple-500
                "
              />
              <button
                onClick={handleReconstruct}
                className="
                  w-full px-4 py-2
                  bg-purple-600/20 hover:bg-purple-600/30
                  border border-purple-500/50
                  rounded
                  text-purple-400 font-medium
                "
              >
                Reconstruct Archive
              </button>
              <div className="text-xs text-gray-500 mt-2">
                Attempts: {session.passphraseAttempts}/{session.maxAttempts}
              </div>
            </div>
          ) : null}

          {/* Complete/Failed Status */}
          {session.status === 'COMPLETE' && (
            <div className="p-4 bg-green-500/10 border border-green-500 rounded">
              <div className="text-green-400 font-bold">Recovery Complete</div>
              <div className="text-sm text-gray-300 mt-1">
                Archive successfully reconstructed through unanimous ceremony.
              </div>
            </div>
          )}

          {session.status === 'FAILED' && (
            <div className="p-4 bg-red-500/10 border border-red-500 rounded">
              <div className="text-red-400 font-bold">Recovery Failed</div>
              <div className="text-sm text-gray-300 mt-1">
                Requirements not met or maximum attempts exceeded.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

