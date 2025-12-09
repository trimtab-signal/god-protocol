'use client';

import { Widget } from '@/lib/types/modules';

/**
 * PROPERTIES PANEL - WIDGET CONFIGURATION
 * 
 * Right panel for editing selected widget properties.
 * Simple color picker and label input (child-friendly).
 */
interface PropertiesPanelProps {
  widget: Widget | null;
  onUpdate: (updates: Partial<Widget>) => void;
}

export function PropertiesPanel({ widget, onUpdate }: PropertiesPanelProps) {
  if (!widget) {
    return (
      <div className="h-full p-4 flex items-center justify-center">
        <p className="text-cyan-500/50 text-center">
          Select a widget to edit its properties
        </p>
      </div>
    );
  }

  const colors = [
    { name: 'Cyan', value: '#06b6d4' },
    { name: 'Magenta', value: '#ec4899' },
    { name: 'Yellow', value: '#eab308' },
    { name: 'Green', value: '#10b981' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Blue', value: '#3b82f6' },
  ];

  return (
    <div className="h-full p-4 space-y-6 overflow-y-auto">
      <h2 className="text-xl font-bold text-cyan-400">Properties</h2>

      {/* Label Input */}
      <div className="space-y-2">
        <label className="block text-cyan-500 text-sm font-medium">
          Label
        </label>
        <input
          type="text"
          value={widget.label}
          onChange={(e) => onUpdate({ label: e.target.value })}
          className="
            w-full px-4 py-3
            bg-black border border-cyan-500/30
            text-cyan-400
            rounded
            focus:outline-none focus:border-cyan-500
            min-h-[64px]
            text-lg
          "
          placeholder="Widget name"
        />
      </div>

      {/* Color Picker */}
      <div className="space-y-2">
        <label className="block text-cyan-500 text-sm font-medium">
          Color
        </label>
        <div className="grid grid-cols-3 gap-3">
          {colors.map((color) => (
            <button
              key={color.value}
              onClick={() => onUpdate({ color: color.value })}
              className={`
                h-16 w-full
                rounded-lg
                border-2
                transition-all
                hover:scale-105
                ${widget.color === color.value 
                  ? 'border-cyan-400 ring-2 ring-cyan-400/50' 
                  : 'border-cyan-500/30'
                }
              `}
              style={{ backgroundColor: color.value }}
              aria-label={`Select ${color.name} color`}
            />
          ))}
        </div>
      </div>

      {/* Widget Type Display */}
      <div className="space-y-2">
        <label className="block text-cyan-500 text-sm font-medium">
          Type
        </label>
        <div className="
          px-4 py-3
          bg-black border border-cyan-500/30
          text-cyan-400
          rounded
          text-lg
        ">
          {widget.type}
        </div>
      </div>

      {/* Size Display (read-only for now) */}
      <div className="space-y-2">
        <label className="block text-cyan-500 text-sm font-medium">
          Size
        </label>
        <div className="
          px-4 py-3
          bg-black border border-cyan-500/30
          text-cyan-400
          rounded
          text-lg
        ">
          {widget.size.width} × {widget.size.height}
        </div>
      </div>
    </div>
  );
}

