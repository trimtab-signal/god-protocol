/**
 * GAME STATE TYPES - MISSION CONTROL
 * 
 * Defines the gamification layer for maintaining the K₄ social graph.
 * Translates "Civilizational Survival" into "High Score."
 */

/**
 * Resonance levels (voltage states)
 */
export type ResonanceLevel = 
  | 'DEAD'        // 0% - Floating Neutral, offline
  | 'CRITICAL'    // <40% - Warning klaxon
  | 'MEDIUM'      // 40-79% - Yellow, slight static
  | 'HIGH';       // >80% - Bright cyan, steady hum

/**
 * Rank progression
 */
export type Rank = 
  | 'SPARK'       // Lvl 0: Solo user (Vertex)
  | 'STABILIZER'  // Lvl 1: Member of full Tetrahedron (Pod)
  | 'WEAVER'      // Lvl 2: Connected to 4 other Pods (Cluster)
  | 'ARCHITECT';  // Lvl 3: Regional coordinator (Zone)

/**
 * Mission types
 */
export type MissionType = 
  | 'MORNING_PULSE'   // Daily check-in (6-10 AM)
  | 'JITTERBUG'       // Physical meetup (weekly)
  | 'SYNC'            // Pod synchronization
  | 'CRAFT';          // Module crafting

/**
 * Mission status
 */
export type MissionStatus = 
  | 'AVAILABLE'   // Can be completed
  | 'ACTIVE'      // In progress
  | 'COMPLETED'   // Finished
  | 'EXPIRED';    // Missed deadline

/**
 * Mission definition
 */
export interface Mission {
  id: string;
  type: MissionType;
  title: string;
  description: string;
  status: MissionStatus;
  reward: number; // Hz
  expiresAt?: Date;
  completedAt?: Date;
  requirements?: {
    minPeers?: number;
    location?: 'proximity' | 'anywhere';
    timeWindow?: { start: number; end: number }; // Hours (0-23)
  };
}

/**
 * Game state
 */
export interface GameState {
  /** Current voltage (0-100 Hz) */
  currentVoltage: number;
  
  /** Maximum voltage (can exceed 100 for surplus) */
  maxVoltage: number;
  
  /** Surplus resonance (over 100) */
  surplus: number;
  
  /** Decay rate (Hz per hour) */
  decayRate: number;
  
  /** Last activity timestamp */
  lastActivity: Date;
  
  /** Consecutive days of activity */
  streakDays: number;
  
  /** Current rank */
  rank: Rank;
  
  /** Total resonance earned (lifetime) */
  totalResonance: number;
  
  /** Active missions */
  missions: Mission[];
  
  /** Completed mission count */
  missionsCompleted: number;

  /** Reward log */
  rewardLog: RewardEntry[];

  /** Local leaderboard (top scores by name) */
  leaderboard: LeaderboardEntry[];

  /** Achievements earned */
  achievements: Achievement[];
}

export type AchievementType =
  | 'TUTORIAL'
  | 'DOCS'
  | 'MISSION'
  | 'PEER_REWARD'
  | 'SYNC'
  | 'STREAK';

export interface Achievement {
  id: string;
  type: AchievementType;
  title: string;
  description: string;
  amount: number;
  earnedAt: Date;
}

export interface RewardEntry {
  id: string;
  reason: string;
  recipient: string;
  amount: number;
  at: Date;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
}

/**
 * Level definitions
 */
export const LEVELS = {
  SPARK: {
    minPeers: 0,
    color: '#FFFFFF',
    description: 'Solo Vertex - The Spark',
  },
  STABILIZER: {
    minPeers: 3,
    color: '#00FFFF', // Cyan
    description: 'Full Pod - The Stabilizer',
  },
  WEAVER: {
    minPeers: 15,
    color: '#FF00FF', // Magenta
    description: 'Cluster Network - The Weaver',
  },
  ARCHITECT: {
    minPeers: 50,
    color: '#FFFF00', // Yellow
    description: 'Regional Zone - The Architect',
  },
} as const;

/**
 * Resonance thresholds
 */
export const RESONANCE_THRESHOLDS = {
  DEAD: 0,
  CRITICAL: 40,
  MEDIUM: 80,
  HIGH: 100,
} as const;

/**
 * Activity rewards
 */
export const ACTIVITY_REWARDS = {
  DAILY_PULSE: 15,      // Daily check-in
  PHYSICAL_MEETING: 100, // Weekly Jitterbug
  SYNC: 50,             // Pod synchronization
  STREAK_BONUS: 5,      // Per day in streak
  TUTORIAL: 30,
  DOCS_READ: 10,
  PEER_REWARD: 20,
  MISSION_COMPLETE: 25,
} as const;

/**
 * Decay constants
 */
export const DECAY = {
  RATE_PER_HOUR: 10 / 24, // 10 Hz per 24 hours = ~0.417 Hz/hour
  CHECK_INTERVAL_MS: 60000, // Check every minute
} as const;

/**
 * Get resonance level from voltage
 */
export function getResonanceLevel(voltage: number): ResonanceLevel {
  if (voltage === 0) return 'DEAD';
  if (voltage < RESONANCE_THRESHOLDS.CRITICAL) return 'CRITICAL';
  if (voltage < RESONANCE_THRESHOLDS.MEDIUM) return 'MEDIUM';
  return 'HIGH';
}

/**
 * Calculate rank from peer count
 */
export function calculateRank(peerCount: number): Rank {
  if (peerCount >= LEVELS.ARCHITECT.minPeers) return 'ARCHITECT';
  if (peerCount >= LEVELS.WEAVER.minPeers) return 'WEAVER';
  if (peerCount >= LEVELS.STABILIZER.minPeers) return 'STABILIZER';
  return 'SPARK';
}

/**
 * Check if mission is in time window
 */
export function isInTimeWindow(mission: Mission): boolean {
  if (!mission.requirements?.timeWindow) return true;
  
  const now = new Date();
  const currentHour = now.getHours();
  const { start, end } = mission.requirements.timeWindow;
  
  if (start <= end) {
    return currentHour >= start && currentHour <= end;
  } else {
    // Handles overnight windows (e.g., 22-6)
    return currentHour >= start || currentHour <= end;
  }
}

