import { create } from 'zustand';
import { totem } from '@/lib/sync/p2p-sync';
import { useUserStore } from './userStore';

interface SignalState {
  incomingPulse: number; // 0 = none, 1 = max
  sendPulse: (intensity: number) => void;
}

export const useSignalStore = create<SignalState>((set, get) => {
  // Only initialize observer in browser context
  if (typeof window !== 'undefined') {
    const signalArray = totem.getSignals();
    const localClientId = String(totem.doc.clientID);

    // Listen for incoming pulses
    const observer = () => {
      const signals = signalArray.toArray();
      if (signals.length === 0) return;

      const latest = signals[signals.length - 1];
      if (!latest) return;

      // Ignore own signals (by client ID or userId)
      const { userId } = useUserStore.getState();
      if (latest.senderId === localClientId || latest.senderId === userId) return;

      // Check if it's a recent signal (within last 2 seconds)
      const age = Date.now() - latest.timestamp;
      if (age > 2000) return;

      // Trigger physical feedback
      // 1. Browser Vibration API
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        const duration = Math.round(200 * latest.intensity);
        navigator.vibrate(duration);
      }

      // 2. Visual state (triggers ripple effect)
      set({ incomingPulse: latest.intensity });

      // Auto-reset visual after animation
      setTimeout(() => set({ incomingPulse: 0 }), 500);
    };

    signalArray.observe(observer);
  }

  return {
    incomingPulse: 0,

    sendPulse: (intensity: number) => {
      const signalArray = totem.getSignals();
      const localClientId = String(totem.doc.clientID);

      // Clean up old signals to keep RAM light (keep last 5)
      if (signalArray.length > 10) {
        signalArray.delete(0, signalArray.length - 5);
      }

      // Get user info for sender ID
      const { userId } = useUserStore.getState();
      const senderId = userId || localClientId;

      signalArray.push([
        {
          senderId,
          type: 'ATTENTION',
          intensity: Math.max(0, Math.min(1, intensity)), // Clamp 0-1
          timestamp: Date.now(),
        },
      ]);
    },
  };
});
