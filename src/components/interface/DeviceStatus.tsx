'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSceneStore } from '@/lib/store/sceneStore';
import { useWhisperStore } from '@/lib/store/whisperStore';
import { usePathname } from 'next/navigation';

export function DeviceStatus() {
  const [isOpen, setIsOpen] = useState(false);
  const [stats, setStats] = useState({
    voltage: 3.3,
    temp: 42,
    rssi: -45,
    uptime: 0,
    packets: 0,
  });
  const { isInside } = useSceneStore();
  const { togglePanel, unreadCount } = useWhisperStore();
  const pathname = usePathname();
  const isOnboarding = pathname?.startsWith('/genesis') ?? false;

  // Simulated Telemetry Loop
  useEffect(() => {
    if (!isInside) return;

    const interval = setInterval(() => {
      setStats(prev => ({
        voltage: 3.2 + Math.random() * 0.2,
        temp: 41 + Math.random() * 2,
        rssi: -45 + Math.floor(Math.random() * 10),
        uptime: prev.uptime + 1,
        packets: prev.packets + Math.floor(Math.random() * 5),
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [isInside]);

  return (
    <div className="flex flex-col items-end pointer-events-auto">
      {/* TRIGGER BUTTON */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="
          flex items-center gap-2 px-3 py-1.5
          bg-surface/90 backdrop-blur-xl
          border border-border-base rounded-full
          shadow-lg transition-all duration-200
          hover:border-primary hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]
          focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-black
        "
        aria-label="Device status"
        aria-expanded={isOpen}
      >
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-bold text-primary tracking-[0.2em]">PHENIX V1</span>
          <span className="text-[8px] font-mono text-text-muted">{isInside ? 'CONNECTED' : 'STANDBY'}</span>
        </div>
        <div className="relative flex items-center justify-center w-2.5 h-2.5">
          <span className={`absolute w-full h-full rounded-full opacity-75 animate-ping ${isInside ? 'bg-success' : 'bg-border-base'}`} />
          <span className={`relative w-2 h-2 rounded-full shadow-[0_0_8px_#22c55e] ${isInside ? 'bg-success' : 'bg-border-base'}`} />
        </div>
      </button>

      {/* WHISPER TOGGLE INLINE (hidden during onboarding) */}
      {!isOnboarding && (
        <button
          onClick={() => togglePanel()}
          className="mt-1 flex items-center gap-2 px-3 py-1.5 bg-cyan-900/70 hover:bg-cyan-700/80 text-cyan-100 text-[11px] font-semibold rounded-full border border-cyan-500/40 shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:ring-offset-2 focus:ring-offset-black"
          title="Open Whisper (ephemeral P2P)"
          aria-label="Open Whisper chat"
        >
          <span>COMM</span>
          {unreadCount > 0 && (
            <span className="relative flex">
              <span className="absolute inset-0 bg-red-500/40 rounded-full animate-ping" />
              <span className="relative w-2 h-2 bg-red-500 rounded-full" />
            </span>
          )}
        </button>
      )}

      {/* DROPDOWN STATS */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mt-2 p-3 w-48 bg-surface/95 backdrop-blur-xl border border-border-base rounded-xl shadow-2xl"
          >
            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-text-muted">
              
              <div className="flex flex-col">
                <span className="text-text-dim">VOLTAGE</span>
                <span className="text-primary">{stats.voltage.toFixed(2)}V</span>
              </div>
              <div className="flex flex-col">
                <span className="text-text-dim">CORE TEMP</span>
                <span className={stats.temp > 50 ? 'text-alert' : 'text-success'}>
                  {stats.temp.toFixed(1)}°C
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-text-dim">SIGNAL</span>
                <span className="text-text-main">{stats.rssi} dBm</span>
              </div>
              <div className="flex flex-col">
                <span className="text-text-dim">PACKETS</span>
                <span className="text-text-main">{stats.packets}</span>
              </div>

              <div className="col-span-2 border-t border-border-base mt-1 pt-1">
                <div className="flex justify-between">
                  <span className="text-text-dim uppercase tracking-wider text-[9px]">UPTIME</span>
                  <span className="text-text-main font-mono">
                    {new Date(stats.uptime * 1000).toISOString().substr(11, 8)}
                  </span>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

