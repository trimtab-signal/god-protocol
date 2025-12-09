'use client';

import { useState } from 'react';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { ModuleCard } from '@/components/core/ModuleCard';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useHaptics } from '@/lib/hooks/useHaptics';

type Manual = 'operator' | 'artificer' | 'architect' | null;

/**
 * MISSION BRIEFING PACKAGE
 * 
 * Hierarchical briefing system that meets users at their intelligence level.
 * Three constitutional manuals for different user types.
 */
export default function BriefingPage() {
  const router = useRouter();
  const { trigger } = useHaptics();
  const [selectedManual, setSelectedManual] = useState<Manual>(null);
  const [manualContent, setManualContent] = useState<string>('');

  const loadManual = async (manual: Manual) => {
    if (!manual) return;
    
    trigger('light');
    
    try {
      const manualFile = manual === 'operator' 
        ? 'MANUAL_I_FIELD_OPERATOR.md'
        : manual === 'artificer'
        ? 'MANUAL_II_ARTIFICER.md'
        : 'MANUAL_III_ARCHITECT.md';
      
      const response = await fetch(`/docs/${manualFile}`);
      if (!response.ok) throw new Error('Failed to fetch');
      const text = await response.text();
      setManualContent(text);
      setSelectedManual(manual);
    } catch (error) {
      console.error('Failed to load manual:', error);
      setManualContent('Failed to load manual. Please check the file exists.');
    }
  };

  const manuals = [
    {
      id: 'operator' as Manual,
      title: 'I. The Field Operator\'s Log',
      audience: 'The Participant / Child (Ages 8+)',
      mission: 'Keep the Shield Generator Green',
      metric: 'Resonance (Hz)',
      icon: '🎮',
      color: 'cyan',
      role: 'FIELD OPERATOR (The Sensor/Participant)',
    },
    {
      id: 'artificer' as Manual,
      title: 'II. The Artificer\'s Fabrication Guide',
      audience: 'The Maker / Engineer / Technician',
      mission: 'Execute the VPI Process (Cure the Resin)',
      metric: 'Constitutional Score',
      icon: '⚒️',
      color: 'amber',
      role: 'ARTIFICER (The Maker/Engineer)',
    },
    {
      id: 'architect' as Manual,
      title: 'III. The Architect\'s Mandate',
      audience: 'The Strategist / Leader / Philosopher',
      mission: 'Execute the Abdication Ceremony',
      metric: '57.7% Network Stability',
      icon: '🏛️',
      color: 'purple',
      role: 'ARCHITECT (The Strategist/Trimtab)',
    },
  ];

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden p-3 sm:p-6 relative z-10">
      {/* Navigation */}
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0 max-w-7xl mx-auto w-full pt-10 sm:pt-12">
        
        {/* Header */}
        <div className="mb-4 sm:mb-6 shrink-0">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black mb-2 text-cyan-400">
            G.O.D. PROTOCOL: MISSION BRIEFING PACKAGE
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">
            Choose your path. Three constitutional manuals for different intelligence levels.
          </p>
        </div>

        {/* Manual Selection Grid */}
        {!selectedManual && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 flex-1 min-h-0">
            {manuals.map((manual, index) => (
              <motion.button
                key={manual.id}
                onClick={() => loadManual(manual.id)}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="
                  group
                  p-4 sm:p-5
                  bg-gray-900/60 border border-gray-800
                  hover:border-cyan-500/50
                  rounded-xl
                  shadow-2xl
                  transition-all
                  duration-300
                  cursor-pointer
                  flex
                  flex-col
                  justify-between
                  text-left
                "
              >
                <div>
                  <span className="text-3xl sm:text-4xl mb-2 sm:mb-3 block group-hover:scale-110 transition-transform">
                    {manual.icon}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-white mb-1 group-hover:text-cyan-400 transition-colors">
                    {manual.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                    {manual.audience}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-700/50">
                  <p className="text-xs font-bold text-cyan-400 mb-1">Mission:</p>
                  <p className="text-sm sm:text-base text-white mb-1">{manual.mission}</p>
                  <p className="text-xs font-mono text-gray-500">{manual.metric}</p>
                </div>
              </motion.button>
            ))}
          </div>
        )}

        {/* Manual Content */}
        <AnimatePresence>
          {selectedManual && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <ModuleCard
                title={manuals.find(m => m.id === selectedManual)?.title || 'Manual'}
                subtitle="Mission Briefing"
                icon={manuals.find(m => m.id === selectedManual)?.icon || '📜'}
                actions={
                  <button
                    onClick={() => {
                      trigger('light');
                      setSelectedManual(null);
                      setManualContent('');
                    }}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded text-sm font-bold transition-colors"
                  >
                    ← Back to Selection
                  </button>
                }
              >
                <div className="text-sm text-gray-300 leading-relaxed space-y-3">
                  {manualContent.split('\n').map((line, idx) => {
                    const trimmed = line.trim();
                    
                    // Headers
                    if (trimmed.startsWith('# ')) {
                      return <h1 key={idx} className="text-xl font-bold text-cyan-400 mb-4 mt-6">{trimmed.replace(/^#+ /, '')}</h1>;
                    }
                    if (trimmed.startsWith('## ')) {
                      return <h2 key={idx} className="text-lg font-bold text-cyan-400 mb-3 mt-6">{trimmed.replace(/^#+ /, '')}</h2>;
                    }
                    if (trimmed.startsWith('### ')) {
                      return <h3 key={idx} className="text-base font-bold text-cyan-400 mb-2 mt-4">{trimmed.replace(/^#+ /, '')}</h3>;
                    }
                    
                    // Horizontal rules
                    if (trimmed.startsWith('---')) {
                      return <hr key={idx} className="border-cyan-500/30 my-4" />;
                    }
                    
                    // Tables - simple rendering
                    if (trimmed.startsWith('|') && !trimmed.includes('---')) {
                      const cells = trimmed.split('|').filter(c => c.trim()).map(c => c.trim());
                      return (
                        <div key={idx} className="flex gap-2 text-xs mb-2">
                          {cells.map((cell, cellIdx) => (
                            <div key={cellIdx} className="flex-1 p-2 bg-gray-900/50 border border-cyan-500/20 rounded">
                              <span dangerouslySetInnerHTML={{ 
                                __html: cell.replace(/\*\*(.*?)\*\*/g, '<strong class="text-cyan-400">$1</strong>')
                              }} />
                            </div>
                          ))}
                        </div>
                      );
                    }
                    
                    // Empty lines
                    if (trimmed === '') {
                      return <div key={idx} className="h-2" />;
                    }
                    
                    // Regular text with formatting
                    const formatted = trimmed
                      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-cyan-400 font-bold">$1</strong>')
                      .replace(/\*(.*?)\*/g, '<em class="text-cyan-500">$1</em>')
                      .replace(/`(.*?)`/g, '<code class="bg-gray-900 px-1 rounded text-cyan-300 font-mono text-xs">$1</code>');
                    
                    return <p key={idx} className="text-gray-300" dangerouslySetInnerHTML={{ __html: formatted }} />;
                  })}
                </div>
              </ModuleCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}





