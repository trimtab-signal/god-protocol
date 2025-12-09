'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { WidgetInputPanel } from './WidgetInputPanel';
import { WidgetPreview } from './WidgetPreview';
import { CodeOutput } from './CodeOutput';
import { generateWidgetCode } from '@/lib/foundry/codeGenerator';

export type WidgetType = 'toggle' | 'counter' | 'text' | 'alert' | 'action' | 'logic-wire';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface WidgetConfig {
  type: WidgetType;
  label: string;
  priority: Priority;
  defaultValue: string | number | boolean;
  moduleName?: string; // For broadcast channel
  // Logic Wire specific config
  listenTopic?: string; // Topic to listen for (e.g., 'food-status', 'perimeter-state')
  condition?: string; // Condition to check (e.g., 'EMPTY', 'true', 'CRITICAL')
  localAction?: string; // Local action to execute (e.g., 'setAlert(true)', 'setStatus("RED")')
}

/**
 * WIDGET FOUNDRY - Main Interface
 * 
 * Three-column layout:
 * 1. Input Definition (Controls)
 * 2. Live Preview
 * 3. Code Output (Blueprint)
 */
export function WidgetFoundry() {
  const [config, setConfig] = useState<WidgetConfig>({
    type: 'toggle',
    label: 'Perimeter Active',
    priority: 'MEDIUM',
    defaultValue: false,
    moduleName: 'perimeter',
  });

  const [copied, setCopied] = useState(false);
  const generatedCode = generateWidgetCode(config);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="h-screen flex flex-col pt-16">
      {/* Header */}
      <div className="px-6 py-4 border-b border-cyan-500/30">
        <h1 className="text-2xl font-bold text-cyan-400">WIDGET FOUNDRY</h1>
        <p className="text-sm text-cyan-500/80 mt-1">
          Build custom widgets. Copy the blueprint into your module.
        </p>
      </div>

      {/* Three-Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Column 1: Input Definition */}
        <div className="w-80 border-r border-cyan-500/30 overflow-y-auto">
          <WidgetInputPanel config={config} onChange={setConfig} />
        </div>

        {/* Column 2: Live Preview */}
        <div className="flex-1 flex items-center justify-center bg-black/50 p-8">
          <WidgetPreview config={config} />
        </div>

        {/* Column 3: Code Output */}
        <div className="w-96 border-l border-cyan-500/30 flex flex-col">
          <div className="p-4 border-b border-cyan-500/30 flex items-center justify-between">
            <h2 className="text-lg font-bold text-cyan-400">BLUEPRINT</h2>
            <button
              onClick={handleCopy}
              className="
                px-3 py-1.5
                bg-cyan-600/20 hover:bg-cyan-600/30
                border border-cyan-500/50
                rounded
                text-cyan-400 text-sm
                flex items-center gap-2
                transition-all
              "
            >
              {copied ? (
                <>
                  <Check size={16} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={16} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <CodeOutput code={generatedCode} />
        </div>
      </div>
    </div>
  );
}

