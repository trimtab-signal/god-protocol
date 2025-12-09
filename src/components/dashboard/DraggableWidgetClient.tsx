'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { ReactNode, useEffect, useState } from 'react';
import { WidgetId, useDashboardWidgetsStore } from '@/lib/store/dashboardWidgetsStore';
import { GripVertical } from 'lucide-react';

interface DraggableWidgetProps {
  id: WidgetId;
  children: ReactNode;
  showDragHandle?: boolean; // Visual indicator for larger widgets (entire card still draggable)
}

/**
 * Draggable Widget Client - CLIENT-SIDE ONLY
 * 
 * GLOBAL MECHANISM: All widgets (small and large) use the same drag mechanism.
 * The entire widget is draggable. The drag handle is just a visual indicator.
 * 
 * CRITICAL FIX: Prevents hydration errors by only setting position styles on client.
 * Server renders with empty style, client updates after mount.
 */
export function DraggableWidgetClient({ id, children, showDragHandle = false }: DraggableWidgetProps) {
  const [mounted, setMounted] = useState(false);
  
  // Subscribe to positions object to ensure re-renders when any position changes
  const positions = useDashboardWidgetsStore((state) => state.positions);
  const getPosition = useDashboardWidgetsStore((state) => state.getPosition);
  
  // Get current position (will update when positions change)
  const position = positions[id] || getPosition(id);
  
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
  });

  // Only set position styles after client mount to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Apply transform only during dragging
  // After drag ends, position updates in store and transform becomes undefined
  const transformStyle = transform ? CSS.Translate.toString(transform) : undefined;
  
  // CRITICAL: Only set position styles on client (after mount)
  // Server renders with empty style object to prevent hydration mismatch
  const positionStyle: React.CSSProperties = mounted ? {
    position: 'fixed' as const,
    left: `${position.x}px`,
    top: `${position.y}px`,
    transform: transformStyle,
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 43 : 12, // Alert when dragging, Card when static
    transition: isDragging ? 'none' : 'opacity 0.2s ease-out', // Smooth opacity transition when not dragging
    willChange: isDragging ? 'transform' : 'auto', // Optimize for dragging
  } : {
    // Server: Empty style to prevent hydration mismatch
    position: 'fixed' as const,
  };

  // UNIFIED MECHANISM: Entire widget is draggable for ALL sizes
  // The drag handle is just a visual indicator for larger widgets
  // dnd-kit automatically handles interactions with buttons/links inside
  return (
    <div
      ref={setNodeRef}
      style={positionStyle}
      {...listeners}
      {...attributes}
      className="select-none touch-none cursor-grab active:cursor-grabbing"
    >
      {/* Visual drag handle indicator (for larger widgets) - non-interactive, just visual */}
      {showDragHandle && (
        <div
          className="
            absolute top-2 right-2
            w-8 h-8
            flex items-center justify-center
            bg-cyan-500/20 border border-cyan-500/50
            rounded
            z-tooltip
            pointer-events-none
            shadow-lg
            transition-colors
          "
          title="Drag to move"
        >
          <GripVertical size={18} className="text-cyan-400" />
        </div>
      )}
      {/* Content - fully draggable, interactive elements work normally via dnd-kit */}
      <div className="relative w-full h-full pointer-events-auto">
        {children}
      </div>
    </div>
  );
}





