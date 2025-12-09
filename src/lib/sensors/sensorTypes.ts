/**
 * SENSOR TYPES
 * 
 * Defines sensor data structures for Phenix Navigator integration.
 * These sensors provide environmental data for neurodivergent support.
 */

export interface SensorReading {
  timestamp: number;
  nodeId: string;
  location?: {
    lat?: number;
    lng?: number;
    name?: string;
  };
}

export interface TemperatureReading extends SensorReading {
  type: 'temperature';
  value: number; // Celsius
  comfortLevel: 'COLD' | 'COMFORTABLE' | 'WARM' | 'HOT';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'; // Sensory overload risk
}

export interface NoiseReading extends SensorReading {
  type: 'noise';
  value: number; // Decibels (dB)
  alertLevel: 'QUIET' | 'MODERATE' | 'LOUD' | 'DANGEROUS';
}

export interface PressureReading extends SensorReading {
  type: 'pressure';
  value: number; // Barometric pressure (hPa)
  migraineRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  trend: 'RISING' | 'STABLE' | 'FALLING';
}

export interface LightReading extends SensorReading {
  type: 'light';
  value: number; // Lux
  brightness: 'DARK' | 'DIM' | 'NORMAL' | 'BRIGHT' | 'HARSH';
}

export type SensorData = TemperatureReading | NoiseReading | PressureReading | LightReading;

/**
 * Sensor thresholds for neurodivergent comfort
 */
export const SENSOR_THRESHOLDS = {
  temperature: {
    COLD: { max: 18 },
    COMFORTABLE: { min: 18, max: 24 },
    WARM: { min: 24, max: 28 },
    HOT: { min: 28 },
  },
  noise: {
    QUIET: { max: 40 },
    MODERATE: { min: 40, max: 60 },
    LOUD: { min: 60, max: 80 },
    DANGEROUS: { min: 80 },
  },
  pressure: {
    LOW: { max: 1000 },
    MEDIUM: { min: 1000, max: 1020 },
    HIGH: { min: 1020 },
  },
  light: {
    DARK: { max: 10 },
    DIM: { min: 10, max: 100 },
    NORMAL: { min: 100, max: 1000 },
    BRIGHT: { min: 1000, max: 10000 },
    HARSH: { min: 10000 },
  },
};

/**
 * Calculate comfort/risk levels from raw sensor values
 */
export function calculateComfortLevel(type: string, value: number): any {
  switch (type) {
    case 'temperature':
      if (value < 18) return { comfortLevel: 'COLD', riskLevel: 'MEDIUM' };
      if (value <= 24) return { comfortLevel: 'COMFORTABLE', riskLevel: 'LOW' };
      if (value <= 28) return { comfortLevel: 'WARM', riskLevel: 'MEDIUM' };
      return { comfortLevel: 'HOT', riskLevel: 'HIGH' };
    
    case 'noise':
      if (value < 40) return { alertLevel: 'QUIET' };
      if (value <= 60) return { alertLevel: 'MODERATE' };
      if (value <= 80) return { alertLevel: 'LOUD' };
      return { alertLevel: 'DANGEROUS' };
    
    case 'pressure':
      const migraineRisk = value < 1000 ? 'HIGH' : value > 1020 ? 'HIGH' : 'LOW';
      return { migraineRisk, trend: 'STABLE' }; // Trend would come from history
    
    case 'light':
      if (value < 10) return { brightness: 'DARK' };
      if (value <= 100) return { brightness: 'DIM' };
      if (value <= 1000) return { brightness: 'NORMAL' };
      if (value <= 10000) return { brightness: 'BRIGHT' };
      return { brightness: 'HARSH' };
    
    default:
      return {};
  }
}

