'use client';

import { ModulePage } from '@/components/core/ModulePage';
import { ModuleCard } from '@/components/core/ModuleCard';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { useSettingsStore } from '@/lib/store/settingsStore';
import { testLLMConnection } from '@/lib/services/llmProxy';
import { useState } from 'react';

/**
 * INTELLIGENCE SETTINGS PAGE - LOCAL ORACLE CONFIGURATION
 * 
 * Allows users to configure their personal LLM endpoint.
 * This maintains decentralization by using user-controlled infrastructure.
 */
export default function IntelligenceSettingsPage() {
  const { llm, updateLLM } = useSettingsStore();
  const [testResult, setTestResult] = useState<'IDLE' | 'TESTING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');

  const handleTestConnection = async () => {
    if (!llm.endpointUrl) {
      setTestResult('ERROR');
      setErrorMessage('Please enter an endpoint URL first.');
      return;
    }

    setTestResult('TESTING');
    setErrorMessage('');

    try {
      const success = await testLLMConnection();
      if (success) {
        setTestResult('SUCCESS');
        updateLLM({ isEnabled: true });
      } else {
        setTestResult('ERROR');
        setErrorMessage('Connection test failed. Check URL, CORS, and API key.');
      }
    } catch (error) {
      setTestResult('ERROR');
      setErrorMessage(
        error instanceof Error 
          ? error.message 
          : 'Connection test failed. Check URL, CORS, and API key.'
      );
    }
  };

  const statusColor = llm.isEnabled ? 'text-green-400' : 'text-red-400';
  const statusText = llm.isEnabled ? '✅ ACTIVE (DECENTRALIZED)' : '❌ INACTIVE';

  return (
    <ModulePage>
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      <div className="pt-10 sm:pt-12 flex-1 flex flex-col min-h-0">
        <ModuleCard 
          title="Local Oracle Configuration"
          subtitle="Harnessing Personal LLMs"
          icon="🧠"
        >
          <div className="space-y-1.5">
            {/* Status */}
            <div className="p-1.5 bg-gray-800/50 rounded border border-gray-700">
              <p className="text-xs font-bold text-white mb-0.5">
                Status: <span className={statusColor}>{statusText}</span>
              </p>
              <p className="text-[10px] text-gray-400">
                Your personal intelligence node is the only allowed connection. No central servers.
              </p>
            </div>

            {/* Endpoint URL */}
            <label className="block space-y-0.5">
              <span className="text-[10px] font-bold text-cyan-400">LLM Endpoint URL</span>
              <input
                type="url"
                placeholder="http://127.0.0.1:8080/v1/chat/completions"
                value={llm.endpointUrl}
                onChange={(e) => updateLLM({ endpointUrl: e.target.value })}
                className="w-full p-1.5 bg-black/40 border border-gray-700 rounded text-xs text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none"
              />
              <p className="text-[10px] text-gray-500">
                Local or self-hosted API (Ollama, LocalAI, vLLM)
              </p>
            </label>

            {/* Model Name */}
            <label className="block space-y-0.5">
              <span className="text-[10px] font-bold text-cyan-400">Model Name</span>
              <input
                type="text"
                placeholder="llama3-8b"
                value={llm.modelName}
                onChange={(e) => updateLLM({ modelName: e.target.value })}
                className="w-full p-1.5 bg-black/40 border border-gray-700 rounded text-xs text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none"
              />
              <p className="text-[10px] text-gray-500">
                Model identifier your endpoint expects
              </p>
            </label>

            {/* API Key */}
            <label className="block space-y-0.5">
              <span className="text-[10px] font-bold text-cyan-400">API Key (Optional)</span>
              <input
                type="password"
                placeholder="sk-..."
                value={llm.apiKey}
                onChange={(e) => updateLLM({ apiKey: e.target.value })}
                className="w-full p-1.5 bg-black/40 border border-gray-700 rounded text-xs text-white placeholder-gray-500 focus:border-cyan-500 focus:outline-none"
              />
              <p className="text-[10px] text-gray-500">
                Only if endpoint requires authentication
              </p>
            </label>

            {/* Test Button */}
            <button
              onClick={handleTestConnection}
              disabled={testResult === 'TESTING'}
              className={`w-full p-1.5 font-bold rounded text-xs transition-colors ${
                testResult === 'SUCCESS' 
                  ? 'bg-green-600 hover:bg-green-500' 
                  : testResult === 'ERROR' 
                  ? 'bg-red-600 hover:bg-red-500'
                  : testResult === 'TESTING'
                  ? 'bg-gray-600 cursor-not-allowed'
                  : 'bg-cyan-600 hover:bg-cyan-500'
              }`}
            >
              {testResult === 'TESTING' && '⏳ Testing...'}
              {testResult === 'SUCCESS' && '✅ Connection Verified!'}
              {testResult === 'ERROR' && '❌ Test Failed'}
              {testResult === 'IDLE' && '📡 Test Connection'}
            </button>

            {/* Error Message */}
            {testResult === 'ERROR' && errorMessage && (
              <div className="p-1.5 bg-red-900/20 border border-red-500/30 rounded text-[10px] text-red-400">
                {errorMessage}
              </div>
            )}

            {/* Info Box */}
            <div className="p-1.5 bg-blue-900/20 border border-blue-500/30 rounded">
              <p className="text-[10px] font-bold text-blue-400 mb-1">💡 How to Use</p>
              <ul className="text-[10px] text-gray-400 space-y-0.5 list-disc list-inside">
                <li>Run a local LLM server (Ollama, LocalAI, etc.)</li>
                <li>Enter the API endpoint URL</li>
                <li>Test the connection</li>
                <li>Use in modules that require AI assistance</li>
              </ul>
            </div>
          </div>
        </ModuleCard>
      </div>
    </ModulePage>
  );
}





