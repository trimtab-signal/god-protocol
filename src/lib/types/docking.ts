/**
 * DOCKING STANDARD - UNIVERSAL PORT INTERFACE
 * 
 * The "USB Plug" of the G.O.D. Protocol universe.
 * Defines the geometric and data interface for module docking.
 * 
 * If a module adheres to this interface, it will "magnetically" snap to the hub.
 */

import type { Vector3 } from 'three';

/**
 * The shape of the data flowing through the umbilical
 * Every module must output this standardized signal
 */
export interface ModuleOutput {
  /** Status signal (Green/Yellow/Red) */
  status: 'OK' | 'WARN' | 'CRITICAL';
  
  /** Normalized value (0-100) */
  value: number;
  
  /** Human-readable message */
  message: string; // e.g., "Food Low", "All Systems Operational"
  
  /** Timestamp of last update */
  timestamp: Date;
}

/**
 * The physical slot on the Tetrahedron
 * Each face has one hardpoint
 */
export interface Hardpoint {
  /** Unique identifier (cardinal directions) */
  id: 'north' | 'east' | 'south' | 'west';
  
  /** 3D position on the tetrahedron mesh */
  position: Vector3;
  
  /** Whether a module is currently docked */
  isOccupied: boolean;
  
  /** ID of the docked module (if any) */
  dockedModuleId: string | null;
  
  /** Rotation quaternion for proper alignment */
  rotation?: [number, number, number, number];
}

/**
 * Docking state for visual feedback
 */
export type DockingState = 
  | 'idle'        // Faint, pulsing cyan ring
  | 'hover'       // Bright green (or red if occupied)
  | 'docking'     // Transitioning to docked
  | 'docked';     // Solid white, clamped down

/**
 * Docked module data
 */
export interface DockedModule {
  /** Module ID */
  id: string;
  
  /** Module name */
  name: string;
  
  /** Hardpoint it's docked to */
  hardpointId: Hardpoint['id'];
  
  /** Current output signal */
  output: ModuleOutput;
  
  /** Module metadata */
  metadata: {
    icon?: string;
    color?: string;
    widgets?: Array<{ type: string; label: string }>;
  };
  
  /** Docking timestamp */
  dockedAt: Date;
}

/**
 * Snap detection threshold (in 3D units)
 * If module is within this distance, it will snap
 */
export const SNAP_THRESHOLD = 1.0;

/**
 * Docking ring visual states
 */
export const DOCKING_RING_STATES = {
  idle: {
    color: '#06b6d4',      // Cyan
    intensity: 0.3,
    scale: 1.0,
    pulse: true,
  },
  hover: {
    color: '#10b981',       // Green
    intensity: 1.0,
    scale: 1.2,
    pulse: false,
  },
  hoverOccupied: {
    color: '#ef4444',       // Red
    intensity: 0.8,
    scale: 1.1,
    pulse: false,
  },
  docking: {
    color: '#22d3ee',       // Light cyan
    intensity: 0.8,
    scale: 1.1,
    pulse: true,
  },
  docked: {
    color: '#ffffff',       // White
    intensity: 1.0,
    scale: 0.9,              // Clamped down
    pulse: false,
  },
} as const;

/**
 * Calculate hardpoint positions on tetrahedron faces
 * Returns positions as plain arrays (to avoid SSR issues with Three.js)
 * These will be converted to Vector3 client-side when needed
 */
export function calculateHardpointPositions(): Record<Hardpoint['id'], [number, number, number]> {
  // Tetrahedron face centers (approximate)
  // These positions are on the faces of the tetrahedron
  const positions: Record<Hardpoint['id'], [number, number, number]> = {
    north: [0, 0.8, 0.5],      // Top face
    east: [0.7, -0.3, 0.5],     // Right face
    south: [0, -0.8, -0.5],     // Bottom face
    west: [-0.7, -0.3, 0.5],    // Left face
  };
  
  return positions;
}

/**
 * Validate module output
 */
export function validateModuleOutput(output: Partial<ModuleOutput>): output is ModuleOutput {
  return (
    output.status !== undefined &&
    ['OK', 'WARN', 'CRITICAL'].includes(output.status) &&
    typeof output.value === 'number' &&
    output.value >= 0 &&
    output.value <= 100 &&
    typeof output.message === 'string' &&
    output.message.length > 0
  );
}

