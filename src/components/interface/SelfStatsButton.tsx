'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorldStore } from '@/lib/store/worldStore';
import { useGameStore } from '@/lib/store/gameStore';
import { useProgressStore } from '@/lib/store/progressStore';
import { useTotemStats } from '@/lib/sync/useTotemStats';

export function SelfStatsButton() {
  const [open, setOpen] = useState(false);
  const { totalHz, getCurrentWorld } = useWorldStore();
  const { rank, streakDays, rewardLog, leaderboard, achievements } = useGameStore();
  const { getAvailableHz } = useProgressStore();
  const totemStats = useTotemStats();

  const world = getCurrentWorld();
  const availableHz = useMemo(() => getAvailableHz(), [getAvailableHz]);
  const worldCount = useMemo(() => (world ? world.nodes.length : 0), [world]);

  return (
    <div className="relative pointer-events-auto">
      <button
        onClick={() => setOpen((v) => !v)}
        className="
          flex items-center gap-2 px-3 py-2
          bg-surface/90 backdrop-blur-xl
          border border-border-base rounded-full
          shadow-lg transition-all duration-200
          hover:border-primary hover:shadow-[0_0_16px_rgba(6,182,212,0.3)]
          text-xs text-text-main font-semibold
          focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-black
        "
        aria-label="Self stats"
        aria-expanded={open}
      >
        <span className="text-primary font-black tracking-[0.2em]">SELF</span>
        <span className="text-[11px] text-text-dim uppercase">Hz</span>
        <span className="font-mono text-primary">{totalHz}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="
              absolute left-0 bottom-12 w-72
              bg-surface/95 backdrop-blur-xl border border-border-base rounded-2xl
              shadow-2xl p-3 space-y-2
            "
          >
            <div className="flex items-center justify-between">
              <div className="text-[11px] text-text-dim uppercase tracking-[0.2em]">Mission Status</div>
              <div className="text-[11px] text-primary font-bold">{rank}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 rounded-xl bg-surface/70 border border-border-base">
                <div className="text-text-dim uppercase tracking-[0.15em] text-[10px]">Total Hz</div>
                <div className="text-primary font-mono text-lg">{totemStats.totalHz || totalHz}</div>
              </div>
              <div className="p-2 rounded-xl bg-surface/70 border border-border-base">
                <div className="text-text-dim uppercase tracking-[0.15em] text-[10px]">Available</div>
                <div className="text-cyan-400 font-mono text-lg">{availableHz}</div>
              </div>
              <div className="p-2 rounded-xl bg-surface/70 border border-border-base">
                <div className="text-text-dim uppercase tracking-[0.15em] text-[10px]">Streak</div>
                <div className="text-yellow-300 font-mono text-lg">{totemStats.streakDays || streakDays}d</div>
              </div>
              <div className="p-2 rounded-xl bg-surface/70 border border-border-base">
                <div className="text-text-dim uppercase tracking-[0.15em] text-[10px]">Peers</div>
                <div className="text-text-main font-mono text-lg">{totemStats.peerCount}</div>
              </div>
            </div>
            <div className="text-[10px] text-text-muted leading-tight">
              Quick view of your personal energy and mission streak. Tap anywhere outside to close.
            </div>
            <div className="border-t border-border-base pt-2">
              <div className="text-[11px] text-text-dim uppercase tracking-[0.2em] mb-1">Recent Reward</div>
              {rewardLog.length > 0 ? (
                <div className="text-[11px] text-text-main">
                  +{rewardLog[0].amount} Hz · {rewardLog[0].reason}
                </div>
              ) : (
                <div className="text-[11px] text-text-muted">No rewards yet.</div>
              )}
            </div>
            {leaderboard.length > 0 && (
              <div className="border-t border-border-base pt-2">
                <div className="text-[11px] text-text-dim uppercase tracking-[0.2em] mb-1">Leaderboard (local)</div>
                <div className="space-y-1 text-[11px] text-text-main">
                  {leaderboard.slice(0, 3).map((entry, idx) => (
                    <div key={entry.name} className="flex justify-between">
                      <span className="text-text-muted">{idx + 1}. {entry.name}</span>
                      <span className="font-mono text-primary">+{entry.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {achievements.length > 0 && (
              <div className="border-t border-border-base pt-2">
                <div className="text-[11px] text-text-dim uppercase tracking-[0.2em] mb-1">Achievements</div>
                <div className="space-y-1 text-[11px] text-text-main max-h-24 overflow-y-auto">
                  {achievements.slice(0, 3).map((ach) => (
                    <div key={ach.id} className="flex justify-between">
                      <span className="text-text-muted">{ach.title}</span>
                      <span className="font-mono text-primary">+{ach.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
