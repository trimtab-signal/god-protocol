/**
 * MESHTASTIC TYPES
 * 
 * Type definitions for Meshtastic protocol integration.
 * Compatible with @meshtastic/js library.
 */

// Device connection status
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

// Meshtastic message structure
export interface MeshMessage {
  id: string;
  from: string;
  to: string;
  channel: string;
  text: string;
  timestamp: number;
  hopStart: number;
  hopLimit: number;
  rxSnr: number;
  rxRssi: number;
}

// Node information
export interface MeshNode {
  id: string;
  longName: string;
  shortName: string;
  macAddress: string;
  hwModel: string;
  isLicensed: boolean;
  role: NodeRole;
  lastHeard: number;
  snr: number;
  position?: NodePosition;
  deviceMetrics?: DeviceMetrics;
}

export type NodeRole = 
  | 'CLIENT'
  | 'CLIENT_MUTE'
  | 'ROUTER'
  | 'ROUTER_CLIENT'
  | 'REPEATER'
  | 'TRACKER'
  | 'SENSOR';

export interface NodePosition {
  latitude: number;
  longitude: number;
  altitude: number;
  time: number;
  satsInView: number;
}

export interface DeviceMetrics {
  batteryLevel: number;
  voltage: number;
  channelUtilization: number;
  airUtilTx: number;
  uptimeSeconds: number;
}

// Channel configuration
export interface MeshChannel {
  index: number;
  name: string;
  psk: Uint8Array; // AES-256 key
  uplinkEnabled: boolean;
  downlinkEnabled: boolean;
}

// Radio configuration
export interface RadioConfig {
  region: RegionCode;
  modemPreset: ModemPreset;
  hopLimit: number;
  txEnabled: boolean;
  txPower: number;
}

export type RegionCode = 
  | 'UNSET'
  | 'US'
  | 'EU_433'
  | 'EU_868'
  | 'CN'
  | 'JP'
  | 'ANZ'
  | 'KR'
  | 'TW'
  | 'RU'
  | 'IN'
  | 'NZ_865'
  | 'TH'
  | 'LORA_24';

export type ModemPreset = 
  | 'LONG_FAST'
  | 'LONG_SLOW'
  | 'VERY_LONG_SLOW'
  | 'MEDIUM_SLOW'
  | 'MEDIUM_FAST'
  | 'SHORT_SLOW'
  | 'SHORT_FAST';

// Serial command protocol for Phenix
export interface SerialCommand {
  type: 'HAPTIC' | 'LED' | 'DISPLAY' | 'KEY' | 'STATUS';
  action: string;
  params?: Record<string, string | number>;
}

// Phenix device status
export interface PhenixStatus {
  connected: boolean;
  battery: number;
  voltage: number;
  meshNodes: number;
  lastSeen: number;
  signalStrength: number;
  channelUtilization: number;
}

// Emergency protocol
export interface EmergencyEvent {
  type: 'SOS' | 'CHECK_IN' | 'ALL_CLEAR';
  timestamp: number;
  userId: string;
  location?: NodePosition;
  message?: string;
}




