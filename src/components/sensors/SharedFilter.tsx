'use client';

import { useState } from 'react';
import { Volume2, Sun, Wind, Heart, X } from 'lucide-react';
import { useSensorStore } from '@/lib/store/sensorStore';

/**
 * SHARED FILTER
 * 
 * Collective regulation tool for sensory needs.
 * Broadcasts REQUEST_QUIET, REQUEST_DIM, etc. to create a "quiet bubble" across the mesh.
 */
export function SharedFilter() {
  const { requestRegulation, localRegulation, clearRegulation } = useSensorStore();
  const [activeRequest, setActiveRequest] = useState<string | null>(null);

  const handleRequest = (type: 'QUIET' | 'DIM' | 'COOL' | 'CALM', priority: 'LOW' | 'MEDIUM' | 'HIGH' = 'MEDIUM') => {
    requestRegulation(type, priority);
    setActiveRequest(type);
    
    // Auto-clear after 30 minutes
    setTimeout(() => {
      clearRegulation();
      setActiveRequest(null);
    }, 30 * 60 * 1000);
  };

  const handleClear = () => {
    clearRegulation();
    setActiveRequest(null);
  };

  const regulationButtons = [
    { type: 'QUIET' as const, icon: Volume2, label: 'Request Quiet', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/50' },
    { type: 'DIM' as const, icon: Sun, label: 'Request Dim', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/50' },
    { type: 'COOL' as const, icon: Wind, label: 'Request Cool', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/50' },
    { type: 'CALM' as const, icon: Heart, label: 'Request Calm', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/50' },
  ];

  return (
    <div className="p-6 bg-black border border-cyan-500/30 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-cyan-400">SHARED FILTER</h2>
        {activeRequest && (
          <button
            onClick={handleClear}
            className="px-3 py-1 bg-red-500/20 border border-red-500/50 rounded text-red-400 text-sm hover:bg-red-500/30"
          >
            <X size={16} className="inline mr-1" />
            Clear
          </button>
        )}
      </div>

      <p className="text-sm text-gray-400 mb-4">
        Broadcast sensory regulation requests to create a collective "quiet bubble" across the mesh.
      </p>

      {/* Regulation Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {regulationButtons.map((btn) => {
          const Icon = btn.icon;
          const isActive = activeRequest === btn.type;
          
          return (
            <button
              key={btn.type}
              onClick={() => handleRequest(btn.type, 'MEDIUM')}
              className={`
                p-4 rounded-lg border-2 transition-all
                ${isActive 
                  ? `${btn.bg} ${btn.border} ${btn.color} border-2` 
                  : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-600'
                }
              `}
            >
              <Icon size={24} className="mb-2" />
              <div className="text-sm font-medium">{btn.label}</div>
            </button>
          );
        })}
      </div>

      {/* Current Regulation Status */}
      <div className="p-4 bg-gray-900 rounded border border-cyan-500/30">
        <div className="text-sm font-bold text-cyan-400 mb-2">Current Regulation</div>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-400">Volume:</span>
            <span className="text-cyan-400">{(localRegulation.volume * 100).toFixed(0)}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Brightness:</span>
            <span className="text-cyan-400">{(localRegulation.brightness * 100).toFixed(0)}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Broadcast Priority:</span>
            <span className="text-cyan-400">{localRegulation.broadcastPriority}</span>
          </div>
        </div>
      </div>

      {activeRequest && (
        <div className="mt-4 p-3 bg-cyan-500/10 border border-cyan-500/50 rounded text-sm text-cyan-400">
          <div className="font-bold">Active Request: {activeRequest}</div>
          <div className="text-xs text-cyan-500 mt-1">
            All peers will auto-adjust for 30 minutes. Creating quiet bubble...
          </div>
        </div>
      )}
    </div>
  );
}

