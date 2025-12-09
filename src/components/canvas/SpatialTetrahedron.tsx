'use client';

import { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group } from 'three';
import { TetrahedronUnit } from './TetrahedronUnit';
import { TrackballControlsRig } from './TrackballControlsRig';
import { useDiagnosticStore } from '@/lib/store/diagnosticStore';

/**
 * SPATIAL TETRAHEDRON - ALIVE AND INTERACTIVE
 * 
 * Living, breathing organism that responds to touch.
 * Drag to spin, throw with momentum, always moving.
 */
export function SpatialTetrahedron() {
  const groupRef = useRef<Group>(null);
  const { updatePerformance } = useDiagnosticStore();
  const [isDragging, setIsDragging] = useState(false);
  const [velocity, setVelocity] = useState({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState(true);
  const [explorationMode, setExplorationMode] = useState(false);
  const [baseScale, setBaseScale] = useState(0.32); // Moderate scale so orb isn't tiny
  const lastMouse = useRef({ x: 0, y: 0 });
  const inactivityTimer = useRef<NodeJS.Timeout>();
  
  const { gl, size } = useThree();
  
  // Calculate scale based on viewport
  useEffect(() => {
    const updateLayout = () => {
      if (typeof window !== 'undefined') {
        const { calculateLayout } = require('@/lib/utils/layoutCalculator');
        const layout = calculateLayout(size.width, size.height);
        setBaseScale(layout.tetrahedronScale);
      }
    };
    
    updateLayout();
    const handleResize = () => updateLayout();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [size.width, size.height]);
  
  // Listen for exploration mode
  useEffect(() => {
    const handleExplorationMode = (e: Event) => {
      const customEvent = e as CustomEvent;
      setExplorationMode(customEvent.detail.active);
    };
    window.addEventListener('exploration-mode', handleExplorationMode);
    return () => window.removeEventListener('exploration-mode', handleExplorationMode);
  }, []);
  
  // Physics & Animation
  useFrame((state) => {
    if (!groupRef.current) return;
    
    const t = state.clock.elapsedTime;
    
    // Breathing animation
    const breathe = 1.0 + Math.sin(t * 0.5) * 0.02;
    
    // Apply breathing to scale (Base * Breath * global factor)
    // Slightly reduce overall factor, but keep orb visible
    groupRef.current.scale.setScalar(baseScale * breathe * 0.9);
    
    // Auto-rotation
    if (autoRotate && !isDragging) {
      groupRef.current.rotation.y += 0.003;
    }
    
    // Momentum
    if (!isDragging && (Math.abs(velocity.x) > 0.001 || Math.abs(velocity.y) > 0.001)) {
      groupRef.current.rotation.y += velocity.x;
      groupRef.current.rotation.x += velocity.y;
      
      setVelocity(prev => ({ x: prev.x * 0.95, y: prev.y * 0.95 }));
    }

    // Diagnostics
    if (state.clock.elapsedTime % 1 < 0.016) {
      const drawCalls = gl.info.render.calls || 0;
      updatePerformance({ drawCalls });
    }
  });
  
  // Mouse Interaction (Drag/Throw)
  useEffect(() => {
    if (!explorationMode) return;
    
    const canvas = gl.domElement;
    
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'A' || target.tagName === 'BUTTON' || target.closest('a') || target.closest('button'))) return;
      
      if (target === canvas || target.closest('canvas')) {
        setIsDragging(true);
        setAutoRotate(false);
        lastMouse.current = { x: e.clientX, y: e.clientY };
        if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      }
    };
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - lastMouse.current.x;
      const deltaY = e.clientY - lastMouse.current.y;
      
      if (groupRef.current) {
        groupRef.current.rotation.y += deltaX * 0.01;
        groupRef.current.rotation.x += deltaY * 0.01;
      }
      
      setVelocity({ x: deltaX * 0.01, y: deltaY * 0.01 });
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };
    
    const handleMouseUp = () => {
      setIsDragging(false);
      inactivityTimer.current = setTimeout(() => setAutoRotate(true), 3000);
    };
    
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [isDragging, explorationMode, gl.domElement]);
  
  return (
    <>
      <TrackballControlsRig allowZoom />
      
      <group ref={groupRef} position={[0, 0, 0]}>
        {/* THE ATOMIC UNIT - Replaced manual rendering with component */}
        <TetrahedronUnit isInteractive={true} />
      </group>
    </>
  );
}
