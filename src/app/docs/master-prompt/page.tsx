'use client';

import { useState, useEffect } from 'react';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import Link from 'next/link';
import { Copy, Check, ExternalLink } from 'lucide-react';

/**
 * MASTER MODULE PROMPT PAGE
 * 
 * Layout: Fixed to viewport, NO page scrolling.
 * Prompt preview scrolls internally to fit all content on one screen.
 */
export default function MasterPromptPage() {
  const [copied, setCopied] = useState(false);
  const [promptText, setPromptText] = useState('Loading...');

  // Fetch prompt on client side
  useEffect(() => {
    fetch('/docs/MASTER_PROMPT.md')
      .then(res => res.text())
      .then(text => setPromptText(text))
      .catch(() => setPromptText('Failed to load prompt. Please check the file exists.'));
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="h-screen bg-black text-cyan-400 flex flex-col overflow-hidden p-3 sm:p-4">
      {/* Navigation */}
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      {/* Main Content - Fixed height, no scroll */}
      <div className="flex-1 flex flex-col min-h-0 pt-10 sm:pt-12 max-w-4xl mx-auto w-full">
        
        {/* Card Container */}
        <div className="flex-1 flex flex-col min-h-0 bg-black/80 border border-cyan-500/30 rounded-lg p-3 sm:p-4">
          
          {/* Header - Fixed */}
          <div className="flex items-center gap-2 mb-2 shrink-0">
            <span className="text-xl">📜</span>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl font-bold text-cyan-400">Master Module Prompt</h1>
              <p className="text-[10px] sm:text-xs text-cyan-500 uppercase tracking-wider">Complete Instructions for LLMs</p>
            </div>
          </div>

          {/* Instructions - Fixed, compact */}
          <div className="p-2 bg-blue-900/20 border border-blue-500/30 rounded mb-2 shrink-0">
            <h3 className="text-xs font-bold text-cyan-400 mb-1">How to Use:</h3>
            <ol className="text-[10px] sm:text-xs text-gray-300 space-y-0.5 list-decimal list-inside leading-tight">
              <li>Click "Copy Prompt" below</li>
              <li>Open any free LLM (Claude.ai, Poe.com, Perplexity, etc.)</li>
              <li>Paste the prompt into the LLM</li>
              <li>Describe the module you want to build</li>
              <li>Copy the generated code</li>
              <li>Go to <Link href="/workbench/forge" className="text-cyan-400 hover:underline">Nomad's Forge</Link> to validate and install</li>
            </ol>
          </div>

          {/* Buttons - Fixed */}
          <div className="flex gap-2 mb-2 shrink-0">
            <button
              onClick={handleCopy}
              className="flex-1 px-3 py-2 bg-cyan-600 hover:bg-cyan-500 rounded text-xs font-bold flex items-center justify-center gap-1 transition-colors"
            >
              {copied ? (
                <>
                  <Check size={14} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy size={14} />
                  Copy Prompt
                </>
              )}
            </button>
            <Link
              href="/workbench/forge"
              className="px-3 py-2 bg-purple-600 hover:bg-purple-500 rounded text-xs font-bold flex items-center justify-center gap-1 transition-colors"
            >
              <ExternalLink size={14} />
              Open Forge
            </Link>
          </div>

          {/* Prompt Preview - Fills remaining space, scrolls internally */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-1 shrink-0">
              <h3 className="text-xs font-bold text-cyan-400">Prompt Preview:</h3>
              <span className="text-[10px] text-gray-500">
                {promptText.length.toLocaleString()} chars
              </span>
            </div>
            <div className="flex-1 min-h-0 bg-gray-900 rounded border border-cyan-500/20 p-2 overflow-y-auto">
              <pre className="text-[10px] sm:text-xs font-mono text-gray-400 whitespace-pre-wrap">
                {promptText.substring(0, 2000)}...
              </pre>
            </div>
            <p className="text-[10px] text-gray-500 mt-1 shrink-0">
              (Full prompt copied when you click "Copy Prompt")
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}





