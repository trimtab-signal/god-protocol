'use client';

import { useDraggable } from '@dnd-kit/core';
import { WIDGET_TEMPLATES } from '@/lib/types/modules';
import { 
  ToggleLeft, Hash, AlertTriangle, Circle, Type, Map,
  GripVertical, Square, FileText, Clock, Calendar, ChevronDown, CheckSquare,
  BarChart, LineChart, List, Volume2,
  GitBranch, Timer, Ear, Radio, Filter, RefreshCw
} from 'lucide-react';

/**
 * PARTS BIN - DRAGGABLE COMPONENT PALETTE
 * 
 * Left panel containing all available widget templates organized by category.
 * The complete parts bin for building anything.
 */
export function PartsBin() {
  // Organize templates by category
  const inputWidgets = WIDGET_TEMPLATES.filter(t => 
    ['toggle', 'slider', 'button', 'text-field', 'text-area', 'time-picker', 
     'date-picker', 'number-input', 'dropdown', 'checkbox-list'].includes(t.type)
  );
  
  const outputWidgets = WIDGET_TEMPLATES.filter(t => 
    ['text-display', 'number-display', 'status-light', 'progress-bar', 
     'chart', 'list', 'alert-banner', 'sound'].includes(t.type)
  );
  
  const logicWidgets = WIDGET_TEMPLATES.filter(t => 
    ['if-then', 'timer', 'counter', 'listener', 'broadcaster', 
     'filter', 'transform', 'logic-wire'].includes(t.type)
  );
  
  const legacyWidgets = WIDGET_TEMPLATES.filter(t => 
    !inputWidgets.includes(t) && !outputWidgets.includes(t) && !logicWidgets.includes(t)
  );

  return (
    <div className="p-2 space-y-3">
      {/* INPUT PRIMITIVES */}
      <div>
        <div className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1.5 px-1">
          Inputs
        </div>
        <div className="space-y-1.5">
          {inputWidgets.map((template) => (
            <DraggablePart key={template.type} template={template} />
          ))}
        </div>
      </div>

      {/* OUTPUT PRIMITIVES */}
      <div>
        <div className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1.5 px-1">
          Outputs
        </div>
        <div className="space-y-1.5">
          {outputWidgets.map((template) => (
            <DraggablePart key={template.type} template={template} />
          ))}
        </div>
      </div>

      {/* LOGIC PRIMITIVES */}
      <div>
        <div className="text-[10px] font-bold text-secondary uppercase tracking-wider mb-1.5 px-1">
          Logic
        </div>
        <div className="space-y-1.5">
          {logicWidgets.map((template) => (
            <DraggablePart key={template.type} template={template} />
          ))}
        </div>
      </div>

      {/* LEGACY */}
      {legacyWidgets.length > 0 && (
        <div>
          <div className="text-[10px] font-bold text-text-dim uppercase tracking-wider mb-1.5 px-1">
            Legacy
          </div>
          <div className="space-y-1.5">
            {legacyWidgets.map((template) => (
              <DraggablePart key={template.type} template={template} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface DraggablePartProps {
  template: typeof WIDGET_TEMPLATES[number];
}

function DraggablePart({ template }: DraggablePartProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: template.type,
    data: {
      type: 'template',
      template,
    },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const IconComponent = getIconComponent(template.icon);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        p-2
        bg-void border border-border-base
        rounded-lg
        cursor-grab active:cursor-grabbing
        hover:border-primary hover:bg-primary/10
        transition-all duration-normal
        ${isDragging ? 'opacity-50' : ''}
      `}
    >
      <div className="flex items-center gap-2">
        <div className="text-primary shrink-0">
          <IconComponent size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-primary font-medium text-sm truncate">
            {template.label}
          </div>
          <div className="text-text-dim text-[10px] truncate">
            {template.description}
          </div>
        </div>
      </div>
    </div>
  );
}

function getIconComponent(iconName: string) {
  const icons: Record<string, React.ComponentType<any>> = {
    // Input
    ToggleLeft,
    GripVertical,
    Square,
    Type,
    FileText,
    Clock,
    Calendar,
    Hash,
    ChevronDown,
    CheckSquare,
    // Output
    BarChart,
    LineChart,
    List,
    Volume2,
    // Logic
    GitBranch,
    Timer,
    Ear,
    Radio,
    Filter,
    RefreshCw,
    // Legacy
    AlertTriangle,
    Circle,
    Map,
  };
  
  return icons[iconName] || Box;
}

// Fallback icon
function Box({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    </svg>
  );
}

