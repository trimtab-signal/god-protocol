'use client';

import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store/appStore';
import { useGameStore } from '@/lib/store/gameStore';

export default function SettingsPage() {
  const router = useRouter();
  const {
    tutorialEnabled,
    toggleTutorial,
    resetTutorial,
    userName,
    userRole,
    setUserInfo,
    showHoverCards,
    toggleHoverCards,
    zoomStep,
    hudScale,
    setZoomStep,
    setHudScale,
  } = useAppStore();
  const { rewardTutorial, rewardDocRead, rewardPeer } = useGameStore();

  return (
    <div className="min-h-screen bg-transparent text-text-main p-6">
      <div className="max-w-5xl mx-auto space-y-6 bg-surface/40 backdrop-blur-2xl border border-border-base/60 rounded-2xl p-6 shadow-2xl">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-text-muted">Settings</p>
            <h1 className="text-3xl font-black">Preferences & Controls</h1>
            <p className="text-sm text-text-muted">Tweak tutorial, identity, overlays, and rewards.</p>
          </div>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 rounded-lg bg-surface/70 border border-border-base text-sm hover:bg-surface-dim"
          >
            Back
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="p-4 rounded-xl border border-border-base bg-surface/60 backdrop-blur-md space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">Tutorial</h2>
                <p className="text-xs text-text-muted">Display the guided tour and replay anytime.</p>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={tutorialEnabled}
                  onChange={(e) => toggleTutorial(e.target.checked)}
                />
                <span>{tutorialEnabled ? 'Enabled' : 'Disabled'}</span>
              </label>
            </div>
            <button
              onClick={() => resetTutorial()}
              className="px-3 py-2 rounded-lg border border-border-base text-xs hover:bg-surface-dim"
            >
              Replay Tutorial
            </button>
          </section>

          <section className="p-4 rounded-xl border border-border-base bg-surface/60 backdrop-blur-md space-y-3">
            <h2 className="text-lg font-bold">Identity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-text-dim mb-1">Name</label>
                <input
                  defaultValue={userName}
                  onBlur={(e) => setUserInfo(e.target.value || userName, userRole)}
                  className="w-full px-3 py-2 rounded-lg bg-void/70 border border-border-base text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-text-dim mb-1">Role</label>
                <select
                  defaultValue={userRole}
                  onChange={(e) => setUserInfo(userName, e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-void/70 border border-border-base text-sm"
                >
                  <option value="OPERATOR">Operator</option>
                  <option value="ARTIFICER">Artificer</option>
                  <option value="ARCHITECT">Architect</option>
                  <option value="SPECTATOR">Spectator</option>
                </select>
              </div>
            </div>
          </section>

          <section className="p-4 rounded-xl border border-border-base bg-surface/60 backdrop-blur-md space-y-3">
            <h2 className="text-lg font-bold">Interface</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Hover Cards</p>
                <p className="text-xs text-text-muted">Show descriptive hover tooltips across the app.</p>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={showHoverCards}
                  onChange={(e) => toggleHoverCards(e.target.checked)}
                />
                <span>{showHoverCards ? 'On' : 'Off'}</span>
              </label>
            </div>
            <div className="text-[11px] text-text-muted">
              Turn off if you want a minimalist view without overlays.
            </div>
          </section>

          <section className="p-4 rounded-xl border border-border-base bg-surface/60 backdrop-blur-md space-y-3">
            <h2 className="text-lg font-bold">HUD & Camera</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Zoom Step</p>
                  <p className="text-xs text-text-muted">How much each zoom action changes distance.</p>
                </div>
                <input
                  type="number"
                  min={0.05}
                  max={2}
                  step={0.05}
                  defaultValue={zoomStep}
                  onBlur={(e) => setZoomStep(parseFloat(e.target.value) || zoomStep)}
                  className="w-24 px-2 py-1 rounded bg-void/70 border border-border-base text-sm text-right"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">HUD Scale</p>
                  <p className="text-xs text-text-muted">Resize corner HUD elements.</p>
                </div>
                <input
                  type="number"
                  min={0.6}
                  max={1.6}
                  step={0.05}
                  defaultValue={hudScale}
                  onBlur={(e) => setHudScale(parseFloat(e.target.value) || hudScale)}
                  className="w-24 px-2 py-1 rounded bg-void/70 border border-border-base text-sm text-right"
                />
              </div>
            </div>
          </section>

          <section className="p-4 rounded-xl border border-border-base bg-surface/60 backdrop-blur-md space-y-3">
            <h2 className="text-lg font-bold">Rewards & Fun</h2>
            <p className="text-xs text-text-muted">Instantly test rewards and leaderboards.</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => rewardTutorial()}
                className="px-3 py-2 rounded-lg bg-primary/20 border border-primary/40 text-primary text-xs font-bold hover:bg-primary/30"
              >
                Grant Tutorial Reward
              </button>
              <button
                onClick={() => rewardDocRead()}
                className="px-3 py-2 rounded-lg bg-cyan-600/20 border border-cyan-500/40 text-cyan-400 text-xs font-bold hover:bg-cyan-600/30"
              >
                Grant Docs Reward
              </button>
              <button
                onClick={() => rewardPeer('Crew Mate')}
                className="px-3 py-2 rounded-lg bg-green-600/20 border border-green-500/40 text-green-400 text-xs font-bold hover:bg-green-600/30"
              >
                Reward a Peer
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}


