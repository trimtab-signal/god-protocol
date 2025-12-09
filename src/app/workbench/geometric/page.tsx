'use client';

import { useState, useRef, useCallback } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, DragMoveEvent, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { WidgetPalette } from '@/components/workbench/WidgetPalette';
import { WorkbenchCanvas } from '@/components/workbench/WorkbenchCanvas';
import { SnapPoint } from '@/components/workbench/SnapPoint';
import { PlacedWidget } from '@/components/workbench/PlacedWidget';
import { WORKBENCH_SNAP_POINTS, getNearestSnapPoint } from '@/lib/math/constants';

interface Widget {
  id: string;
  type: string;
  snapPointId: string;
  config: any;
}

/**
 * GEOMETRIC WORKBENCH - K₄ Snapping System
 * 
 * FORGE-STYLE DESIGN - Fits viewport perfectly.
 * Invisible geometric structure guides widget placement.
 */
export default function GeometricWorkbenchPage() {
  const [placedWidgets, setPlacedWidgets] = useState<Widget[]>([]);
  const [activeWidget, setActiveWidget] = useState<any>(null);
  const [nearestSnap, setNearestSnap] = useState<string | null>(null);
  const [dragStartPos, setDragStartPos] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  
  const handleDragStart = (event: DragStartEvent) => {
    setActiveWidget(event.active.data.current);
    if (event.activatorEvent && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const mouseEvent = event.activatorEvent as MouseEvent;
      setDragStartPos({ x: mouseEvent.clientX - rect.left, y: mouseEvent.clientY - rect.top });
    }
  };
  
  const handleDragMove = useCallback((event: DragMoveEvent) => {
    if (!canvasRef.current || !dragStartPos) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = dragStartPos.x + (event.delta?.x || 0);
    const y = dragStartPos.y + (event.delta?.y || 0);
    const nearest = getNearestSnapPoint(x, y, rect.width, rect.height);
    setNearestSnap(nearest?.id || null);
  }, [dragStartPos]);
  
  const handleDragEnd = (event: DragEndEvent) => {
    if (!canvasRef.current || !dragStartPos) {
      setActiveWidget(null);
      setNearestSnap(null);
      setDragStartPos(null);
      return;
    }
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = dragStartPos.x + (event.delta?.x || 0);
    const y = dragStartPos.y + (event.delta?.y || 0);
    const snapPoint = getNearestSnapPoint(x, y, rect.width, rect.height);
    
    if (snapPoint && activeWidget) {
      const occupied = placedWidgets.some(w => w.snapPointId === snapPoint.id);
      if (!occupied) {
        setPlacedWidgets(prev => [...prev, {
          id: `widget-${Date.now()}`,
          type: activeWidget.type,
          snapPointId: snapPoint.id,
          config: activeWidget.config || {},
        }]);
        playSnapSound();
      }
    }
    
    setActiveWidget(null);
    setNearestSnap(null);
    setDragStartPos(null);
  };
  
  const handleRemoveWidget = (widgetId: string) => {
    setPlacedWidgets(prev => prev.filter(w => w.id !== widgetId));
  };
  
  const playSnapSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1);
    } catch (e) {}
  };
  
  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragMove={handleDragMove} onDragEnd={handleDragEnd}>
      {/* SEMANTIC LAYOUT - Glass Cyber-Slate */}
      <div className="fixed inset-0 bg-transparent text-primary flex flex-col overflow-hidden p-3">
        
        {/* HEADER - Glass panel */}
        <header className="shrink-0 pt-12 text-center mb-3">
          <div className="inline-block px-6 py-3 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg">
            <h1 className="text-lg font-bold text-primary font-mono tracking-widest uppercase">GEOMETRIC WORKBENCH</h1>
            <p className="text-xs text-text-muted font-mono uppercase tracking-wider mt-1">K₄ Snap-to-Grid Module Builder</p>
          </div>
        </header>
        
        {/* MAIN CONTENT */}
        <div className="flex-1 flex min-h-0 gap-3">
          
          {/* LEFT: Widget Palette - Glass */}
          <aside className="w-64 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg flex flex-col shrink-0 overflow-hidden">
            <div className="p-2 border-b border-primary/30 shrink-0">
              <h2 className="text-sm font-bold text-primary flex items-center gap-2 font-mono">
                <span>🧱</span> Widget Palette
              </h2>
              <p className="text-[9px] text-text-dim uppercase tracking-widest font-mono">Drag to Canvas</p>
            </div>
            <div className="flex-1 overflow-y-auto p-2 min-h-0">
              <WidgetPalette />
            </div>
          </aside>
          
          {/* RIGHT: Canvas - Glass */}
          <main className="flex-1 bg-glass backdrop-blur-glass-xl border-2 border-primary/50 rounded-lg flex flex-col min-w-0 min-h-0 overflow-hidden">
            <div className="p-2 border-b border-primary/30 shrink-0">
              <h2 className="text-sm font-bold text-primary flex items-center gap-2 font-mono">
                <span>📐</span> Module Canvas
              </h2>
              <p className="text-[9px] text-text-dim uppercase tracking-widest font-mono">K₄ Geometric Workspace</p>
            </div>
            
            {/* Canvas container - fills remaining space */}
            <div className="flex-1 p-2 min-h-0 overflow-hidden">
              <WorkbenchCanvas ref={canvasRef}>
                {/* Snap points */}
                {WORKBENCH_SNAP_POINTS.map(point => (
                  <SnapPoint
                    key={point.id}
                    point={point}
                    isNear={nearestSnap === point.id}
                    isOccupied={placedWidgets.some(w => w.snapPointId === point.id)}
                  />
                ))}
                
                {/* Placed widgets */}
                {placedWidgets.map(widget => {
                  const snapPoint = WORKBENCH_SNAP_POINTS.find(p => p.id === widget.snapPointId);
                  if (!snapPoint) return null;
                  return (
                    <PlacedWidget
                      key={widget.id}
                      widget={widget}
                      snapPoint={snapPoint}
                      onRemove={() => handleRemoveWidget(widget.id)}
                    />
                  );
                })}
                
                {/* Empty state */}
                {placedWidgets.length === 0 && !activeWidget && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-text-dim text-center pointer-events-none">
                    <div className="text-4xl mb-2 opacity-50">🧱</div>
                    <p className="text-sm font-bold">Drag widgets from the palette</p>
                    <p className="text-xs opacity-70">They'll snap to geometrically pure positions</p>
                  </div>
                )}
              </WorkbenchCanvas>
            </div>
          </main>
        </div>
      </div>

      {/* Drag overlay */}
      <DragOverlay>
        {activeWidget ? (
          <div className="px-4 py-2 bg-cyan-600 rounded shadow-lg opacity-90 text-white text-sm font-bold">
            {activeWidget.label}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
