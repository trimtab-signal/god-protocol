'use client';

import { useState, useEffect, useRef } from 'react';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { QRScanner } from './QRScanner';
import { QRDisplay } from './QRDisplay';
import { Scan, QrCode, Zap, Rocket } from 'lucide-react';

/**
 * RADAR - PEER DISCOVERY SCREEN
 * Pure SVG visualization with requestAnimationFrame for guaranteed smooth rotation.
 */
export function Radar() {
  const { walletAddress, peers, addPeer, setState } = useOnboardingStore();
  const [showScanner, setShowScanner] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [rotation, setRotation] = useState(0);
  const svgRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();
  
  const vertexCount = (walletAddress ? 1 : 0) + peers.length;
  const needed = 4;
  const remaining = needed - vertexCount;
  const isReady = remaining <= 0;

  // Speed increases with each connection (degrees per second): 45° → 90° → 135° → 180°
  const rotationSpeed = 45 + (peers.length * 45); // degrees per second

  // Continuous rotation using requestAnimationFrame
  useEffect(() => {
    // Initialize transform
    if (svgRef.current) {
      svgRef.current.style.transform = 'rotate(0deg)';
      svgRef.current.style.transformOrigin = 'center center';
    }
    
    let lastTime = performance.now();
    
    const animate = (currentTime: number) => {
      const delta = (currentTime - lastTime) / 1000; // Convert to seconds
      lastTime = currentTime;
      
      setRotation(prev => {
        const newRotation = (prev + rotationSpeed * delta) % 360;
        if (svgRef.current) {
          svgRef.current.style.transform = `rotate(${newRotation}deg)`;
        }
        return newRotation;
      });
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    
    animationFrameRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [rotationSpeed]);

  // Handle launch - only proceed when user clicks the button
  const handleLaunch = () => {
    if (isReady) {
      playLaunchSound();
      triggerHaptics();
      setState('STABILIZED');
    }
  };

  // Calculate vertex positions (center at 90, radius 55 to fit in 180x180 SVG)
  const RADIUS = 55;
  const CENTER = 90;
  const vertexPositions = [0, 1, 2].map((index) => {
    const angle = (index / 3) * Math.PI * 2 - Math.PI / 2; // Start from top
    return {
      x: Math.cos(angle) * RADIUS,
      y: Math.sin(angle) * RADIUS,
    };
  });

  // DEMO: Add a fake peer for testing (does NOT auto-launch)
  const handleDemoAddPeer = () => {
    const fakePeers = [
      { address: '0xDEMO1111111111111111111111111111111111', name: 'Demo Peer 1' },
      { address: '0xDEMO2222222222222222222222222222222222', name: 'Demo Peer 2' },
      { address: '0xDEMO3333333333333333333333333333333333', name: 'Demo Peer 3' },
    ];
    
    const { peers: currentPeers, walletAddress: wallet } = useOnboardingStore.getState();
    const currentPeerCount = currentPeers.length;
    const hasWallet = !!wallet;
    const currentVertexCount = (hasWallet ? 1 : 0) + currentPeerCount;
    
    if (currentVertexCount < 4 && currentPeerCount < fakePeers.length) {
      playConnectionSound();
      triggerHaptics();
      
      addPeer({
        address: fakePeers[currentPeerCount].address,
        name: fakePeers[currentPeerCount].name,
        qrData: JSON.stringify(fakePeers[currentPeerCount]),
      });
      // User must click LAUNCH button to proceed
    }
  };

  return (
    <div className="h-screen bg-black flex flex-col overflow-hidden relative">
      {/* HEADER - Top layer */}
      <div className="shrink-0 pt-16 pb-2 text-center relative z-page">
        <h1 className="text-xl font-bold text-cyan-400 mb-1">NETWORK SCAN</h1>
        <p className="text-cyan-500 text-xs mb-2">
          {remaining > 0 
            ? `Connect ${remaining} more ${remaining === 1 ? 'peer' : 'peers'} to stabilize`
            : 'Ready to stabilize...'
          }
        </p>
        <div className="inline-block px-4 py-2 bg-cyan-500/10 backdrop-blur-sm border border-cyan-500/50 rounded-lg">
          <div className="text-2xl font-bold text-cyan-400">{vertexCount} / {needed}</div>
          <div className="text-xs text-cyan-500">Vertices Connected</div>
        </div>
      </div>

      {/* RADAR - Middle layer */}
      <div className="flex-1 flex items-center justify-center min-h-0 relative z-module">
        {/* Rotating wrapper - using requestAnimationFrame for guaranteed smooth spin */}
        <div
          ref={svgRef}
          style={{ 
            transformOrigin: 'center center',
            willChange: 'transform',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg 
            width="180" 
            height="180"
            viewBox="0 0 180 180"
          >
          {/* Connection Lines */}
          {vertexPositions.map((pos, index) => {
            const isConnected = index < peers.length;
            if (!isConnected) return null;
            
            return (
              <line
                key={`line-${index}`}
                x1={CENTER}
                y1={CENTER}
                x2={CENTER + pos.x}
                y2={CENTER + pos.y}
                stroke="#06b6d4"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 0 8px #06b6d4)' }}
              />
            );
          })}

          {/* Peer Vertices - more visible ghost circles */}
          {vertexPositions.map((pos, index) => {
            const isConnected = index < peers.length;
            return (
              <circle
                key={`vertex-${index}`}
                cx={CENTER + pos.x}
                cy={CENTER + pos.y}
                r="18"
                fill={isConnected ? '#4ade80' : '#1e3a5f'}
                stroke={isConnected ? '#6ee7b7' : '#3b82f6'}
                strokeWidth={2}
                style={{ 
                  filter: isConnected 
                    ? 'drop-shadow(0 0 12px rgba(74,222,128,0.8))' 
                    : 'drop-shadow(0 0 6px rgba(59,130,246,0.4))',
                }}
              />
            );
          })}

          {/* Center Vertex with pulse animation */}
          <circle cx={CENTER} cy={CENTER} r="24" fill="#22d3ee" style={{ filter: 'drop-shadow(0 0 15px rgba(34,211,238,0.9))' }}>
            <animate attributeName="r" values="22;26;22" dur="1.5s" repeatCount="indefinite" />
          </circle>
        </svg>
        </div>
      </div>

      {/* BUTTONS - Bottom layer, transparent to show orbs */}
      <div className="shrink-0 pb-6 px-4 relative z-button">
        <div className="max-w-sm mx-auto flex flex-col gap-3">
          {!isReady && (
            <>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowScanner(true)}
                  className="flex-1 px-4 py-3 bg-cyan-500/10 backdrop-blur-sm border-2 border-cyan-500/70 text-cyan-400 rounded-lg font-bold text-sm hover:bg-cyan-500/20 transition-all min-h-[48px] flex items-center justify-center gap-2"
                >
                  <Scan size={18} />
                  <span>SCAN CODE</span>
                </button>
                <button
                  onClick={() => setShowQR(true)}
                  className="flex-1 px-4 py-3 bg-cyan-500/10 backdrop-blur-sm border-2 border-cyan-500/70 text-cyan-400 rounded-lg font-bold text-sm hover:bg-cyan-500/20 transition-all min-h-[48px] flex items-center justify-center gap-2"
                >
                  <QrCode size={18} />
                  <span>MY CODE</span>
                </button>
              </div>
              <button
                onClick={handleDemoAddPeer}
                className="w-full px-4 py-3 border-2 rounded-lg font-bold text-sm transition-all min-h-[48px] flex items-center justify-center gap-2 backdrop-blur-sm bg-yellow-500/10 border-yellow-500/70 text-yellow-400 hover:bg-yellow-500/20"
              >
                <Zap size={18} />
                <span>⚡ DEMO: ADD PEER ({vertexCount}/4)</span>
              </button>
            </>
          )}
          
          {/* LAUNCH BUTTON - Only appears when all 4 vertices connected */}
          {isReady && (
            <button
              onClick={handleLaunch}
              className="w-full px-6 py-4 border-2 rounded-lg font-bold text-lg transition-all min-h-[56px] flex items-center justify-center gap-3 backdrop-blur-sm bg-green-500/20 border-green-400 text-green-400 hover:bg-green-500/40 hover:scale-105 animate-pulse"
            >
              <Rocket size={24} />
              <span>🚀 LAUNCH SYSTEM</span>
            </button>
          )}
        </div>
      </div>

      {showScanner && (
        <QRScanner
          onClose={() => setShowScanner(false)}
          onScan={(data) => {
            handleQRScan(data, addPeer);
            setShowScanner(false);
          }}
        />
      )}
      {showQR && <QRDisplay onClose={() => setShowQR(false)} />}
    </div>
  );
}

function handleQRScan(data: string, addPeer: (peer: { address: string; name: string; qrData: string }) => void) {
  try {
    const peerData = JSON.parse(data);
    if (peerData.address && peerData.name) {
      playConnectionSound();
      triggerHaptics();
      addPeer({ address: peerData.address, name: peerData.name, qrData: data });
    } else {
      alert('Invalid link code');
    }
  } catch {
    alert('Invalid link code');
  }
}

function playConnectionSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  } catch {}
}

function triggerHaptics() {
  try { navigator.vibrate?.([50, 30, 80]); } catch {}
}

function playLaunchSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    // Rising tone for launch
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.3);
    osc.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 0.5);
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.6);
  } catch {}
}
