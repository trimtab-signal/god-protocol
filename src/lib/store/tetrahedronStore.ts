/**
 * TETRAHEDRON STORE (POD STORE)
 * 
 * Zustand store for managing tetrahedron (pod) state.
 * Enforces K₄ topology constraints.
 */

import { create } from 'zustand';
import type { Pod, Vertex, Edge, AgentId } from '../types/core';
import { validateTopology } from '../types/core';

interface TetrahedronStore {
  currentPod: Pod | null;
  setPod: (pod: Pod) => void;
  updateVertex: (vertexIndex: number, updates: Partial<Vertex>) => void;
  updateEdge: (edgeIndex: number, updates: Partial<Edge>) => void;
  recordMeeting: () => void;
  clearPod: () => void;
}

export const useTetrahedronStore = create<TetrahedronStore>((set, get) => ({
  currentPod: null,
  
  setPod: (pod: Pod) => {
    // Validate topology before setting
    validateTopology(pod);
    set({ currentPod: pod });
  },
  
  updateVertex: (vertexIndex: number, updates: Partial<Vertex>) => {
    const { currentPod } = get();
    if (!currentPod) return;
    
    if (vertexIndex < 0 || vertexIndex >= 4) {
      throw new Error('CONSTITUTIONAL VIOLATION: Vertex index must be 0-3');
    }
    
    const updatedVertices = [...currentPod.vertices] as [
      Vertex,
      Vertex,
      Vertex,
      Vertex
    ];
    updatedVertices[vertexIndex] = {
      ...updatedVertices[vertexIndex],
      ...updates,
    };
    
    const updatedPod: Pod = {
      ...currentPod,
      vertices: updatedVertices,
    };
    
    validateTopology(updatedPod);
    set({ currentPod: updatedPod });
  },
  
  updateEdge: (edgeIndex: number, updates: Partial<Edge>) => {
    const { currentPod } = get();
    if (!currentPod) return;
    
    if (edgeIndex < 0 || edgeIndex >= 6) {
      throw new Error('CONSTITUTIONAL VIOLATION: Edge index must be 0-5');
    }
    
    const updatedEdges = [...currentPod.edges] as [
      Edge,
      Edge,
      Edge,
      Edge,
      Edge,
      Edge
    ];
    updatedEdges[edgeIndex] = {
      ...updatedEdges[edgeIndex],
      ...updates,
    };
    
    const updatedPod: Pod = {
      ...currentPod,
      edges: updatedEdges,
    };
    
    validateTopology(updatedPod);
    set({ currentPod: updatedPod });
  },
  
  recordMeeting: () => {
    const { currentPod } = get();
    if (!currentPod) return;
    
    const updatedPod: Pod = {
      ...currentPod,
      lastPhysicalMeeting: new Date(),
      meetingsThisMonth: currentPod.meetingsThisMonth + 1,
    };
    
    set({ currentPod: updatedPod });
  },
  
  clearPod: () => {
    set({ currentPod: null });
  },
}));

