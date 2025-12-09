'use client';

import { useDraggable } from '@dnd-kit/core';

const WIDGET_TYPES = [
  { type: 'toggle', label: 'Toggle', icon: '🔘', description: 'On/Off switch' },
  { type: 'slider', label: 'Slider', icon: '🎚️', description: 'Number range' },
  { type: 'button', label: 'Button', icon: '🔲', description: 'Trigger action' },
  { type: 'text', label: 'Text Field', icon: '📝', description: 'Input text' },
  { type: 'display', label: 'Display', icon: '📊', description: 'Show value' },
  { type: 'timer', label: 'Timer', icon: '⏱️', description: 'Countdown' },
  { type: 'counter', label: 'Counter', icon: '🔢', description: 'Track number' },
  { type: 'listener', label: 'Listener', icon: '👂', description: 'Watch value' },
  { type: 'broadcaster', label: 'Broadcaster', icon: '📡', description: 'Send to mesh' },
  { type: 'filter', label: 'Filter', icon: '🔍', description: 'Show subset' },
  { type: 'transform', label: 'Transform', icon: '🔄', description: 'Modify data' },
];

export function WidgetPalette() {
  return (
    <div className="space-y-2">
      {WIDGET_TYPES.map(widget => (
        <DraggableWidget key={widget.type} widget={widget} />
      ))}
    </div>
  );
}

function DraggableWidget({ widget }: { widget: typeof WIDGET_TYPES[number] }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: widget.type,
    data: widget,
  });
  
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`
        p-3
        bg-gray-800
        border border-gray-700
        rounded
        cursor-grab
        active:cursor-grabbing
        hover:border-cyan-500
        hover:bg-gray-700
        transition-all
        ${isDragging ? 'opacity-50' : ''}
      `}
    >
      <div className="flex items-center gap-3">
        <div className="text-2xl">{widget.icon}</div>
        <div className="flex-1">
          <div className="text-sm font-bold text-white">
            {widget.label}
          </div>
          <div className="text-xs text-gray-500">
            {widget.description}
          </div>
        </div>
      </div>
    </div>
  );
}

