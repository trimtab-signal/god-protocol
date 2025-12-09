'use client';

import { useDroppable, useDraggable } from '@dnd-kit/core';
import { Widget } from '@/lib/types/modules';
import { GRID_CONFIG } from '@/lib/types/modules';
import { X } from 'lucide-react';

/**
 * CHASSIS - VISUAL GRID FOR ASSEMBLY
 * 
 * Center panel where widgets are placed.
 * Represents the phone screen in a visual grid.
 */
interface ChassisProps {
  widgets: Widget[];
  onWidgetClick: (widget: Widget) => void;
  onDeleteWidget: (widgetId: string) => void;
  selectedWidgetId?: string;
}

export function Chassis({
  widgets,
  onWidgetClick,
  onDeleteWidget,
  selectedWidgetId,
}: ChassisProps) {
  const { setNodeRef } = useDroppable({
    id: 'chassis',
    data: {
      type: 'chassis',
    },
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Store mouse position for grid snapping
    (e.currentTarget as any).__dropX = x;
    (e.currentTarget as any).__dropY = y;
  };

  return (
    <div className="h-full p-4 flex items-start justify-center overflow-auto">
      <div
        id="chassis-drop-zone"
        ref={(node) => {
          setNodeRef(node);
          if (node) {
            (node as any).__dropX = 0;
            (node as any).__dropY = 0;
          }
        }}
        onMouseMove={handleMouseMove}
        className="
          relative
          bg-black border-2 border-cyan-500/30
          rounded-lg
          flex-shrink-0
          mt-4
        "
        style={{
          width: GRID_CONFIG.columns * GRID_CONFIG.cellSize,
          height: GRID_CONFIG.rows * GRID_CONFIG.cellSize,
        }}
      >
        {/* Grid overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(6, 182, 212, 0.1) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(6, 182, 212, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: `${GRID_CONFIG.cellSize}px ${GRID_CONFIG.cellSize}px`,
          }}
        />

        {/* Widgets */}
        {widgets.map((widget) => (
          <WidgetCard
            key={widget.id}
            widget={widget}
            onClick={() => onWidgetClick(widget)}
            onDelete={() => onDeleteWidget(widget.id)}
            isSelected={widget.id === selectedWidgetId}
          />
        ))}

        {/* Empty state */}
        {widgets.length === 0 && (
          <div className="
            absolute inset-0
            flex items-center justify-center
            text-cyan-500/50
            text-lg
          ">
            Drag parts here to build your module
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * WIDGET CARD - DRAGGABLE WIDGET IN CHASSIS
 */
interface WidgetCardProps {
  widget: Widget;
  onClick: () => void;
  onDelete: () => void;
  isSelected: boolean;
}

function WidgetCard({ widget, onClick, onDelete, isSelected }: WidgetCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: widget.id,
    data: {
      type: 'widget',
      widget,
    },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        position: 'absolute',
        left: `${widget.position.x * GRID_CONFIG.cellSize}px`,
        top: `${widget.position.y * GRID_CONFIG.cellSize}px`,
        width: `${widget.size.width * GRID_CONFIG.cellSize}px`,
        height: `${widget.size.height * GRID_CONFIG.cellSize}px`,
        backgroundColor: `${widget.color}20`,
        borderColor: isSelected ? widget.color : `${widget.color}80`,
      }}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={`
        border-2 rounded-lg
        cursor-move
        transition-all
        ${isSelected ? 'border-cyan-400 ring-2 ring-cyan-400/50' : 'border-cyan-500/30'}
        ${isDragging ? 'opacity-50' : ''}
        hover:border-cyan-400
      `}
    >
      <div className="h-full p-1 flex flex-col">
        <div className="flex items-start justify-between gap-1">
          <div className="text-cyan-400 text-xs font-medium truncate flex-1">
            {widget.label}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="
              w-6 h-6
              flex items-center justify-center
              text-red-400 hover:text-red-300
              bg-red-500/20 hover:bg-red-500/40
              rounded
              transition-colors
              flex-shrink-0
            "
            aria-label="Delete widget"
          >
            <X size={14} />
          </button>
        </div>
        
        <div className="flex-1 flex items-center justify-center text-cyan-500/50 text-[10px]">
          {widget.type}
        </div>
      </div>
    </div>
  );
}

