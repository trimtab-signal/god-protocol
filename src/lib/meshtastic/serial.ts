'use client';

/**
 * PHENIX SERIAL BRIDGE
 * 
 * WebSerial API integration for ESP32-S3 Phenix Communicator.
 * Handles USB connection, message routing, and haptic commands.
 * 
 * "The Sensory-Communicator represents a paradigm shift from 
 * utilitarian engineering to empathetic engineering."
 */

import type { 
  ConnectionStatus, 
  MeshMessage, 
  MeshNode, 
  PhenixStatus,
  SerialCommand 
} from './types';

// ESP32-S3 USB identifiers
const ESP32_S3_FILTERS = [
  { usbVendorId: 0x303A, usbProductId: 0x1001 }, // ESP32-S3 CDC
  { usbVendorId: 0x303A }, // Any Espressif device
  { usbVendorId: 0x10C4 }, // Silicon Labs (CP210x)
  { usbVendorId: 0x1A86 }, // CH340
];

// Message callbacks
type MessageCallback = (message: MeshMessage) => void;
type StatusCallback = (status: ConnectionStatus) => void;
type NodeCallback = (nodes: MeshNode[]) => void;

class PhenixBridge {
  private port: SerialPort | null = null;
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private status: ConnectionStatus = 'disconnected';
  private messageCallbacks: Set<MessageCallback> = new Set();
  private statusCallbacks: Set<StatusCallback> = new Set();
  private nodeCallbacks: Set<NodeCallback> = new Set();
  private readBuffer = '';
  private nodes: Map<string, MeshNode> = new Map();
  private deviceStatus: PhenixStatus = {
    connected: false,
    battery: 100,
    voltage: 4.2,
    meshNodes: 0,
    lastSeen: 0,
    signalStrength: 0,
    channelUtilization: 0,
  };

  /**
   * Check if WebSerial is supported
   */
  isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'serial' in navigator;
  }

  /**
   * Get current connection status
   */
  getStatus(): ConnectionStatus {
    return this.status;
  }

  /**
   * Get device status
   */
  getDeviceStatus(): PhenixStatus {
    return { ...this.deviceStatus };
  }

  /**
   * Get known mesh nodes
   */
  getNodes(): MeshNode[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Connect to Phenix device via WebSerial
   */
  async connect(): Promise<boolean> {
    if (!this.isSupported()) {
      console.error('[Phenix] WebSerial not supported');
      this.setStatus('error');
      return false;
    }

    try {
      this.setStatus('connecting');
      console.log('[Phenix] Requesting serial port...');

      // Request port with ESP32-S3 filter
      this.port = await navigator.serial.requestPort({
        filters: ESP32_S3_FILTERS,
      });

      // Open connection at 115200 baud
      await this.port.open({ baudRate: 115200 });
      console.log('[Phenix] Port opened at 115200 baud');

      // Get reader and writer
      if (this.port.readable && this.port.writable) {
        this.reader = this.port.readable.getReader();
        this.writer = this.port.writable.getWriter();

        // Start reading loop
        this.startReading();

        // Request initial status
        await this.sendCommand({ type: 'STATUS', action: 'GET' });

        this.setStatus('connected');
        this.deviceStatus.connected = true;
        this.deviceStatus.lastSeen = Date.now();

        console.log('✅ [Phenix] Communicator connected');
        return true;
      }

      throw new Error('Port readable/writable not available');
    } catch (error) {
      console.error('[Phenix] Connection failed:', error);
      this.setStatus('error');
      return false;
    }
  }

  /**
   * Disconnect from device
   */
  async disconnect(): Promise<void> {
    try {
      if (this.reader) {
        await this.reader.cancel();
        this.reader.releaseLock();
        this.reader = null;
      }

      if (this.writer) {
        await this.writer.close();
        this.writer = null;
      }

      if (this.port) {
        await this.port.close();
        this.port = null;
      }

      this.setStatus('disconnected');
      this.deviceStatus.connected = false;
      console.log('[Phenix] Disconnected');
    } catch (error) {
      console.error('[Phenix] Disconnect error:', error);
    }
  }

  /**
   * Send a text message via mesh
   */
  async sendMessage(text: string, channel: string = 'LongFast'): Promise<boolean> {
    if (this.status !== 'connected') {
      console.error('[Phenix] Not connected');
      return false;
    }

    try {
      // Format: MSG:<channel>:<text>\n
      const command = `MSG:${channel}:${text}\n`;
      await this.sendRaw(command);
      
      console.log(`[Phenix] Sent message to ${channel}: ${text}`);
      
      // Trigger success haptic
      await this.triggerHaptic('success');
      
      return true;
    } catch (error) {
      console.error('[Phenix] Send message failed:', error);
      await this.triggerHaptic('error');
      return false;
    }
  }

  /**
   * Send raw serial command
   */
  async sendRaw(data: string): Promise<void> {
    if (!this.writer) {
      throw new Error('Writer not available');
    }

    const encoder = new TextEncoder();
    await this.writer.write(encoder.encode(data));
  }

  /**
   * Send structured command to device
   */
  async sendCommand(command: SerialCommand): Promise<void> {
    let cmdString = `${command.type}:${command.action}`;
    
    if (command.params) {
      const params = Object.entries(command.params)
        .map(([k, v]) => `${k}=${v}`)
        .join(':');
      cmdString += `:${params}`;
    }
    
    cmdString += '\n';
    await this.sendRaw(cmdString);
  }

  /**
   * Trigger haptic pattern
   */
  async triggerHaptic(pattern: 'success' | 'error' | 'notification' | 'tap' | 'pulse' | 'heartbeat' | 'sos'): Promise<void> {
    const patterns: Record<string, string> = {
      success: 'HAPTIC:TAP',
      error: 'HAPTIC:BUZZ',
      notification: 'HAPTIC:PULSE',
      tap: 'HAPTIC:TAP',
      pulse: 'HAPTIC:PULSE',
      heartbeat: 'HAPTIC:HEARTBEAT',
      sos: 'HAPTIC:SOS',
    };

    await this.sendRaw(`${patterns[pattern]}\n`);
  }

  /**
   * Set LED color/pattern
   */
  async setLED(color: string, pattern: 'solid' | 'blink' | 'pulse' | 'flash' = 'solid'): Promise<void> {
    await this.sendRaw(`LED:${color.toUpperCase()}:${pattern.toUpperCase()}\n`);
  }

  /**
   * Display message on OLED
   */
  async displayMessage(line1: string, line2?: string): Promise<void> {
    await this.sendRaw(`DISPLAY:${line1}${line2 ? `:${line2}` : ''}\n`);
  }

  /**
   * Register message callback
   */
  onMessage(callback: MessageCallback): () => void {
    this.messageCallbacks.add(callback);
    return () => this.messageCallbacks.delete(callback);
  }

  /**
   * Register status callback
   */
  onStatus(callback: StatusCallback): () => void {
    this.statusCallbacks.add(callback);
    return () => this.statusCallbacks.delete(callback);
  }

  /**
   * Register nodes callback
   */
  onNodes(callback: NodeCallback): () => void {
    this.nodeCallbacks.add(callback);
    return () => this.nodeCallbacks.delete(callback);
  }

  // === Private methods ===

  private setStatus(status: ConnectionStatus): void {
    this.status = status;
    this.statusCallbacks.forEach(cb => cb(status));
  }

  private async startReading(): Promise<void> {
    if (!this.reader) return;

    const decoder = new TextDecoder();

    try {
      while (true) {
        const { value, done } = await this.reader.read();
        
        if (done) {
          console.log('[Phenix] Reader closed');
          break;
        }

        if (value) {
          this.readBuffer += decoder.decode(value, { stream: true });
          this.processBuffer();
        }
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('[Phenix] Read error:', error);
        this.setStatus('error');
      }
    }
  }

  private processBuffer(): void {
    // Process complete lines
    let newlineIndex: number;
    
    while ((newlineIndex = this.readBuffer.indexOf('\n')) !== -1) {
      const line = this.readBuffer.slice(0, newlineIndex).trim();
      this.readBuffer = this.readBuffer.slice(newlineIndex + 1);
      
      if (line) {
        this.parseLine(line);
      }
    }
  }

  private parseLine(line: string): void {
    console.log('[Phenix] RX:', line);
    
    // Parse message format: MSG:<from>:<channel>:<text>
    if (line.startsWith('MSG:')) {
      const parts = line.split(':');
      if (parts.length >= 4) {
        const message: MeshMessage = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          from: parts[1],
          to: 'broadcast',
          channel: parts[2],
          text: parts.slice(3).join(':'),
          timestamp: Date.now(),
          hopStart: 3,
          hopLimit: 3,
          rxSnr: 0,
          rxRssi: -100,
        };
        
        this.messageCallbacks.forEach(cb => cb(message));
        
        // Trigger notification haptic
        this.triggerHaptic('notification');
      }
    }
    
    // Parse status: STATUS:<battery>:<voltage>:<nodes>:<rssi>
    if (line.startsWith('STATUS:')) {
      const parts = line.split(':');
      if (parts.length >= 5) {
        this.deviceStatus = {
          ...this.deviceStatus,
          battery: parseInt(parts[1], 10),
          voltage: parseFloat(parts[2]),
          meshNodes: parseInt(parts[3], 10),
          signalStrength: parseInt(parts[4], 10),
          lastSeen: Date.now(),
        };
      }
    }
    
    // Parse node info: NODE:<id>:<name>:<snr>
    if (line.startsWith('NODE:')) {
      const parts = line.split(':');
      if (parts.length >= 4) {
        const node: MeshNode = {
          id: parts[1],
          longName: parts[2],
          shortName: parts[2].substring(0, 4),
          macAddress: parts[1],
          hwModel: 'Phenix',
          isLicensed: false,
          role: 'CLIENT',
          lastHeard: Date.now(),
          snr: parseFloat(parts[3]),
        };
        
        this.nodes.set(node.id, node);
        this.nodeCallbacks.forEach(cb => cb(this.getNodes()));
      }
    }
  }
}

// Singleton instance
export const phenixBridge = new PhenixBridge();




