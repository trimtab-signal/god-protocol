/**
 * GAME STORE - MISSION CONTROL STATE
 * 
 * Manages gamification state: resonance, voltage, missions, ranks.
 */

import { create } from 'zustand';
import type { GameState, Mission, Rank, ResonanceLevel, RewardEntry, Achievement } from '../types/game';
import {
  getResonanceLevel,
  calculateRank,
  ACTIVITY_REWARDS,
  DECAY,
} from '../types/game';
import { useOnboardingStore } from './onboardingStore';

const initialState: GameState = {
  currentVoltage: 50, // Start at 50%
  maxVoltage: 100,
  surplus: 0,
  decayRate: DECAY.RATE_PER_HOUR,
  lastActivity: new Date(),
  streakDays: 0,
  rank: 'SPARK',
  totalResonance: 0,
  missions: [],
  missionsCompleted: 0,
  rewardLog: [],
  leaderboard: [],
  achievements: [],
};

export const useGameStore = create<GameState & {
  // Actions
  initialize: () => void;
  updateVoltage: (voltage: number) => void;
  addResonance: (amount: number) => void;
  completeMission: (missionId: string) => void;
  startDecayLoop: () => void;
  stopDecayLoop: () => void;
  checkIn: () => void;
  syncPod: () => void;
  getResonanceLevel: () => ResonanceLevel;
  getRank: () => Rank;
  createMorningPulseMission: () => Mission | null;
  createJitterbugMission: () => Mission | null;
  rewardTutorial: () => void;
  rewardDocRead: () => void;
  rewardPeer: (name: string, amount?: number) => void;
  rewardLeaderboard: (name: string, amount: number) => void;
}>((set, get) => ({
  ...initialState,
  
  initialize: () => {
    // Load from localStorage
    const saved = localStorage.getItem('god-game-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        set({
          ...initialState,
          ...parsed,
          lastActivity: parsed.lastActivity ? new Date(parsed.lastActivity) : new Date(),
          missions: (parsed.missions || []).map((m: any) => ({
            ...m,
            expiresAt: m.expiresAt ? new Date(m.expiresAt) : undefined,
            completedAt: m.completedAt ? new Date(m.completedAt) : undefined,
          })),
          rewardLog: (parsed.rewardLog || []).map((r: any) => ({ ...r, at: new Date(r.at) })),
          achievements: (parsed.achievements || []).map((a: any) => ({ ...a, earnedAt: new Date(a.earnedAt) })),
          leaderboard: parsed.leaderboard || [],
        });
      } catch (error) {
        console.error('Failed to load game state:', error);
      }
    }
    
    // Initialize missions
    get().createMorningPulseMission();
    get().createJitterbugMission();
    
    // Start decay loop
    get().startDecayLoop();
  },
  
  updateVoltage: (voltage) => {
    const clamped = Math.max(0, Math.min(voltage, get().maxVoltage));
    const surplus = voltage > get().maxVoltage ? voltage - get().maxVoltage : 0;
    
    set({
      currentVoltage: clamped,
      surplus,
    });
    
    // Save to localStorage
    localStorage.setItem('god-game-state', JSON.stringify(get()));
  },
  
  addResonance: (amount) => {
    const current = get().currentVoltage;
    const newVoltage = current + amount;
    const streakBonus = get().streakDays > 0 ? ACTIVITY_REWARDS.STREAK_BONUS : 0;
    const total = newVoltage + streakBonus;
    
    get().updateVoltage(total);
    
    set({
      totalResonance: get().totalResonance + amount + streakBonus,
      lastActivity: new Date(),
      streakDays: get().streakDays + 1,
    });
    
    // Update rank based on peers
    const { peers } = useOnboardingStore.getState();
    const peerCount = peers.length;
    const newRank = calculateRank(peerCount);
    set({ rank: newRank });
    
    // Save state
    localStorage.setItem('god-game-state', JSON.stringify(get()));
  },
  
  completeMission: (missionId) => {
    const mission = get().missions.find(m => m.id === missionId);
    if (!mission || mission.status === 'COMPLETED') return;
    
    // Add reward
    get().addResonance(mission.reward);
    
    // Update mission
    const updatedMissions = get().missions.map(m =>
      m.id === missionId
        ? { ...m, status: 'COMPLETED' as const, completedAt: new Date() }
        : m
    );
    
    set({
      missions: updatedMissions,
      missionsCompleted: get().missionsCompleted + 1,
    });
    
    // Save state
    localStorage.setItem('god-game-state', JSON.stringify(get()));
  },

  rewardLeaderboard: (name, amount) => {
    const updated = [...get().leaderboard];
    const existing = updated.find((e) => e.name === name);
    if (existing) {
      existing.score += amount;
    } else {
      updated.push({ name, score: amount });
    }
    updated.sort((a, b) => b.score - a.score);
    set({ leaderboard: updated.slice(0, 10) });
  },

  rewardTutorial: () => {
    const amount = ACTIVITY_REWARDS.TUTORIAL;
    get().addResonance(amount);
    const entry: RewardEntry = {
      id: `reward-tutorial-${Date.now()}`,
      reason: 'Tutorial complete',
      recipient: 'self',
      amount,
      at: new Date(),
    };
    const achievement: Achievement = {
      id: `ach-tutorial-${Date.now()}`,
      type: 'TUTORIAL',
      title: 'Tutorial Complete',
      description: 'Finished the onboarding tutorial',
      amount,
      earnedAt: new Date(),
    };
    set({
      rewardLog: [entry, ...get().rewardLog].slice(0, 50),
      achievements: [achievement, ...get().achievements].slice(0, 50),
    });
    get().rewardLeaderboard('You', amount);
    localStorage.setItem('god-game-state', JSON.stringify(get()));
  },

  rewardDocRead: () => {
    const amount = ACTIVITY_REWARDS.DOCS_READ;
    get().addResonance(amount);
    const entry: RewardEntry = {
      id: `reward-docs-${Date.now()}`,
      reason: 'Docs read',
      recipient: 'self',
      amount,
      at: new Date(),
    };
    set({
      rewardLog: [entry, ...get().rewardLog].slice(0, 50),
    });
    get().rewardLeaderboard('You', amount);
    localStorage.setItem('god-game-state', JSON.stringify(get()));
  },

  rewardPeer: (name: string, amount = ACTIVITY_REWARDS.PEER_REWARD) => {
    get().addResonance(amount);
    const entry: RewardEntry = {
      id: `reward-peer-${Date.now()}`,
      reason: `Rewarded ${name}`,
      recipient: name,
      amount,
      at: new Date(),
    };
    set({
      rewardLog: [entry, ...get().rewardLog].slice(0, 50),
    });
    get().rewardLeaderboard(name, amount);
    localStorage.setItem('god-game-state', JSON.stringify(get()));
  },
  
  startDecayLoop: () => {
    // Clear existing interval if any
    get().stopDecayLoop();
    
    const interval = setInterval(() => {
      const { currentVoltage, lastActivity, decayRate } = get();
      
      // Calculate hours since last activity
      const hoursSinceActivity = (Date.now() - lastActivity.getTime()) / (1000 * 60 * 60);
      
      // Apply decay
      const decayAmount = hoursSinceActivity * decayRate;
      const newVoltage = Math.max(0, currentVoltage - decayAmount);
      
      if (newVoltage !== currentVoltage) {
        get().updateVoltage(newVoltage);
      }
      
      // Check for streak break
      if (hoursSinceActivity > 24) {
        set({ streakDays: 0 });
      }
    }, DECAY.CHECK_INTERVAL_MS);
    
    // Store interval ID for cleanup
    (get() as any).__decayInterval = interval;
  },
  
  stopDecayLoop: () => {
    const interval = (get() as any).__decayInterval;
    if (interval) {
      clearInterval(interval);
      (get() as any).__decayInterval = null;
    }
  },
  
  checkIn: () => {
    // Daily pulse check-in
    get().addResonance(ACTIVITY_REWARDS.DAILY_PULSE);
    
    // Complete morning pulse mission if available
    const morningMission = get().missions.find(
      m => m.type === 'MORNING_PULSE' && m.status === 'AVAILABLE'
    );
    if (morningMission) {
      get().completeMission(morningMission.id);
    }
  },
  
  syncPod: () => {
    // Physical meeting sync (Jitterbug)
    get().addResonance(ACTIVITY_REWARDS.PHYSICAL_MEETING);
    
    // Complete jitterbug mission if available
    const jitterbugMission = get().missions.find(
      m => m.type === 'JITTERBUG' && m.status === 'AVAILABLE'
    );
    if (jitterbugMission) {
      get().completeMission(jitterbugMission.id);
    }
  },
  
  getResonanceLevel: () => {
    return getResonanceLevel(get().currentVoltage);
  },
  
  getRank: () => {
    return get().rank;
  },
  
  createMorningPulseMission: () => {
    const now = new Date();
    const hour = now.getHours();
    
    // Only create if in time window (6-10 AM) or not created today
    const existing = get().missions.find(
      m => m.type === 'MORNING_PULSE' && 
      m.completedAt && 
      m.completedAt.toDateString() === now.toDateString()
    );
    
    if (existing) return null;
    
    const mission: Mission = {
      id: `mission-morning-${Date.now()}`,
      type: 'MORNING_PULSE',
      title: 'The Morning Pulse',
      description: 'Stabilize the system with a daily check-in',
      status: (hour >= 6 && hour <= 10) ? 'AVAILABLE' : 'EXPIRED',
      reward: ACTIVITY_REWARDS.DAILY_PULSE,
      requirements: {
        timeWindow: { start: 6, end: 10 },
      },
      expiresAt: new Date(now.setHours(10, 59, 59, 999)),
    };
    
    set({
      missions: [...get().missions.filter(m => m.type !== 'MORNING_PULSE' || m.status === 'COMPLETED'), mission],
    });
    
    return mission;
  },
  
  createJitterbugMission: () => {
    const now = new Date();
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    // Check if completed in last 7 days
    const recent = get().missions.find(
      m => m.type === 'JITTERBUG' && 
      m.completedAt && 
      m.completedAt > lastWeek
    );
    
    if (recent) return null;
    
    const mission: Mission = {
      id: `mission-jitterbug-${Date.now()}`,
      type: 'JITTERBUG',
      title: 'The Jitterbug',
      description: 'Physical meetup with your Pod (3+ members)',
      status: 'AVAILABLE',
      reward: ACTIVITY_REWARDS.PHYSICAL_MEETING,
      requirements: {
        minPeers: 3,
        location: 'proximity',
      },
    };
    
    set({
      missions: [...get().missions.filter(m => m.type !== 'JITTERBUG' || m.status === 'COMPLETED'), mission],
    });
    
    return mission;
  },
}));

