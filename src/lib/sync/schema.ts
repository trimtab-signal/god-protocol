import * as Y from 'yjs';

/**
 * Totem Sync Schema Definition
 * Version: 1.0.0
 *
 * Defines the shared CRDT-backed state for the G.O.D. Protocol.
 * Aligns with Article V (Abdication): no centralized/admin fields.
 */

// --- TYPES ---

export type MissionStatus = 'AVAILABLE' | 'ACTIVE' | 'COMPLETED';
export type ConnectionType = 'BLE' | 'QR' | 'MANUAL';

export interface SyncState {
  status: 'idle' | 'connecting' | 'connected' | 'error';
  mode: ConnectionType | null;
  rssi?: number;
  peerCount: number;
  errorMessage?: string;
}

// Ephemeral mesh chat message (RAM-only; never persisted intentionally)
export type WhisperMessage = {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
};

// Haptic telegraphy signal (ephemeral, high-frequency, RAM-only)
export type PulseSignal = {
  senderId: string;
  type: 'HEARTBEAT' | 'ATTENTION' | 'SOS';
  intensity: number; // 0.0 to 1.0
  timestamp: number;
};

// P2P file transfer packet (chunked binary data, RAM-only)
export type FilePacket = {
  id: string;          // UUID - same for all chunks of one file
  senderId: string;
  name: string;
  size: number;
  type: string;
  data: Uint8Array;    // The raw binary chunk
  chunkIndex: number;
  totalChunks: number;
  timestamp: number;
};

// Metadata describing how a peer joined the mesh (universal, hardware-agnostic).
export interface PeerMetadata {
  id: string; // Yjs clientID as string
  name: string; // e.g., "Operator", "Artisan"
  connectionType: ConnectionType;
  hardware: string; // e.g., "Phenix V1", "Browser", "Meshtastic"
  joinedAt: number; // ms epoch
  lastSeen: number; // ms epoch
}

export interface Mission {
  id: string;
  title: string;
  status: MissionStatus;
  reward_hz: number;
  description: string;
  type: 'MORNING_PULSE' | 'JITTERBUG' | 'SYNC';
  expires_at?: number; // Unix timestamp (ms)
}

export interface NetworkStats {
  voltage: number;
  max_voltage: number;
  total_hz: number;
  streak_days: number;
}

// --- SCHEMA INITIALIZATION ---

export const initSchema = (doc: Y.Doc) => {
  /**
   * 1. Network Stats (Map)
   * Key-value store for global counters. LWW semantics.
   */
  const stats = doc.getMap<number>('stats');

  /**
   * 2. Mission Log (Array)
   * Append-preferred mission list. Order preserved via CRDT ordering.
   */
  const missions = doc.getArray<Mission>('missions');

  /**
   * 3. Topology State (Map)
   * Tracks active nodes in the K4 mesh for visualization.
   */
  const topology = doc.getMap<PeerMetadata>('topology');

  /**
   * 4. Presence (Map)
   * Ephemeral online status (not intended for persistence).
   */
  const presence = doc.getMap<string>('presence');

  /**
   * 5. Sync State (Map)
   * Tracks connection status across tiers (BLE/QR/Manual).
   */
  const syncState = doc.getMap<any>('sync_state');

  /**
   * 6. Whisper Log (Array)
   * Ephemeral chat feed. Stored in-memory and shared via Yjs; not persisted.
   */
  const whisperLog = doc.getArray<WhisperMessage>('whisper-log');

  /**
   * 7. Pulse Signals (Array)
   * High-frequency haptic telegraphy. Auto-pruned to keep RAM light.
   */
  const signals = doc.getArray<PulseSignal>('signals');

  /**
   * 8. File Transfer (Array)
   * Chunked binary file transfers. Ephemeral, RAM-only.
   */
  const fileTransfer = doc.getArray<FilePacket>('file-transfer');

  return { stats, missions, topology, presence, syncState, whisperLog, signals, fileTransfer };
};

// --- HELPER: INITIAL SEED ---

/**
 * Populate baseline values on a fresh document.
 * Safe to call repeatedly; only fills missing keys.
 */
export const seedDefaults = (doc: Y.Doc) => {
  const { stats } = initSchema(doc);

  doc.transact(() => {
    if (!stats.has('voltage')) stats.set('voltage', 0);
    if (!stats.has('max_voltage')) stats.set('max_voltage', 100);
    if (!stats.has('total_hz')) stats.set('total_hz', 0);
    if (!stats.has('streak_days')) stats.set('streak_days', 0);
  });
};


