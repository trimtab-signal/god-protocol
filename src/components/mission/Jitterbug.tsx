'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/lib/store/gameStore';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { useTetrahedronStore } from '@/lib/store/tetrahedronStore';
import { recordPhysicalMeeting } from '@/lib/web3/contract';
import { Zap } from 'lucide-react';

/**
 * JITTERBUG - PHYSICAL MEETUP MISSION
 * 
 * When 3+ Pod members are in proximity, all hold "Sync Button" simultaneously.
 * Visual: Beam of light connecting phones.
 * Reward: +100 Hz (Full Charge).
 */
export function Jitterbug() {
  const { syncPod, missions } = useGameStore();
  const { peers } = useOnboardingStore();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [connectedCount, setConnectedCount] = useState(1); // Start with self
  
  const jitterbugMission = missions.find(m => m.type === 'JITTERBUG' && m.status === 'AVAILABLE');
  
  // Check if enough peers are available (simulated - in real app, use Bluetooth/GPS)
  const hasEnoughPeers = peers.length >= 3;
  
  if (!jitterbugMission || !hasEnoughPeers) {
    return null;
  }
  
  const handleSyncStart = () => {
    setIsSyncing(true);
    
    // Simulate other members syncing (in real app, this would be via network)
    let progress = 0;
    const interval = setInterval(() => {
      progress += 0.1;
      setSyncProgress(progress);
      
      // Simulate other members joining
      if (progress > 0.3 && connectedCount < 4) {
        setConnectedCount(Math.min(4, Math.floor(progress * 4)));
      }
      
      if (progress >= 1.0) {
        clearInterval(interval);
        
        // Complete sync
        syncPod();
        setIsSyncing(false);
        setSyncProgress(0);
        
        // Record on blockchain
        handleBlockchainRecord();
        
        // Play success sound
        playSyncSound();
        
        // Show success message
        setTimeout(() => {
          alert('GEOMETRY LOCKED. Full charge achieved!');
        }, 500);
      }
    }, 100);
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="
        relative
        w-96
        bg-black/90 border-2 border-cyan-500
        rounded-lg p-6
        backdrop-blur-sm
      "
    >
      <div className="text-center space-y-4">
        <div className="text-4xl mb-2">⚡</div>
        <h2 className="text-2xl font-bold text-cyan-400">
          THE JITTERBUG
        </h2>
        <p className="text-cyan-500 text-sm">
          All Pod members hold the sync button simultaneously
        </p>
        
        {/* Connection visualization */}
        <div className="flex items-center justify-center gap-2 my-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <motion.div
              key={i}
              className={`
                w-12 h-12 rounded-full
                flex items-center justify-center
                border-2
                ${i < connectedCount 
                  ? 'bg-cyan-500 border-cyan-400' 
                  : 'bg-cyan-500/20 border-cyan-500/50'
                }
              `}
              animate={{
                scale: i < connectedCount ? [1, 1.2, 1] : 1,
              }}
              transition={{
                duration: 1,
                repeat: i < connectedCount ? Infinity : 0,
              }}
            >
              {i < connectedCount ? (
                <Zap size={20} className="text-black" />
              ) : (
                <div className="w-4 h-4 rounded-full bg-cyan-500/50" />
              )}
            </motion.div>
          ))}
        </div>
        
        {/* Connecting beams */}
        {connectedCount > 1 && (
          <div className="flex items-center justify-center gap-1">
            {Array.from({ length: connectedCount - 1 }).map((_, i) => (
              <motion.div
                key={i}
                className="h-1 bg-cyan-400 flex-1"
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </div>
        )}
        
        {/* Sync button */}
        <button
          onClick={handleSyncStart}
          disabled={isSyncing}
          className="
            w-full
            min-h-[64px]
            px-8 py-4
            bg-cyan-500 text-black
            rounded-lg
            font-bold text-lg
            flex items-center justify-center gap-3
            hover:bg-cyan-400
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all
          "
        >
          <Zap size={24} />
          <span>{isSyncing ? 'SYNCING...' : 'HOLD TO SYNC'}</span>
        </button>
        
        {/* Progress bar */}
        {isSyncing && (
          <div className="w-full h-2 bg-cyan-500/20 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-cyan-500"
              initial={{ width: 0 }}
              animate={{ width: `${syncProgress * 100}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        )}
        
        <p className="text-cyan-500/70 text-xs">
          Reward: +{jitterbugMission.reward} Hz (Full Charge)
        </p>
        <p className="text-cyan-500/50 text-xs">
          {connectedCount} / 4 members connected
        </p>
      </div>
    </motion.div>
  );
}

/**
 * Record physical meeting on blockchain
 */
async function handleBlockchainRecord() {
  try {
    const { walletAddress, peers } = useOnboardingStore.getState();
    const { currentPod } = useTetrahedronStore.getState();
    
    if (!walletAddress || !currentPod || peers.length < 3) {
      console.warn('Cannot record meeting: insufficient data');
      return;
    }
    
    // Get tetrahedron ID (from pod or generate)
    const tetrahedronId = currentPod.id || `tetra-${Date.now()}`;
    
    // Get signer addresses (self + 3 peers)
    if (!peers[0] || !peers[1]) {
      console.error('Not enough peers for Jitterbug');
      return;
    }
    
    const signers: [string, string, string] = [
      walletAddress,
      peers[0].address,
      peers[1].address,
    ];
    
    // Record on blockchain
    await recordPhysicalMeeting(tetrahedronId, signers);
    
    console.log('Physical meeting recorded on blockchain');
  } catch (error) {
    console.error('Failed to record meeting on blockchain:', error);
    // Don't block UI - just log error
  }
}

function playSyncSound() {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  // Deep bass thrum (same as stabilization)
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.setValueAtTime(60, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(40, audioContext.currentTime + 1);
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + 0.5);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 1);
}

