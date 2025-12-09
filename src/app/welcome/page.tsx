'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore, UserRole } from '@/lib/store/appStore';

const steps = [
  {
    title: 'Welcome to Your Operating System',
    body: 'A new way to coordinate with your crew. Private, local, and simple.',
    cta: 'Get Started',
  },
  {
    title: 'Work Together, Stay Sovereign',
    body: `Share tasks, track progress, and stay coordinated without a company watching you. Everything syncs directly between your devices. No cloud. No tracking. No subscriptions.`,
    cta: 'Tell Me More',
  },
  {
    title: 'Three Simple Concepts',
    cards: [
      { icon: '⚡', title: 'Hz (Energy)', text: 'Earn Hz by completing missions. More Hz = more momentum.' },
      { icon: '🎯', title: 'Missions', text: 'Shared tasks. Anyone can create them. Everyone benefits.' },
      { icon: '🔗', title: 'Sync', text: 'Connect via Totem, QR, or manual entry. No servers.' },
    ],
    cta: 'Let’s Set Up',
  },
];

export default function WelcomePage() {
  const router = useRouter();
  const { hasCompletedWelcome, completeWelcome, setUserInfo, userName, userRole } = useAppStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(userName || '');
  const [role, setRole] = useState<UserRole>(userRole || 'OPERATOR');

  const goNext = () => setStep((s) => Math.min(s + 1, steps.length));
  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const finish = (startTutorial: boolean) => {
    setUserInfo(name.trim() || 'Operator-1', role);
    completeWelcome();
    router.replace(startTutorial ? '/dashboard' : '/home');
  };

  const atNameStep = step >= steps.length;

  return (
    <div className="min-h-screen bg-void text-text-main flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-surface/70 border border-border-base rounded-2xl backdrop-blur-xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <div className="text-xs uppercase tracking-[0.3em] text-text-muted">
            Friendly Welcome
          </div>
          <div className="text-xs text-text-dim">
            Step {Math.min(step + 1, steps.length + 1)} of {steps.length + 1}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {!atNameStep ? (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <h1 className="text-2xl md:text-3xl font-black">{steps[step].title}</h1>
              <p className="text-sm text-text-muted leading-relaxed">{steps[step].body}</p>

              {steps[step].cards && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {steps[step].cards!.map((card) => (
                    <div key={card.title} className="p-3 rounded-xl border border-border-base bg-surface/80">
                      <div className="text-2xl mb-2">{card.icon}</div>
                      <div className="text-sm font-bold mb-1">{card.title}</div>
                      <div className="text-xs text-text-muted">{card.text}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={goBack}
                  disabled={step === 0}
                  className="text-xs text-text-muted hover:text-text-main disabled:opacity-40"
                >
                  Back
                </button>
                <button
                  onClick={goNext}
                  className="px-4 py-2 rounded-lg bg-primary/20 border border-primary/50 text-primary text-sm font-bold hover:bg-primary/30 transition"
                >
                  {steps[step].cta}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="name-role"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <h1 className="text-2xl md:text-3xl font-black">What should we call you?</h1>
              <p className="text-sm text-text-muted">
                This is how you will appear to your crew. Pick a role that fits you.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-text-dim mb-1">Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Operator-1"
                    className="w-full px-3 py-2 rounded-lg bg-void border border-border-base text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-text-dim mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-lg bg-void border border-border-base text-sm"
                  >
                    <option value="OPERATOR">Operator</option>
                    <option value="ARTIFICER">Artificer</option>
                    <option value="ARCHITECT">Architect</option>
                    <option value="SPECTATOR">Spectator</option>
                  </select>
                  <p className="text-[11px] text-text-muted mt-1">
                    Operator: generalist; Artificer: builder; Architect: planner; Spectator: observer.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-end pt-2">
                <button
                  onClick={() => finish(false)}
                  disabled={!hasCompletedWelcome && false}
                  className="px-4 py-2 rounded-lg border border-border-base text-xs text-text-muted hover:text-text-main disabled:opacity-40"
                >
                  Skip for now
                </button>
                <button
                  onClick={() => finish(true)}
                  className="px-4 py-2 rounded-lg bg-primary/20 border border-primary/50 text-primary text-sm font-bold hover:bg-primary/30 transition"
                >
                  Start tutorial
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
