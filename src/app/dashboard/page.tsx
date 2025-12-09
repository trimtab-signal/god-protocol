'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/lib/store/gameStore';
import { useProgressStore } from '@/lib/store/progressStore';
import { useTetrahedronStore } from '@/lib/store/tetrahedronStore';
import { useNetworkStore } from '@/lib/store/networkStore';
import { useWorldStore } from '@/lib/store/worldStore';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useAppStore } from '@/lib/store/appStore';
import TotemSyncButton from '@/components/sync/TotemSyncButton';
import { PulseButton } from '@/components/modules/PulseButton';
import { DropZone } from '@/components/modules/DropZone';
import { totem } from '@/lib/sync/p2p-sync';
import { ACTIVITY_REWARDS } from '@/lib/types/game';

/**
 * MISSION CONTROL DASHBOARD - FITS VIEWPORT
 * 
 * ALL elements MUST fit on screen. No overflow. Period.
 * Navigation handled by TrimtabButton in layout.
 * Forge-style design with consistent cyan theme.
 */
export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [liveVoltage, setLiveVoltage] = useState(0);
  const [livePeerCount, setLivePeerCount] = useState(0);
  const [isMeshConnected, setIsMeshConnected] = useState(false);
  const [hover, setHover] = useState<'pulse' | 'jitter' | 'sync' | null>(null);
  const { totalHz } = useWorldStore();
  const { setControlMode } = useSceneStore();
  const { showHoverCards } = useAppStore();
  const { 
    currentVoltage, 
    maxVoltage, 
    missions, 
    rank, 
    streakDays,
    getResonanceLevel,
    completeMission,
    initialize,
    checkIn,
    syncPod,
    addResonance,
  } = useGameStore();
  const { getAvailableHz } = useProgressStore();
  const { currentPod } = useTetrahedronStore();
  const { connections } = useNetworkStore();
  
  // Initialize game store and mark as mounted
  useEffect(() => {
    initialize();
    setMounted(true);
  }, [initialize]);

  // Bind live Yjs stats/topology
  useEffect(() => {
    const stats = totem.stats;
    const topology = totem.topology;

    const statsObserver = () => {
      setLiveVoltage(stats.get('voltage') || 0);
    };
    const topologyObserver = () => {
      setLivePeerCount(topology.size);
    };
    const connectionListener = (connected: boolean) => setIsMeshConnected(connected);

    stats.observe(statsObserver);
    topology.observe(topologyObserver);
    totem.on('connection-change', connectionListener);

    statsObserver();
    topologyObserver();

    return () => {
      stats.unobserve(statsObserver);
      topology.unobserve(topologyObserver);
      totem.off('connection-change', connectionListener);
    };
  }, []);

  useEffect(() => {
    setControlMode('INTERFACE');
  }, [setControlMode]);
  
  // Use safe defaults until mounted (prevents hydration mismatch)
  const safeVoltage = mounted ? (liveVoltage || currentVoltage) : 0;
  const safeMaxVoltage = mounted ? maxVoltage : 100;
  const safeMissions = mounted ? missions : [];
  const safeRank = mounted ? rank : 'SPARK';
  const safeStreakDays = mounted ? streakDays : 0;
  const level = mounted ? getResonanceLevel() : 'MEDIUM';
  const availableHz = mounted ? getAvailableHz() : 0;
  
  // Separate missions by type
  const dailyMissions = safeMissions.filter(m => 
    m.status === 'AVAILABLE' && 
    (m.type === 'MORNING_PULSE' || m.type === 'SYNC')
  );
  const weeklyMissions = safeMissions.filter(m => 
    m.status === 'AVAILABLE' && m.type === 'JITTERBUG'
  );
  
  // Voltage color coding
  const voltagePercent = (safeVoltage / safeMaxVoltage) * 100;
  const getVoltageColor = () => {
    if (voltagePercent >= 80) return 'text-green-400';
    if (voltagePercent >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };
  
  const getVoltageBarColor = () => {
    if (voltagePercent >= 80) return 'bg-green-400';
    if (voltagePercent >= 50) return 'bg-yellow-400';
    return 'bg-red-400';
  };
  
  // Vertex status
  const vertices = currentPod?.vertices || [];
  const activeVertices = vertices.filter(v => v.state === 'HEALTHY').length;
  const totalVertices = vertices.length || 4;
  
  // Network status
  const activeConnections = Array.from(connections.values()).filter(c => (c.latency || 999) < 999).length;
  const totalConnections = 6;

  const quickActionCopy: Record<'pulse' | 'jitter' | 'sync', { title: string; desc: string }> = useMemo(() => ({
    pulse: { title: 'Pulse (Daily check-in)', desc: `+${ACTIVITY_REWARDS.DAILY_PULSE} Hz. Use once per day to keep streak alive.` },
    jitter: { title: 'Jitter (Physical meetup)', desc: `+${ACTIVITY_REWARDS.PHYSICAL_MEETING} Hz. Weekly; completes Jitterbug mission if available.` },
    sync: { title: 'Sync (Link vertices)', desc: `+${ACTIVITY_REWARDS.SYNC} Hz. Awards frequency for linking peers.` },
  }), []);

  const handlePulse = useCallback(() => {
    checkIn();
    setHover('pulse');
  }, [checkIn]);

  const handleJitter = useCallback(() => {
    syncPod();
    setHover('jitter');
  }, [syncPod]);

  const handleSync = useCallback(() => {
    addResonance(ACTIVITY_REWARDS.SYNC);
    setHover('sync');
  }, [addResonance]);

  return (
    <div className="fixed inset-0 z-[50] bg-transparent text-primary overflow-hidden flex flex-col pointer-events-auto">
      {/* HEADER - tighter */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-shrink-0 px-3 py-2 border-b-2 border-primary/50 bg-glass backdrop-blur-glass-xl"
      >
        <div className="w-full text-center">
          <h1 className="text-lg sm:text-xl font-black text-primary font-mono tracking-widest uppercase">MISSION CONTROL</h1>
          <p className="text-text-muted text-[11px] mt-0.5 font-mono uppercase tracking-wider">
            Rank: {safeRank} • Level {level} • ⚡ {totalHz} Hz • Mesh {isMeshConnected ? 'ONLINE' : 'OFFLINE'} • Peers {livePeerCount}/4
          </p>
        </div>
      </motion.header>

      {/* MAIN CONTENT - Masonry columns */}
      <main className="flex-1 min-h-0 p-2 md:p-4 overflow-auto">
        <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4 pb-16">
          
          {/* TOTEM SYNC */}
          <div className="break-inside-avoid mb-4">
            <TotemSyncButton />
          </div>

          {/* FREQUENCY GAUGE */}
          <div className="break-inside-avoid mb-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg flex flex-col"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-cyan-400">FREQUENCY (Hz)</h2>
                <span className={`text-2xl font-black font-mono ${getVoltageColor()}`}>
                  {Math.round(safeVoltage)}
                </span>
              </div>
              <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-1">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${voltagePercent}%` }}
                  transition={{ duration: 1 }}
                  className={`h-full ${getVoltageBarColor()}`}
                />
              </div>
              <div className="text-[10px] text-gray-500 mb-1">Max: {safeMaxVoltage} Hz</div>
              <p className="text-[9px] text-gray-600 leading-tight">
                Your energy frequency. Complete missions to increase. Green=good, yellow=moderate, red=low.
              </p>
            </motion.div>
          </div>

          {/* QUICK STATS */}
          <div className="break-inside-avoid mb-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg"
            >
              <h2 className="text-sm font-bold text-cyan-400 mb-2">QUICK STATS</h2>
              <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Available Hz</span>
                  <span className="text-cyan-400 font-mono font-bold">{availableHz}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Streak</span>
                  <span className="text-yellow-400 font-bold">{safeStreakDays}d</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Vertices</span>
                  <span className="text-green-400 font-bold">{activeVertices}/{totalVertices}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Links</span>
                  <span className="text-cyan-400 font-bold">{activeConnections}/{totalConnections}</span>
                </div>
              </div>
              <p className="text-[9px] text-gray-600 leading-tight">
                Hz: Unspent frequency. Streak: Consecutive days active. Vertices: Pod health. Links: Network connections.
              </p>
            </motion.div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="break-inside-avoid mb-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg"
            >
              <h2 className="text-sm font-bold text-cyan-400 mb-2">QUICK ACTIONS</h2>
              <div className="grid grid-cols-3 gap-2 mb-2 relative group">
                <button
                  onClick={handlePulse}
                  onMouseEnter={() => showHoverCards && setHover('pulse')}
                  onMouseLeave={() => setHover(null)}
                  className="p-2 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/50 rounded-xl text-cyan-400 text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:ring-offset-2 focus:ring-offset-black"
                  aria-label="Pulse daily check-in"
                >
                  🌅 Pulse
                </button>
                <button
                  onClick={handleJitter}
                  onMouseEnter={() => showHoverCards && setHover('jitter')}
                  onMouseLeave={() => setHover(null)}
                  className="p-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/50 rounded-xl text-purple-400 text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-400/50 focus:ring-offset-2 focus:ring-offset-black"
                  aria-label="Jitter physical meetup"
                >
                  ⚡ Jitter
                </button>
                <button
                  onClick={handleSync}
                  onMouseEnter={() => showHoverCards && setHover('sync')}
                  onMouseLeave={() => setHover(null)}
                  className="p-2 bg-green-600/20 hover:bg-green-600/30 border border-green-500/50 rounded-xl text-green-400 text-xs font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-400/50 focus:ring-offset-2 focus:ring-offset-black"
                  aria-label="Sync link vertices"
                >
                  🔗 Sync
                </button>
                {hover && showHoverCards && (
                  <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-64 p-3 rounded-xl bg-surface/95 backdrop-blur-xl border border-border-base shadow-2xl text-[11px] text-text-main transition-all duration-200">
                    <div className="font-bold text-primary mb-1 tracking-wide">{quickActionCopy[hover].title}</div>
                    <div className="text-text-muted leading-relaxed">{quickActionCopy[hover].desc}</div>
                  </div>
                )}
              </div>
              {showHoverCards && (
                <p className="text-[9px] text-gray-600 leading-tight">
                  Hover to see what each action does. All actions add Hz and mark their missions when applicable.
                </p>
              )}
            </motion.div>
          </div>

          {/* DAILY MISSIONS */}
          <div className="break-inside-avoid mb-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">📅</span>
                <h2 className="text-sm font-bold text-cyan-400">DAILY MISSIONS</h2>
              </div>
              <p className="text-[9px] text-gray-600 mb-2 leading-tight">
                Refresh daily at midnight. Click ✓ to complete and earn Hz.
              </p>
              {dailyMissions.length === 0 ? (
                <div className="text-center py-4 text-gray-500 text-xs">No daily missions</div>
              ) : (
                <div className="space-y-2">
                  {dailyMissions.slice(0, 2).map((mission) => (
                    <MissionCard key={mission.id} mission={mission} onComplete={() => completeMission(mission.id)} />
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* WEEKLY MISSIONS */}
          <div className="break-inside-avoid mb-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-secondary/50 rounded-lg"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">⭐</span>
                <h2 className="text-sm font-bold text-purple-400">WEEKLY MISSIONS</h2>
              </div>
              <p className="text-[9px] text-gray-600 mb-2 leading-tight">
                Refresh weekly on Monday. Higher rewards for bigger challenges.
              </p>
              {weeklyMissions.length === 0 ? (
                <div className="text-center py-4 text-gray-500 text-xs">No weekly missions</div>
              ) : (
                <div className="space-y-2">
                    {weeklyMissions.slice(0, 2).map((mission) => (
                      <MissionCard key={mission.id} mission={mission} onComplete={() => completeMission(mission.id)} isWeekly />
                    ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* HAPTIC TELEGRAPHY - THE PULSE */}
          <div className="break-inside-avoid mb-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-cyan-500/50 rounded-xl min-h-[200px]"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">💓</span>
                <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">THE PULSE</h2>
              </div>
              <p className="text-[9px] text-gray-600 mb-3 leading-tight">
                Haptic telegraphy. Hold to vibrate every peer in the mesh. Instant, visceral communication.
              </p>
              <PulseButton />
            </motion.div>
          </div>

          {/* THE DROP - P2P FILE TRANSFER */}
          <div className="break-inside-avoid mb-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-purple-500/50 rounded-xl min-h-[250px]"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">📦</span>
                <h2 className="text-sm font-bold text-purple-400 uppercase tracking-wider">THE DROP</h2>
              </div>
              <p className="text-[9px] text-gray-600 mb-3 leading-tight">
                Digital backpack. Drag files here to stream to all peers. Serverless, ephemeral, sovereign. Max 10MB per file.
              </p>
              <DropZone />
            </motion.div>
          </div>

          {/* VERTEX STATUS */}
          <div className="break-inside-avoid mb-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-success/50 rounded-lg"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">△</span>
                <h2 className="text-sm font-bold text-green-400">VERTEX STATUS</h2>
              </div>
              <p className="text-[9px] text-gray-600 mb-2 leading-tight">
                Real-time pod health. Green=healthy, yellow=warning, red=critical. Each vertex is a connection point.
              </p>
              <div className="grid grid-cols-2 gap-1 text-xs">
                {[0, 1, 2, 3].map((i) => {
                  const vertex = vertices[i];
                  const state = vertex?.state || 'DORMANT';
                  return (
                    <div key={i} className="flex items-center justify-between p-1.5 bg-gray-900/50 rounded">
                      <span className="text-gray-400">N{i + 1}</span>
                      <span className={`font-bold ${
                        state === 'HEALTHY' ? 'text-green-400' :
                        state === 'WARNING' ? 'text-yellow-400' :
                        state === 'DEGRADED' || state === 'EMERGENCY' ? 'text-red-400' :
                        'text-gray-500'
                      }`}>
                        {state.slice(0, 3)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

        </div>
      </main>
    </div>
  );
}

/**
 * MISSION CARD - Compact, fits in grid
 */
function MissionCard({ 
  mission, 
  onComplete,
  isWeekly = false 
}: { 
  mission: any; 
  onComplete: () => void;
  isWeekly?: boolean;
}) {
  const getIcon = () => {
    switch (mission.type) {
      case 'MORNING_PULSE': return '🌅';
      case 'JITTERBUG': return '⚡';
      case 'SYNC': return '🔗';
      default: return '📋';
    }
  };

  const bgColor = isWeekly ? 'bg-purple-500/10' : 'bg-cyan-500/10';
  const borderColor = isWeekly ? 'border-purple-500/30' : 'border-cyan-500/30';
  const textColor = isWeekly ? 'text-purple-400' : 'text-cyan-400';
  const buttonColor = isWeekly ? 'bg-purple-600 hover:bg-purple-500' : 'bg-cyan-600 hover:bg-cyan-500';

  return (
    <div className={`p-2 ${bgColor} border ${borderColor} rounded flex items-center gap-2`}>
      <div className="text-lg flex-shrink-0">{getIcon()}</div>
      <div className="flex-1 min-w-0">
        <h3 className={`font-bold ${textColor} text-xs truncate`}>{mission.title}</h3>
        <p className="text-gray-400 text-[10px] truncate">{mission.description}</p>
      </div>
      <div className="flex-shrink-0 flex flex-col items-end gap-1">
        <span className={`font-mono text-[10px] font-bold ${textColor}`}>+{mission.reward}</span>
        <button
          onClick={onComplete}
          className={`px-2 py-0.5 ${buttonColor} rounded text-[10px] font-bold text-white`}
        >
          ✓
        </button>
      </div>
    </div>
  );
}
