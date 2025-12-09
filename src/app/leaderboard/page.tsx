'use client';

import { useMemo } from 'react';
import { useGameStore } from '@/lib/store/gameStore';

export default function LeaderboardPage() {
  const { leaderboard, rewardLog, achievements } = useGameStore();

  const recent = useMemo(() => rewardLog.slice(0, 10), [rewardLog]);
  const earned = useMemo(() => achievements.slice(0, 10), [achievements]);

  return (
    <div className="min-h-screen bg-transparent text-text-main p-6">
      <div className="max-w-4xl mx-auto space-y-6 bg-surface/40 backdrop-blur-2xl border border-border-base/60 rounded-2xl p-6 shadow-2xl">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-text-muted">Leaderboard</p>
          <h1 className="text-3xl font-black">Crew High Scores</h1>
          <p className="text-sm text-text-muted">Top local scores, recent rewards, and achievements.</p>
        </div>

        <section className="p-4 rounded-xl border border-border-base bg-surface/60 backdrop-blur-md space-y-2">
          <h2 className="text-lg font-bold">Top Scores</h2>
          {leaderboard.length === 0 ? (
            <p className="text-sm text-text-muted">No scores yet. Earn rewards to appear here.</p>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((entry, idx) => (
                <div key={entry.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-text-muted w-6 text-right">{idx + 1}.</span>
                    <span className="font-semibold">{entry.name}</span>
                  </div>
                  <span className="font-mono text-primary">+{entry.score} Hz</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="p-4 rounded-xl border border-border-base bg-surface/60 backdrop-blur-md space-y-2">
          <h2 className="text-lg font-bold">Recent Rewards</h2>
          {recent.length === 0 ? (
            <p className="text-sm text-text-muted">No rewards logged yet.</p>
          ) : (
            <div className="space-y-2">
              {recent.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-sm">
                  <div className="flex flex-col">
                    <span className="font-semibold">{r.reason}</span>
                    <span className="text-[11px] text-text-muted">To: {r.recipient}</span>
                  </div>
                  <span className="font-mono text-primary">+{r.amount} Hz</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="p-4 rounded-xl border border-border-base bg-surface/60 backdrop-blur-md space-y-2">
          <h2 className="text-lg font-bold">Recent Achievements</h2>
          {earned.length === 0 ? (
            <p className="text-sm text-text-muted">No achievements yet.</p>
          ) : (
            <div className="space-y-2">
              {earned.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-sm">
                  <div className="flex flex-col">
                    <span className="font-semibold">{a.title}</span>
                    <span className="text-[11px] text-text-muted">{a.description}</span>
                  </div>
                  <span className="font-mono text-primary">+{a.amount} Hz</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}


