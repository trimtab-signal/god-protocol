import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { initSchema, seedDefaults, PeerMetadata, ConnectionType, WhisperMessage, PulseSignal, FilePacket } from './schema';
import { useUserStore } from '../store/userStore';

type IndexeddbPersistence = typeof import('y-indexeddb').IndexeddbPersistence;

const isBrowser = typeof window !== 'undefined';

// Local-only signaling for Article I privacy (no cloud dependency).
// You can override via NEXT_PUBLIC_SIGNALING_URLS (comma-separated), but they must be local/private.
const envSignaling = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SIGNALING_URLS) || '';
export const LOCAL_SIGNALING = envSignaling
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .concat(['ws://127.0.0.1:4444', 'ws://localhost:4444']);

/**
 * P2P Sync Manager
 * Orchestrates the WebRTC mesh and local persistence.
 * Enforces Article I (Privacy) and Article II (K4 Topology).
 */
export class P2PSyncManager {
  public readonly doc: Y.Doc;
  public provider: WebrtcProvider | null = null;
  public persistence: InstanceType<IndexeddbPersistence> | null = null;

  private isConnected = false;
  private readonly k4Limit = 4;
  private readonly dbName = 'god-protocol-db';
  private listeners: Record<string, Array<(value: any) => void>> = {};

  constructor() {
    this.doc = new Y.Doc();

    // Pre-create shared maps/arrays so observers can subscribe immediately.
    initSchema(this.doc);

    if (isBrowser) {
      void this.setupPersistence();
    }
  }

  /**
   * Initialize IndexedDB persistence (Article V: user-owned storage).
   * Deferred to the browser to avoid SSR issues.
   */
  private async setupPersistence() {
    const { IndexeddbPersistence } = await import('y-indexeddb');
    this.persistence = new IndexeddbPersistence(this.dbName, this.doc);

    this.persistence.on('synced', () => {
      console.log('[Totem] Local database loaded');
      if (this.doc.getMap('stats').size === 0) {
        seedDefaults(this.doc);
      }
    });
  }

/**
 * Join the mesh using a room secret (obtained from Phenix/QR).
 * Article I: strictly local signaling (no cloud/STUN/TURN).
 */
  public async joinMesh(roomSecret: string, options?: { signaling?: string[]; password?: string }): Promise<void> {
    if (!isBrowser) {
      throw new Error('Totem P2P mesh can only start in a browser context');
    }

    if (this.provider) {
      return; // Already connected/connecting
    }

  const signaling = options?.signaling ?? LOCAL_SIGNALING;
    const password = options?.password ?? roomSecret;

  // Enforce local-only signaling to remain cloudless (Article I).
  if (signaling.some((url) => !this.isLocalSignaling(url))) {
    throw new Error('Cloud signaling forbidden: only localhost/private LAN signaling is allowed');
  }

    console.log('[Totem] Initiating link...');

    return await new Promise<void>((resolve, reject) => {
      let settled = false;

      const provider = new WebrtcProvider(roomSecret, this.doc, {
        signaling,
        password,
        maxConns: this.k4Limit, // Article II: hard K4 cap
        filterBcConns: true,
      });
      this.provider = provider;

      provider.on('status', (event: { status: string }) => {
        console.log(`[Totem] Status: ${event.status}`);
        this.isConnected = event.status === 'connected';
        this.emit('connection-change', this.isConnected);
        if (event.status === 'connected' && !settled) {
          settled = true;
          resolve();
        }
      });

      provider.on('peers', (event: { added: string[]; removed: string[]; webrtcPeers: Map<string, unknown> }) => {
        const peerCount = event.webrtcPeers?.size ?? 0;
        console.log(`[Totem] Peers: ${peerCount}/${this.k4Limit}`);

        if (peerCount > this.k4Limit && !settled) {
          const err = new Error('K4 topology full (4/4 peers)');
          console.error('[Totem] CONSTITUTIONAL_VIOLATION:', err.message);
          this.emit('topology-violation', err.message);
          settled = true;
          try {
            provider.disconnect();
          } catch {
            /* ignore */
          }
          reject(err);
        }
      });
    });
  }

  /**
   * Disconnect and clear provider references.
   */
  public disconnect() {
    if (this.provider) {
      this.provider.disconnect();
      this.provider.destroy();
      this.provider = null;
    }
    this.isConnected = false;
    console.log('[Totem] Disconnected');
  }

  // --- Accessors ---

  public get connected() {
    return this.isConnected;
  }

  public get stats() {
    return this.doc.getMap<number>('stats');
  }

  public get missions() {
    return this.doc.getArray('missions');
  }

  public get topology() {
    return this.doc.getMap('topology');
  }

  public get presence() {
    return this.doc.getMap('presence');
  }

  public getChatLog(): Y.Array<WhisperMessage> {
    return this.doc.getArray<WhisperMessage>('whisper-log');
  }

  public getSignals(): Y.Array<PulseSignal> {
    return this.doc.getArray<PulseSignal>('signals');
  }

  public getFileTransfer(): Y.Array<FilePacket> {
    return this.doc.getArray<FilePacket>('file-transfer');
  }

  /**
   * Announce self into topology map with metadata.
   */
  public announceSelf(connectionType: ConnectionType, hardware: string) {
    const topology = this.doc.getMap<PeerMetadata>('topology');
    const clientId = String(this.doc.clientID);
    const now = Date.now();
    const { userName, userRole } = useUserStore.getState();
    const current: PeerMetadata = {
      id: clientId,
      name: userName || 'Operator',
      connectionType,
      hardware,
      joinedAt: now,
      lastSeen: now,
    };
    this.doc.transact(() => {
      topology.set(clientId, current);
    });
  }

  // --- simple event emitter ---
  public on(event: string, handler: (value: any) => void) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(handler);
  }

  public off(event: string, handler: (value: any) => void) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter((h) => h !== handler);
  }

  private emit(event: string, value: any) {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach((h) => h(value));
  }

  /**
   * Allow only localhost/loopback or RFC1918 private LAN signaling URLs.
   */
  private isLocalSignaling(url: string): boolean {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname;

      // Loopback
      if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return true;

      // RFC1918 private IPv4 ranges
      if (host.startsWith('10.')) return true;
      if (host.startsWith('192.168.')) return true;
      const octets = host.split('.').map((o) => Number(o));
      if (octets.length === 4 && octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) return true;
    } catch {
      // If URL parsing fails, treat as non-local
    }
    return false;
  }
}

// Singleton instance for app-wide use.
export const totem = new P2PSyncManager();


