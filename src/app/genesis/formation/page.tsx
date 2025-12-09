'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore } from '@/lib/store/userStore';
import { useHaptics } from '@/lib/hooks/useHaptics';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useWorldStore, LOBBY_ID } from '@/lib/store/worldStore';
import QRCode from 'qrcode';

export default function FormationPage() {
  const router = useRouter();
  const { userId, addPeerId, formTetrahedron } = useUserStore();
  const { trigger } = useHaptics();
  const {
    setViewMode,
    setOrbVisible,
    setOrbActivated,
    setOrbHovered,
    resetPressure,
    exitMesh,
    enterMesh,
  } = useSceneStore();
  const { startTransition, navigation } = useWorldStore();
  
  const [qrSrc, setQrSrc] = useState<string>('');
  const [simulatedPeers, setSimulatedPeers] = useState<number>(0);
  const [joinBurst, setJoinBurst] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (completed) return;
    // Formation should be starfield only: clear mesh/orb states.
    setViewMode(null);
    setOrbVisible(false);
    setOrbActivated(false);
    setOrbHovered(false);
    resetPressure();
    exitMesh();
  }, [completed, setViewMode, setOrbVisible, setOrbActivated, setOrbHovered, resetPressure, exitMesh]);

  useEffect(() => {
    if (userId) {
      QRCode.toDataURL(userId)
        .then(url => setQrSrc(url))
        .catch(err => console.error('QR Gen Error', err));
    }
  }, [userId]);

  // Trigger a burst animation whenever a peer is added
  useEffect(() => {
    if (simulatedPeers > 0) {
      setJoinBurst(true);
      const t = setTimeout(() => setJoinBurst(false), 700);
      return () => clearTimeout(t);
    }
  }, [simulatedPeers]);

  const simulateConnection = () => {
    trigger('light');
    if (simulatedPeers < 3) {
      const newPeerCount = simulatedPeers + 1;
      setSimulatedPeers(newPeerCount);
      addPeerId(`peer-0x${Math.random().toString(16).substr(2, 8)}`);
      
      if (newPeerCount === 3) {
        trigger('success');
        formTetrahedron(); 
        // Warp to lobby/tetra: trigger transition then route home
        setCompleted(true);
        startTransition('IN', LOBBY_ID);
        router.replace('/home');
      }
    }
  };

  return (
    // h-screen + overflow-hidden prevents scrolling
    <div className="relative z-[100] flex flex-col items-center justify-between h-screen w-full text-cyan-50 py-12 overflow-hidden pointer-events-none">
      
      {/* TOP: HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center shrink-0 pointer-events-auto"
      >
        <div className="text-2xl mb-2 opacity-80">🔗</div>
        <h1 className="text-xl md:text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-cyan-100 to-cyan-500">
          THE GATHERING
        </h1>
        <p className="text-[10px] font-mono text-cyan-500/60 tracking-[0.2em]">
          Invite 3 peers to form K₄
        </p>
      </motion.div>

      {/* MIDDLE: QR CARD (Auto-scales) */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="relative flex-1 flex items-center justify-center w-full max-h-[50vh] p-4 pointer-events-auto"
      >
        <div className="relative">
          <div className="bg-black/80 rounded-xl p-6 border border-cyan-500/30 backdrop-blur-md flex flex-col items-center gap-4 shadow-[0_0_50px_-10px_rgba(6,182,212,0.2)]">
            {/* QR CODE - Responsive Aspect Ratio */}
            <div className="aspect-square w-[22vh] max-w-[220px] bg-white rounded-lg p-2">
              {qrSrc ? (
                <img src={qrSrc} alt="Identity QR" className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-black font-mono text-xs animate-pulse">
                  ...
                </div>
              )}
            </div>

            <div className="font-mono text-[9px] text-cyan-400 bg-cyan-900/30 px-3 py-1 rounded select-all">
              {userId || 'Loading...'}
            </div>
          </div>

          {/* Join burst overlay */}
          <AnimatePresence>
            {joinBurst && (
              <motion.div
                className="absolute inset-[-15%] rounded-2xl border border-cyan-400/30"
                initial={{ opacity: 0.6, scale: 0.85, filter: 'blur(2px)' }}
                animate={{ opacity: 0, scale: 1.35, filter: 'blur(6px)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                style={{ pointerEvents: 'none' }}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* BOTTOM: STATUS & CONTROLS */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="w-full max-w-xs shrink-0 text-center pointer-events-auto px-4"
      >
        <div className="flex justify-center gap-4 mb-6">
          {[0, 1, 2].map((i) => (
            <div 
              key={i}
              className={`
                w-2 h-2 rounded-full border border-cyan-500 transition-all duration-500
                ${i < simulatedPeers ? 'bg-cyan-400 shadow-[0_0_10px_currentColor]' : 'bg-transparent opacity-30'}
                ${joinBurst && i === simulatedPeers - 1 ? 'scale-125' : ''}
              `}
            />
          ))}
        </div>

        {simulatedPeers < 3 ? (
          <button
            onClick={simulateConnection}
            className="w-full py-3 border border-cyan-500/30 hover:bg-cyan-900/20 text-cyan-400 font-mono text-[10px] rounded transition-colors uppercase tracking-widest"
          >
            🔧 Simulate Peer (Dev)
          </button>
        ) : (
          <div className="text-center font-mono text-cyan-400 animate-pulse text-xs py-3">
            LINK ESTABLISHED
          </div>
        )}
        
        <button 
          onClick={() => {
            // Solo mode: warp and go to home/tetra
            setCompleted(true);
            startTransition('IN', LOBBY_ID);
            router.replace('/home');
          }}
          className="mt-4 text-[10px] text-gray-600 hover:text-gray-400 transition-colors uppercase tracking-widest"
        >
          Skip (Solo Mode)
        </button>

      </motion.div>
    </div>
  );
}