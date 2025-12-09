'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, Plus, Minus } from 'lucide-react';
import { WidgetConfig } from './WidgetFoundry';

interface WidgetPreviewProps {
  config: WidgetConfig;
}

/**
 * Live Preview - Column 2
 * 
 * Renders a functional preview of the widget as it's being defined.
 */
export function WidgetPreview({ config }: WidgetPreviewProps) {
  const [value, setValue] = useState(config.defaultValue);

  // Update value when default changes
  useEffect(() => {
    setValue(config.defaultValue);
  }, [config.defaultValue]);

  const getPriorityColor = () => {
    switch (config.priority) {
      case 'CRITICAL':
        return 'border-red-500 bg-red-500/10';
      case 'HIGH':
        return 'border-yellow-500 bg-yellow-500/10';
      case 'MEDIUM':
        return 'border-cyan-500 bg-cyan-500/10';
      case 'LOW':
        return 'border-gray-500 bg-gray-500/10';
    }
  };

  const renderWidget = () => {
    switch (config.type) {
      case 'toggle':
        return (
          <div className="p-4 bg-gray-900 rounded-lg border border-cyan-500/30">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-bold text-white">{config.label}</span>
              <button
                onClick={() => setValue(!value)}
                className={`
                  relative w-14 h-8 rounded-full transition-colors
                  ${value ? 'bg-cyan-500' : 'bg-gray-600'}
                `}
              >
                <div
                  className={`
                    absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform
                    ${value ? 'translate-x-6' : 'translate-x-0'}
                  `}
                />
              </button>
            </label>
          </div>
        );

      case 'counter':
        return (
          <div className={`p-4 rounded-lg border ${getPriorityColor()}`}>
            <div className="text-sm text-cyan-400 mb-2">{config.label}</div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setValue((v: number) => (v as number) - 1)}
                className="w-10 h-10 rounded bg-cyan-600/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400 hover:bg-cyan-600/30"
              >
                <Minus size={20} />
              </button>
              <div className="text-3xl font-bold text-cyan-400 font-mono min-w-[80px] text-center">
                {value as number}
              </div>
              <button
                onClick={() => setValue((v: number) => (v as number) + 1)}
                className="w-10 h-10 rounded bg-cyan-600/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400 hover:bg-cyan-600/30"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
        );

      case 'text':
        return (
          <div className={`p-4 rounded-lg border ${getPriorityColor()}`}>
            <div className="text-sm text-cyan-400 mb-2">{config.label}</div>
            <input
              type="text"
              value={value as string}
              onChange={(e) => setValue(e.target.value)}
              className="w-full px-3 py-2 bg-black border border-cyan-500/30 rounded text-cyan-400 focus:outline-none focus:border-cyan-500"
              placeholder="Enter text..."
            />
          </div>
        );

      case 'alert':
        return (
          <div className={`p-4 rounded-lg border ${getPriorityColor()}`}>
            <button
              onClick={() => {
                // Simulate alert
                console.log('ALERT TRIGGERED:', config.label);
              }}
              className="w-full px-6 py-4 bg-red-600/20 border-2 border-red-500 rounded-lg flex items-center justify-center gap-3 text-red-400 font-bold hover:bg-red-600/30 transition-all"
            >
              <AlertTriangle size={24} />
              <span>{config.label}</span>
            </button>
          </div>
        );

      case 'action':
        return (
          <div className={`p-4 rounded-lg border ${getPriorityColor()}`}>
            <button
              onClick={() => {
                console.log('ACTION TRIGGERED:', config.label);
              }}
              className="w-full px-6 py-4 bg-cyan-600/20 border-2 border-cyan-500 rounded-lg text-cyan-400 font-bold hover:bg-cyan-600/30 transition-all"
            >
              {config.label}
            </button>
          </div>
        );

      case 'logic-wire':
        return (
          <div className="p-3 text-xs font-mono rounded border border-gray-700 bg-gray-900 text-gray-500">
            <div className="font-bold mb-1 text-cyan-400">{config.label}</div>
            <div>Listening: <span className="text-cyan-400">{config.listenTopic || 'status'}</span></div>
            <div>Condition: <span className="text-yellow-400">{config.condition || 'true'}</span></div>
            <div className="mt-1 text-gray-400">State: <span className="text-cyan-300">OFFLINE</span></div>
            <div className="mt-2 text-xs text-purple-400">⚡ Logic Wire (Redstone)</div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-4 text-center">
        <h3 className="text-lg font-bold text-cyan-400 mb-1">LIVE PREVIEW</h3>
        <p className="text-xs text-cyan-500/70">
          Interactive preview • Priority: {config.priority}
        </p>
      </div>
      {renderWidget()}
    </div>
  );
}

