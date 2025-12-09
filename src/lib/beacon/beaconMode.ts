/**
 * BEACON MODE
 * 
 * Last Transmission Protocol - Low-power SOS for nodes that lose mesh connectivity.
 * Transforms dead devices into trackable signal flares.
 */

export interface BeaconPacket {
  uuid: string; // Encrypted node identifier
  timestamp: number; // Last known timestamp
  location?: {
    lat: number;
    lng: number;
  };
  batteryLevel?: number;
  signalStrength?: number; // RSSI
}

export interface BeaconDetection {
  nodeId: string;
  detectedAt: number;
  rssi: number; // Signal strength in dBm
  estimatedDistance: number; // meters (calculated from RSSI)
  lastKnownTimestamp: number;
  location?: {
    lat: number;
    lng: number;
    radius: number; // Estimated location radius in meters
  };
}

const LOSS_OF_SIGNAL_THRESHOLD = 48 * 60 * 60 * 1000; // 48 hours
const BEACON_INTERVAL = 15 * 60 * 1000; // 15 minutes
const MAX_DETECTION_RANGE = 5000; // 5km in meters

/**
 * Check if node should enter Beacon Mode
 */
export function shouldEnterBeaconMode(lastContact: number): boolean {
  return Date.now() - lastContact > LOSS_OF_SIGNAL_THRESHOLD;
}

/**
 * Calculate estimated distance from RSSI (signal strength)
 * 
 * RSSI to distance approximation using log-distance path loss model
 */
export function calculateDistanceFromRSSI(rssi: number): number {
  // Typical values for LoRa at 915MHz
  const txPower = 14; // dBm (typical LoRa transmission power)
  const pathLossExponent = 2.5; // Urban environment
  const referenceDistance = 1; // 1 meter reference
  
  // Free space path loss formula
  const distance = referenceDistance * Math.pow(10, (txPower - rssi) / (10 * pathLossExponent));
  
  return Math.min(distance, MAX_DETECTION_RANGE);
}

/**
 * Generate Beacon Mode configuration for hardware
 */
export function generateBeaconConfig(nodeId: string): {
  mode: 'BEACON';
  interval: number;
  packet: BeaconPacket;
  powerLevel: 'LOW'; // Low power for deep sleep
} {
  return {
    mode: 'BEACON',
    interval: BEACON_INTERVAL,
    packet: {
      uuid: encryptNodeId(nodeId),
      timestamp: Date.now(),
    },
    powerLevel: 'LOW',
  };
}

/**
 * Encrypt node ID for beacon transmission
 */
function encryptNodeId(nodeId: string): string {
  // In production, use proper encryption
  // For now, simple base64 encoding
  return btoa(nodeId);
}

/**
 * Decrypt node ID from beacon packet
 */
export function decryptNodeId(encrypted: string): string {
  try {
    return atob(encrypted);
  } catch {
    return 'unknown';
  }
}

/**
 * Process detected beacon signal
 */
export function processBeaconDetection(
  packet: BeaconPacket,
  rssi: number,
  receiverLocation?: { lat: number; lng: number }
): BeaconDetection {
  const nodeId = decryptNodeId(packet.uuid);
  const estimatedDistance = calculateDistanceFromRSSI(rssi);
  
  // Calculate estimated location radius
  const locationRadius = estimatedDistance; // Conservative estimate
  
  return {
    nodeId,
    detectedAt: Date.now(),
    rssi,
    estimatedDistance,
    lastKnownTimestamp: packet.timestamp,
    location: receiverLocation ? {
      lat: receiverLocation.lat,
      lng: receiverLocation.lng,
      radius: locationRadius,
    } : undefined,
  };
}

/**
 * Generate anticipatory alert for faint signal detection
 */
export function generateAnticipatoryAlert(detection: BeaconDetection): {
  type: 'BEACON_DETECTED';
  severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  nodeId: string;
  location?: { lat: number; lng: number; radius: number };
  timeSinceLastContact: string;
} {
  const hoursSinceContact = Math.floor((Date.now() - detection.lastKnownTimestamp) / (1000 * 60 * 60));
  const daysSinceContact = Math.floor(hoursSinceContact / 24);
  
  let severity: 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'MEDIUM';
  if (daysSinceContact > 7) severity = 'CRITICAL';
  else if (daysSinceContact > 3) severity = 'HIGH';
  
  const distanceKm = (detection.estimatedDistance / 1000).toFixed(1);
  
  return {
    type: 'BEACON_DETECTED',
    severity,
    message: `Node ${detection.nodeId.substring(0, 8)}... detected via faint signal. Last known ping ${daysSinceContact} days ago. Estimated location ${distanceKm}km radius.`,
    nodeId: detection.nodeId,
    location: detection.location,
    timeSinceLastContact: `${daysSinceContact} days, ${hoursSinceContact % 24} hours`,
  };
}

