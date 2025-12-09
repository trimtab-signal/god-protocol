'use client';

/**
 * PHENIX PROTOCOL
 * 
 * WebSerial protocol for communicating with PhenixOS.
 * Implements the WYE-DELTA control loop communication layer.
 * 
 * Commands (App → Device):
 * - LOAD:<0-100>     Set target load percentage
 * - INTEGRITY:<0|1>  Set integrity state (locked/open)
 * - PANIC            Trigger emergency broadcast
 * - STATUS           Request status update
 * 
 * Responses (Device → App):
 * - STATE:{json}     Full state JSON packet
 */

// System states from PhenixOS WYE-DELTA control loop
export type SystemState = 
  | 'WYE_IDLE'       // 0-70% load - Green breathing
  | 'TRANSITION'     // Large delta - Amber solid
  | 'DELTA_RUN'      // 70-90% load - Orange pulse  
  | 'CRITICAL_TRIP'; // 90-100% load - Red strobe

// Full device state
export interface PhenixDeviceState {
  // Core state
  deviceId: number;
  currentLoad: number;      // 0-100 (emotional amperage)
  targetLoad: number;       // 0-100 (user target)
  integrityState: boolean;  // Open (true) / Locked (false)
  systemState: SystemState;
  
  // Mesh
  meshNodes: number;
  lastGroundPing: number;
  
  // Hardware
  batteryLevel: number;
  batteryVoltage: number;
  ledColor: string;
  encoderPosition: number;
}

// State thresholds (from PhenixOS)
export const STATE_THRESHOLDS = {
  CRITICAL: 90,    // ≥90% → CRITICAL_TRIP
  HIGH: 70,        // ≥70% → DELTA_RUN
  DELTA_TRIGGER: 10, // Δ>10% → TRANSITION
} as const;

// Smoothing factor for hysteresis
export const SMOOTHING_FACTOR = 0.1;

/**
 * PHENIX PROTOCOL PARSER/ENCODER
 * 
 * Handles bidirectional communication with ESP32-S3.
 */
export class PhenixProtocol {
  private decoder = new TextDecoder();
  private encoder = new TextEncoder();
  private buffer = '';
  
  /**
   * Parse incoming serial data from ESP32
   * Returns parsed state or null if incomplete/invalid
   */
  parseMessage(data: Uint8Array): PhenixDeviceState | null {
    this.buffer += this.decoder.decode(data, { stream: true });
    
    // Look for complete lines
    const lines = this.buffer.split('\n');
    this.buffer = lines.pop() || ''; // Keep incomplete line in buffer
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Parse STATE:{json} format
      if (trimmed.startsWith('STATE:')) {
        try {
          const json = trimmed.substring(6);
          const parsed = JSON.parse(json);
          
          // Validate and normalize
          return this.normalizeState(parsed);
        } catch (err) {
          console.error('[Protocol] JSON parse error:', err);
        }
      }
      
      // Parse simple KEY:VALUE format
      if (trimmed.includes(':')) {
        console.log('[Protocol] Received:', trimmed);
      }
    }
    
    return null;
  }
  
  /**
   * Normalize state object from device
   */
  private normalizeState(raw: any): PhenixDeviceState {
    return {
      deviceId: raw.deviceId ?? raw.id ?? 0,
      currentLoad: this.clamp(raw.currentLoad ?? raw.load ?? 0, 0, 100),
      targetLoad: this.clamp(raw.targetLoad ?? raw.target ?? 0, 0, 100),
      integrityState: Boolean(raw.integrityState ?? raw.integrity ?? true),
      systemState: this.parseSystemState(raw.systemState ?? raw.state),
      meshNodes: raw.meshNodes ?? raw.nodes ?? 0,
      lastGroundPing: raw.lastGroundPing ?? raw.ping ?? Date.now(),
      batteryLevel: this.clamp(raw.batteryLevel ?? raw.battery ?? 100, 0, 100),
      batteryVoltage: raw.batteryVoltage ?? raw.voltage ?? 4.2,
      ledColor: raw.ledColor ?? raw.led ?? '#22c55e',
      encoderPosition: raw.encoderPosition ?? raw.encoder ?? 0,
    };
  }
  
  /**
   * Parse system state string
   */
  private parseSystemState(state: any): SystemState {
    const stateStr = String(state).toUpperCase();
    
    if (stateStr.includes('CRITICAL') || stateStr.includes('TRIP')) {
      return 'CRITICAL_TRIP';
    }
    if (stateStr.includes('DELTA') || stateStr.includes('RUN')) {
      return 'DELTA_RUN';
    }
    if (stateStr.includes('TRANS')) {
      return 'TRANSITION';
    }
    
    return 'WYE_IDLE';
  }
  
  /**
   * Clamp value to range
   */
  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }
  
  /**
   * Encode command for ESP32
   */
  encodeCommand(cmd: string, value?: number | string | boolean): Uint8Array {
    let message = cmd;
    
    if (value !== undefined) {
      // Convert boolean to 0/1
      const val = typeof value === 'boolean' ? (value ? 1 : 0) : value;
      message += `:${val}`;
    }
    
    message += '\n';
    return this.encoder.encode(message);
  }
  
  /**
   * Calculate system state from load values
   * Implements the WYE-DELTA state machine logic
   */
  calculateSystemState(
    currentLoad: number, 
    targetLoad: number
  ): SystemState {
    // Check thresholds in priority order
    if (currentLoad >= STATE_THRESHOLDS.CRITICAL) {
      return 'CRITICAL_TRIP';
    }
    
    if (currentLoad >= STATE_THRESHOLDS.HIGH) {
      return 'DELTA_RUN';
    }
    
    // Check for large delta (transitioning)
    const delta = Math.abs(targetLoad - currentLoad);
    if (delta > STATE_THRESHOLDS.DELTA_TRIGGER) {
      return 'TRANSITION';
    }
    
    return 'WYE_IDLE';
  }
  
  /**
   * Apply hysteresis smoothing
   * Prevents "arc flash" (emotional snapping)
   */
  applyHysteresis(current: number, target: number): number {
    return current + (target - current) * SMOOTHING_FACTOR;
  }
  
  /**
   * Get state color for visualization
   */
  getStateColor(state: SystemState): { 
    color: string; 
    glow: string; 
    label: string;
  } {
    const colors = {
      WYE_IDLE: { 
        color: '#22c55e', 
        glow: 'rgba(34, 197, 94, 0.5)',
        label: 'WYE IDLE',
      },
      TRANSITION: { 
        color: '#f97316', 
        glow: 'rgba(249, 115, 22, 0.5)',
        label: 'TRANSITION',
      },
      DELTA_RUN: { 
        color: '#eab308', 
        glow: 'rgba(234, 179, 8, 0.5)',
        label: 'DELTA RUN',
      },
      CRITICAL_TRIP: { 
        color: '#ef4444', 
        glow: 'rgba(239, 68, 68, 0.8)',
        label: 'CRITICAL',
      },
    };
    
    return colors[state];
  }
}

// Singleton instance
export const phenixProtocol = new PhenixProtocol();




