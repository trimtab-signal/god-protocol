/**
 * GEOMETRIC CALCULATIONS
 * 
 * Functions for geometric operations needed for WYE-DELTA transitions
 * and spatial transformations.
 */

import { EDGE_LENGTH } from './constants';
import type { Vertex } from '../types/core';

/**
 * Calculate Euclidean distance between two 3D points
 */
export function distance3D(
  p1: readonly [number, number, number],
  p2: readonly [number, number, number]
): number {
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const dz = p2[2] - p1[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Calculate midpoint between two 3D points
 */
export function midpoint3D(
  p1: readonly [number, number, number],
  p2: readonly [number, number, number]
): [number, number, number] {
  return [
    (p1[0] + p2[0]) / 2,
    (p1[1] + p2[1]) / 2,
    (p1[2] + p2[2]) / 2,
  ];
}

/**
 * Calculate center of mass for multiple vertices
 */
export function centerOfMass(vertices: readonly Vertex[]): [number, number, number] {
  if (vertices.length === 0) {
    return [0, 0, 0];
  }
  
  const sum = vertices.reduce<[number, number, number]>(
    (acc, v) => [
      acc[0] + v.position[0],
      acc[1] + v.position[1],
      acc[2] + v.position[2],
    ],
    [0, 0, 0]
  );
  
  return [
    sum[0] / vertices.length,
    sum[1] / vertices.length,
    sum[2] / vertices.length,
  ];
}

/**
 * Check if three points form an approximately equilateral triangle
 * (within tolerance threshold)
 */
export function isEquilateralTriangle(
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
  p3: readonly [number, number, number],
  tolerance: number = 0.1
): boolean {
  const edge1 = distance3D(p1, p2);
  const edge2 = distance3D(p2, p3);
  const edge3 = distance3D(p3, p1);
  
  const avgEdge = (edge1 + edge2 + edge3) / 3;
  
  return [edge1, edge2, edge3].every(edge =>
    Math.abs(edge - avgEdge) / avgEdge < tolerance
  );
}

/**
 * Calculate edge length for a given edge index
 */
export function getEdgeLength(edgeIndex: number): number {
  if (edgeIndex < 0 || edgeIndex >= 6) {
    throw new Error(`Invalid edge index: ${edgeIndex} (must be 0-5)`);
  }
  
  // This would need the actual edge connections from constants
  // For now, return the base edge length
  return EDGE_LENGTH;
}

/**
 * Calculate angle between two vectors in 3D space
 */
export function angleBetweenVectors(
  v1: readonly [number, number, number],
  v2: readonly [number, number, number]
): number {
  const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
  const mag1 = Math.sqrt(v1[0] ** 2 + v1[1] ** 2 + v1[2] ** 2);
  const mag2 = Math.sqrt(v2[0] ** 2 + v2[1] ** 2 + v2[2] ** 2);
  
  return Math.acos(dot / (mag1 * mag2));
}

/**
 * Normalize a 3D vector
 */
export function normalize3D(
  v: readonly [number, number, number]
): [number, number, number] {
  const mag = Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
  if (mag === 0) return [0, 0, 0];
  return [v[0] / mag, v[1] / mag, v[2] / mag];
}

