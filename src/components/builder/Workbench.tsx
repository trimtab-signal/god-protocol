'use client';

import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverEvent,
} from '@dnd-kit/core';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PartsBin } from './PartsBin';
import { Chassis } from './Chassis';
import { PropertiesPanel } from './PropertiesPanel';
import { LaunchButton } from './LaunchButton';
import type { Widget, CustomModule } from '@/lib/types/modules';
import { createWidgetFromTemplate, WIDGET_TEMPLATES, validateCustomModule, GRID_CONFIG } from '@/lib/types/modules';
import { DockingSequence } from './DockingSequence';
import { ModuleDocker } from './ModuleDocker';
import { useGlobalModuleStore, type WidgetBlueprint } from '@/lib/store/globalModuleStore';
import { useOnboardingStore } from '@/lib/store/onboardingStore';

/**
 * THE WORKBENCH - MODULE BUILDER INTERFACE
 * 
 * FITS VIEWPORT - Forge-style design.
 * Clean, geometric layout with consistent cyan theme.
 */
export function Workbench() {
  const router = useRouter();
  const { saveBlueprint } = useGlobalModuleStore();
  const { walletAddress } = useOnboardingStore();
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [moduleName, setModuleName] = useState('My Module');
  const [isLaunching, setIsLaunching] = useState(false);
  const [_dockingTarget, setDockingTarget] = useState<number | null>(null);
  const [dropPosition, setDropPosition] = useState<{ x: number; y: number } | null>(null);
  const [moduleToDock, setModuleToDock] = useState<CustomModule | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    if (event.over?.id === 'chassis') {
      const chassisElement = document.getElementById('chassis-drop-zone');
      if (chassisElement && event.activatorEvent) {
        const rect = chassisElement.getBoundingClientRect();
        const mouseEvent = event.activatorEvent as MouseEvent;
        setDropPosition({ x: mouseEvent.clientX - rect.left, y: mouseEvent.clientY - rect.top });
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    if (active.data.current?.type === 'template') {
      const template = WIDGET_TEMPLATES.find(t => t.type === active.id);
      
      if (template && over.data.current?.type === 'chassis') {
        let gridX = 0, gridY = 0;
        if (dropPosition) {
          gridX = Math.floor(dropPosition.x / GRID_CONFIG.cellSize);
          gridY = Math.floor(dropPosition.y / GRID_CONFIG.cellSize);
        }
        
        const position = findAvailablePosition(widgets, template.defaultSize, { x: gridX, y: gridY });
        const newWidget = createWidgetFromTemplate(template, position);
        setWidgets(prev => [...prev, newWidget]);
        setSelectedWidget(newWidget);
        playClickSound();
      }
    }

    if (active.data.current?.type === 'widget') {
      const newPosition = over.data.current?.position;
      if (newPosition) {
        setWidgets(prev => prev.map(w => w.id === active.id ? { ...w, position: newPosition } : w));
      }
    }
  };

  const handleWidgetClick = (widget: Widget) => setSelectedWidget(widget);
  const handleWidgetUpdate = (updates: Partial<Widget>) => {
    if (!selectedWidget) return;
    setWidgets(prev => prev.map(w => w.id === selectedWidget.id ? { ...w, ...updates } : w));
    setSelectedWidget({ ...selectedWidget, ...updates });
  };
  const handleDeleteWidget = (widgetId: string) => {
    setWidgets(prev => prev.filter(w => w.id !== widgetId));
    if (selectedWidget?.id === widgetId) setSelectedWidget(null);
  };

  const handleLaunch = () => {
    const module: CustomModule = {
      id: `module-${Date.now()}`,
      name: moduleName,
      icon: 'Box',
      widgets,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const validation = validateCustomModule(module);
    if (!validation.valid) {
      alert('Your module needs a name and at least one part!');
      return;
    }

    const storageKey = `god-module-${module.id}`;
    localStorage.setItem(storageKey, JSON.stringify(module));
    module.storageHash = storageKey;

    const widgetBlueprints: WidgetBlueprint[] = widgets.map(w => ({
      id: w.id, type: w.type, label: w.label, code: '', position: w.position, config: w.config,
    }));

    saveBlueprint({
      moduleId: module.id, name: module.name, widgets: widgetBlueprints,
      ownerId: walletAddress || 'unknown', createdAt: Date.now(), updatedAt: Date.now(), storageHash: storageKey,
    });

    setModuleToDock(module);
  };

  const handleDockingComplete = (vertexIndex: number) => {
    setIsLaunching(false);
    setDockingTarget(vertexIndex);
    setTimeout(() => alert('Module docked successfully!'), 500);
  };

  const activeTemplate = activeId ? WIDGET_TEMPLATES.find(t => t.type === activeId) : null;

  if (moduleToDock) return <ModuleDocker module={moduleToDock} onClose={() => setModuleToDock(null)} />;
  if (isLaunching) return <DockingSequence module={{ name: moduleName, widgets }} onComplete={handleDockingComplete} onCancel={() => setIsLaunching(false)} />;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
      {/* FIXED VIEWPORT - No overflow, respect corner buttons */}
      <div className="fixed inset-0 bg-void text-primary flex flex-col overflow-hidden pt-12">
        
        {/* HEADER - Centered Nav Card with Title */}
        <header className="shrink-0 pt-1 pb-1 flex justify-center">
          <div className="inline-flex items-center gap-1.5 bg-surface/90 border border-border-base rounded-lg px-2.5 py-1.5 backdrop-blur-sm">
            <h1 className="text-xs font-bold text-primary">WORKBENCH</h1>
            <div className="h-3 w-px bg-border-base" />
            <NavLink href="/workbench/widget" icon="⚙️" label="Widget" />
            <NavLink href="/workbench/forge" icon="🔥" label="Forge" />
            <NavLink href="/modules" icon="📦" label="Library" />
            <NavLink href="/workbench/geometric" icon="📐" label="Geo" />
            <NavLink href="/settings/intelligence" icon="🧠" label="Oracle" />
          </div>
        </header>

        {/* MAIN CONTENT - Cards fill remaining space */}
        <div className="flex-1 flex min-h-0 gap-2 px-3 pb-3">
          
          {/* LEFT: Parts Bin */}
          <aside className="w-56 bg-surface/80 border border-border-base rounded-lg flex flex-col shrink-0 min-h-0">
            <div className="p-2 border-b border-border-base shrink-0">
              <h2 className="text-sm font-bold text-primary">PARTS</h2>
              <p className="text-[9px] text-text-muted uppercase tracking-wider">Drag to Build</p>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto">
              <PartsBin />
            </div>
          </aside>

          {/* CENTER: Chassis */}
          <main className="flex-1 bg-surface/80 border border-border-base rounded-lg flex flex-col min-w-0 min-h-0">
            <div className="flex-1 min-h-0 overflow-auto p-2">
              <Chassis
                widgets={widgets}
                onWidgetClick={handleWidgetClick}
                onDeleteWidget={handleDeleteWidget}
                {...(selectedWidget?.id ? { selectedWidgetId: selectedWidget.id } : {})}
              />
            </div>

            {/* BOTTOM: Module Name + Launch */}
            <div className="p-2 border-t border-border-base shrink-0 space-y-2">
              <input
                type="text"
                value={moduleName}
                onChange={(e) => setModuleName(e.target.value)}
                placeholder="Module Name"
                className="w-full px-3 py-2 bg-surface border border-border-base text-primary text-sm rounded focus:outline-none focus:border-primary"
              />
              <LaunchButton onClick={handleLaunch} disabled={widgets.length === 0} />
            </div>
          </main>

          {/* RIGHT: Properties */}
          <aside className="w-56 bg-surface/80 border border-border-base rounded-lg flex flex-col shrink-0 min-h-0">
            <div className="p-2 border-b border-border-base shrink-0">
              <h2 className="text-sm font-bold text-primary">PROPERTIES</h2>
              <p className="text-[9px] text-text-muted uppercase tracking-wider">Widget Config</p>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto">
              <PropertiesPanel widget={selectedWidget} onUpdate={handleWidgetUpdate} />
            </div>
          </aside>
        </div>
      </div>

      {/* Drag Overlay */}
      <DragOverlay>
        {activeTemplate && (
          <div className="px-4 py-2 bg-cyan-600 rounded shadow-lg opacity-90 text-white text-sm font-bold">
            {activeTemplate.label}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

function NavLink({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link href={href} className="px-3 py-1.5 hover:bg-primary/30 rounded text-xs font-medium text-primary flex items-center gap-1.5 transition-all duration-normal">
      <span>{icon}</span>
      <span>{label}</span>
    </Link>
  );
}

function findAvailablePosition(existingWidgets: Widget[], size: { width: number; height: number }, preferredPosition: { x: number; y: number }): { x: number; y: number } {
  const maxCols = GRID_CONFIG.columns, maxRows = GRID_CONFIG.rows;
  const isOccupied = (x: number, y: number, w: number, h: number): boolean => existingWidgets.some(widget => !(x + w <= widget.position.x || x >= widget.position.x + widget.size.width || y + h <= widget.position.y || y >= widget.position.y + widget.size.height));
  const clampedX = Math.max(0, Math.min(preferredPosition.x, maxCols - size.width));
  const clampedY = Math.max(0, Math.min(preferredPosition.y, maxRows - size.height));
  if (!isOccupied(clampedX, clampedY, size.width, size.height)) return { x: clampedX, y: clampedY };
  for (let y = 0; y <= maxRows - size.height; y++) for (let x = 0; x <= maxCols - size.width; x++) if (!isOccupied(x, y, size.width, size.height)) return { x, y };
  return { x: 0, y: Math.max(0, maxRows - size.height) };
}

function playClickSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 800; osc.type = 'square';
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.08);
  } catch (e) {}
}
