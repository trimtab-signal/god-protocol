/**
 * WYE-DELTA TRANSFORMATIONS
 * 
 * Handles transitions between WYE (Star) and DELTA (Mesh) configurations.
 * 
 * WYE: 4 vertices connected to center (home view)
 * DELTA: 3 vertices in closed loop (module view)
 */

import type { Pod, VertexIndex } from '../types/core';
import { canTransitionWyeToDelta } from '../types/core';
import { TIMING } from '../math/constants';

/**
 * Transition state
 */
export type TransitionState = 'wye' | 'transitioning' | 'delta';

/**
 * Transition configuration
 */
export interface TransitionConfig {
  selectedVertexIndex: VertexIndex;
  targetState: 'delta';
  duration: number;
}

/**
 * Check if transition from WYE to DELTA is valid
 */
export function validateWyeToDeltaTransition(
  pod: Pod,
  selectedVertexIndex: VertexIndex
): { valid: boolean; reason?: string } {
  if (!canTransitionWyeToDelta(pod, selectedVertexIndex)) {
    return {
      valid: false,
      reason: 'Geometric or stability constraints not met',
    };
  }
  
  return { valid: true };
}

/**
 * Get transition timing
 */
export function getTransitionTiming() {
  return {
    total: TIMING.WYE_DELTA_TRANSITION, // 600ms
    openStar: TIMING.WYE_DELTA_TRANSITION * (200 / 600), // 0-200ms
    closeDelta: TIMING.WYE_DELTA_TRANSITION * (300 / 600), // 200-500ms
    transferPower: TIMING.WYE_DELTA_TRANSITION * (100 / 600), // 500-600ms
  };
}

/**
 * Calculate delta vertices (3 vertices for module view)
 */
export function getDeltaVertices(
  pod: Pod,
  selectedVertexIndex: VertexIndex
): [Pod['vertices'][0], Pod['vertices'][0], Pod['vertices'][0]] {
  const selected = pod.vertices[selectedVertexIndex];
  const others = pod.vertices.filter((_, i) => i !== selectedVertexIndex);
  
  // Return selected vertex and first two others
  return [selected, others[0], others[1]];
}

/**
 * Animation easing functions
 */
export const easing = {
  // Ease in-out cubic
  easeInOutCubic: (t: number): number => {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  },
  
  // Linear
  linear: (t: number): number => t,
  
  // Ease out
  easeOut: (t: number): number => {
    return 1 - Math.pow(1 - t, 3);
  },
};

