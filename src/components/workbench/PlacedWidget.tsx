'use client';

import { WORKBENCH_SNAP_POINTS } from '@/lib/math/constants';

interface PlacedWidgetProps {
  widget: {
    id: string;
    type: string;
    config: any;
  };
  snapPoint: typeof WORKBENCH_SNAP_POINTS[number];
  onRemove: () => void;
}

function getWidgetIcon(type: string): string {
  const icons: Record<string, string> = {
    'toggle': '🔘',
    'slider': '🎚️',
    'button': '🔲',
    'text': '📝',
    'display': '📊',
    'timer': '⏱️',
    'counter': '🔢',
    'listener': '👂',
    'broadcaster': '📡',
    'filter': '🔍',
    'transform': '🔄',
  };
  return icons[type] || '📦';
}

export function PlacedWidget({ widget, snapPoint, onRemove }: PlacedWidgetProps) {
  return (
    <div
      className="absolute"
      style={{
        left: `${snapPoint.x}%`,
        top: `${snapPoint.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      <div className="
        group
        relative
        w-[120px]
        p-2
        bg-surface/90
        backdrop-blur-sm
        border border-border-base
        rounded-lg
        shadow-lg
        hover:border-primary
        transition-all duration-normal
      ">
        {/* Geometric indicator */}
        <div className="
          absolute -top-1.5 -right-1.5
          w-5 h-5
          bg-primary
          rounded-full
          flex items-center justify-center
          text-[10px] font-bold
          text-void
        ">
          {snapPoint.type === 'CORE' ? '⬡' : '◆'}
        </div>
        
        {/* Remove button */}
        <button
          onClick={onRemove}
          className="
            absolute -top-1.5 -left-1.5
            w-5 h-5
            bg-alert
            rounded-full
            flex items-center justify-center
            text-void text-xs
            opacity-0 group-hover:opacity-100
            transition-opacity
            hover:bg-alert/80
            z-button
          "
        >
          ×
        </button>
        
        {/* Widget content */}
        <div className="text-center">
          <div className="text-xl mb-1">
            {getWidgetIcon(widget.type)}
          </div>
          <div className="text-xs font-bold text-primary truncate">
            {widget.type}
          </div>
          <div className="text-[9px] text-text-dim truncate">
            {snapPoint.label}
          </div>
        </div>
      </div>
    </div>
  );
}

