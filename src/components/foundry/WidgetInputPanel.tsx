'use client';

import { WidgetConfig, WidgetType, Priority } from './WidgetFoundry';

interface WidgetInputPanelProps {
  config: WidgetConfig;
  onChange: (config: WidgetConfig) => void;
}

/**
 * Input Panel - Column 1
 * 
 * Allows user to define widget properties:
 * - Type
 * - Label
 * - Priority
 * - Default Value
 */
export function WidgetInputPanel({ config, onChange }: WidgetInputPanelProps) {
  const updateConfig = (updates: Partial<WidgetConfig>) => {
    onChange({ ...config, ...updates });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <label className="block text-sm font-bold text-cyan-400 mb-2">
          Widget Type
        </label>
        <select
          value={config.type}
          onChange={(e) => {
            const newType = e.target.value as WidgetType;
            // Reset default value based on type
            const newDefault = getDefaultForType(newType);
            updateConfig({ type: newType, defaultValue: newDefault });
          }}
          className="
            w-full px-3 py-2
            bg-black border border-cyan-500/30
            text-cyan-400 rounded
            focus:outline-none focus:border-cyan-500
          "
        >
          <optgroup label="INPUT PRIMITIVES">
            <option value="toggle">Toggle</option>
            <option value="slider">Slider</option>
            <option value="button">Button</option>
            <option value="text-field">Text Field</option>
            <option value="text-area">Text Area</option>
            <option value="time-picker">Time Picker</option>
            <option value="date-picker">Date Picker</option>
            <option value="number-input">Number Input</option>
            <option value="dropdown">Dropdown</option>
            <option value="checkbox-list">Checkbox List</option>
          </optgroup>
          <optgroup label="OUTPUT PRIMITIVES">
            <option value="text-display">Text Display</option>
            <option value="number-display">Number Display</option>
            <option value="status-light">Status Light</option>
            <option value="progress-bar">Progress Bar</option>
            <option value="list">List</option>
            <option value="alert-banner">Alert Banner</option>
            <option value="sound">Sound</option>
          </optgroup>
          <optgroup label="LOGIC PRIMITIVES">
            <option value="if-then">If/Then</option>
            <option value="timer">Timer</option>
            <option value="counter">Counter</option>
            <option value="listener">Listener</option>
            <option value="broadcaster">Broadcaster</option>
            <option value="filter">Filter</option>
            <option value="transform">Transform</option>
            <option value="logic-wire">Logic Wire (Redstone)</option>
          </optgroup>
        </select>
      </div>

      <div>
        <label className="block text-sm font-bold text-cyan-400 mb-2">
          Label
        </label>
        <input
          type="text"
          value={config.label}
          onChange={(e) => updateConfig({ label: e.target.value })}
          placeholder="e.g., Perimeter Active"
          className="
            w-full px-3 py-2
            bg-black border border-cyan-500/30
            text-cyan-400 rounded
            focus:outline-none focus:border-cyan-500
            placeholder:text-cyan-500/50
          "
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-cyan-400 mb-2">
          Broadcast Priority
        </label>
        <select
          value={config.priority}
          onChange={(e) => updateConfig({ priority: e.target.value as Priority })}
          className="
            w-full px-3 py-2
            bg-black border border-cyan-500/30
            text-cyan-400 rounded
            focus:outline-none focus:border-cyan-500
          "
        >
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
        <p className="text-xs text-cyan-500/70 mt-1">
          How urgent is this message to the mesh?
        </p>
      </div>

      <div>
        <label className="block text-sm font-bold text-cyan-400 mb-2">
          Default Value
        </label>
        {config.type === 'toggle' ? (
          <select
            value={config.defaultValue ? 'true' : 'false'}
            onChange={(e) => updateConfig({ defaultValue: e.target.value === 'true' })}
            className="
              w-full px-3 py-2
              bg-black border border-cyan-500/30
              text-cyan-400 rounded
              focus:outline-none focus:border-cyan-500
            "
          >
            <option value="false">Off (false)</option>
            <option value="true">On (true)</option>
          </select>
        ) : config.type === 'counter' ? (
          <input
            type="number"
            value={config.defaultValue as number}
            onChange={(e) => updateConfig({ defaultValue: parseInt(e.target.value) || 0 })}
            className="
              w-full px-3 py-2
              bg-black border border-cyan-500/30
              text-cyan-400 rounded
              focus:outline-none focus:border-cyan-500
            "
          />
        ) : (
          <input
            type="text"
            value={config.defaultValue as string}
            onChange={(e) => updateConfig({ defaultValue: e.target.value })}
            placeholder="Default text"
            className="
              w-full px-3 py-2
              bg-black border border-cyan-500/30
              text-cyan-400 rounded
              focus:outline-none focus:border-cyan-500
              placeholder:text-cyan-500/50
            "
          />
        )}
      </div>

      <div>
        <label className="block text-sm font-bold text-cyan-400 mb-2">
          Module Name (Broadcast Channel)
        </label>
        <input
          type="text"
          value={config.moduleName || ''}
          onChange={(e) => updateConfig({ moduleName: e.target.value || undefined })}
          placeholder="e.g., perimeter, food, shields"
          className="
            w-full px-3 py-2
            bg-black border border-cyan-500/30
            text-cyan-400 rounded
            focus:outline-none focus:border-cyan-500
            placeholder:text-cyan-500/50
          "
        />
        <p className="text-xs text-cyan-500/70 mt-1">
          Used as the broadcast channel name
        </p>
      </div>

      {/* Logic Wire Specific Fields */}
      {config.type === 'logic-wire' && (
        <>
          <div>
            <label className="block text-sm font-bold text-cyan-400 mb-2">
              Listen Topic
            </label>
            <input
              type="text"
              value={config.listenTopic || ''}
              onChange={(e) => updateConfig({ listenTopic: e.target.value })}
              placeholder="e.g., food-status, perimeter-state"
              className="
                w-full px-3 py-2
                bg-black border border-cyan-500/30
                text-cyan-400 rounded
                focus:outline-none focus:border-cyan-500
                placeholder:text-cyan-500/50
              "
            />
            <p className="text-xs text-cyan-500/70 mt-1">
              The topic/channel to listen for (from other widgets)
            </p>
          </div>

          <div>
            <label className="block text-sm font-bold text-cyan-400 mb-2">
              Condition
            </label>
            <input
              type="text"
              value={config.condition || ''}
              onChange={(e) => updateConfig({ condition: e.target.value })}
              placeholder="e.g., EMPTY, true, CRITICAL"
              className="
                w-full px-3 py-2
                bg-black border border-cyan-500/30
                text-cyan-400 rounded
                focus:outline-none focus:border-cyan-500
                placeholder:text-cyan-500/50
              "
            />
            <p className="text-xs text-cyan-500/70 mt-1">
              Value that triggers the action (exact match)
            </p>
          </div>

          <div>
            <label className="block text-sm font-bold text-cyan-400 mb-2">
              Local Action
            </label>
            <textarea
              value={config.localAction || ''}
              onChange={(e) => updateConfig({ localAction: e.target.value })}
              placeholder="e.g., setAlert(true), setStatus('RED'), console.log('Triggered')"
              rows={3}
              className="
                w-full px-3 py-2
                bg-black border border-cyan-500/30
                text-cyan-400 rounded
                focus:outline-none focus:border-cyan-500
                placeholder:text-cyan-500/50
                font-mono text-sm
              "
            />
            <p className="text-xs text-cyan-500/70 mt-1">
              JavaScript code to execute when condition is met
            </p>
          </div>
        </>
      )}
    </div>
  );
}

function getDefaultForType(type: WidgetType): string | number | boolean {
  switch (type) {
    // Input primitives
    case 'toggle':
      return false;
    case 'slider':
    case 'number-input':
    case 'counter':
      return 0;
    case 'text-field':
    case 'text-area':
    case 'time-picker':
    case 'date-picker':
    case 'dropdown':
    case 'checkbox-list':
    case 'button':
      return '';
    
    // Output primitives
    case 'text-display':
    case 'number-display':
    case 'status-light':
    case 'progress-bar':
    case 'list':
    case 'alert-banner':
    case 'sound':
      return '';
    
    // Logic primitives
    case 'if-then':
    case 'timer':
    case 'listener':
    case 'broadcaster':
    case 'filter':
    case 'transform':
    case 'logic-wire':
      return '';
    
    // Legacy
    case 'text':
    case 'alert':
    case 'action':
    case 'status':
    case 'map':
      return '';
    
    default:
      return '';
  }
}

