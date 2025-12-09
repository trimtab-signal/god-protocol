'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { phenixHaptics, HAPTIC_PATTERNS, HapticPatternName } from '@/lib/phenix/haptics';
import { usePhenixStore } from '@/lib/store/phenixStore';
import { useResponsive } from '@/lib/hooks/useResponsive';

/**
 * SENSORY REGULATION DASHBOARD
 * 
 * Haptic patterns and sensory tools for neurodivergent users.
 * Designed to provide grounding, calming, and focus through
 * tactile feedback from the Phenix Communicator.
 */

interface SensoryTool {
  id: HapticPatternName;
  name: string;
  icon: string;
  color: 'primary' | 'success' | 'warning' | 'secondary' | 'alert';
  description: string;
  category: 'calming' | 'alert' | 'feedback';
}

const SENSORY_TOOLS: SensoryTool[] = [
  // Calming tools
  {
    id: 'heartbeat',
    name: 'Heartbeat',
    icon: '💓',
    color: 'primary',
    description: 'Slow, rhythmic pulse for grounding. Mimics resting heart rate.',
    category: 'calming',
  },
  {
    id: 'breathe',
    name: 'Breathe',
    icon: '🌊',
    color: 'success',
    description: 'Match your breath to the pattern. 4 seconds in, 4 seconds out.',
    category: 'calming',
  },
  {
    id: 'wave',
    name: 'Ocean Wave',
    icon: '🏖️',
    color: 'primary',
    description: 'Gentle oscillation like ocean waves on the shore.',
    category: 'calming',
  },
  
  // Focus tools
  {
    id: 'tap',
    name: 'Focus Tap',
    icon: '🎯',
    color: 'warning',
    description: 'Sharp single tap for attention reset.',
    category: 'alert',
  },
  {
    id: 'doubleTap',
    name: 'Double Tap',
    icon: '👆',
    color: 'warning',
    description: 'Two quick taps for confirmation.',
    category: 'alert',
  },
  {
    id: 'pulse',
    name: 'Pulse',
    icon: '⚡',
    color: 'secondary',
    description: 'Triple pulse for notifications.',
    category: 'alert',
  },
  
  // Feedback tools
  {
    id: 'success',
    name: 'Success',
    icon: '✅',
    color: 'success',
    description: 'Rising pattern for positive feedback.',
    category: 'feedback',
  },
  {
    id: 'warning',
    name: 'Warning',
    icon: '⚠️',
    color: 'warning',
    description: 'Attention-getting escalating pattern.',
    category: 'feedback',
  },
  {
    id: 'error',
    name: 'Error',
    icon: '❌',
    color: 'alert',
    description: 'Double buzz for negative feedback.',
    category: 'feedback',
  },
];

export default function SensoryDashboard() {
  const router = useRouter();
  const responsive = useResponsive();
  const { connectionStatus, hapticIntensity, setHapticIntensity } = usePhenixStore();
  
  const [activePattern, setActivePattern] = useState<string | null>(null);
  const [continuousMode, setContinuousMode] = useState<string | null>(null);
  
  // Group tools by category
  const calmingTools = SENSORY_TOOLS.filter(t => t.category === 'calming');
  const alertTools = SENSORY_TOOLS.filter(t => t.category === 'alert');
  const feedbackTools = SENSORY_TOOLS.filter(t => t.category === 'feedback');
  
  // Handle tool trigger
  const handleTrigger = async (tool: SensoryTool) => {
    if (connectionStatus !== 'connected') {
      alert('Connect your Phenix device first');
      return;
    }
    
    // Stop any continuous mode
    if (continuousMode) {
      phenixHaptics.stop();
      setContinuousMode(null);
    }
    
    setActivePattern(tool.id);
    await phenixHaptics.play(tool.id);
    
    // Clear active state after animation
    setTimeout(() => setActivePattern(null), 2000);
  };
  
  // Start continuous calming mode
  const handleStartCalming = async (pattern: 'heartbeat' | 'breathe') => {
    if (connectionStatus !== 'connected') {
      alert('Connect your Phenix device first');
      return;
    }
    
    if (continuousMode === pattern) {
      // Stop
      phenixHaptics.stop();
      setContinuousMode(null);
    } else {
      // Start
      phenixHaptics.stop();
      setContinuousMode(pattern);
      
      if (pattern === 'heartbeat') {
        phenixHaptics.startCalming();
      } else {
        phenixHaptics.startBreathing();
      }
    }
  };
  
  // Handle intensity change
  const handleIntensityChange = (value: number) => {
    setHapticIntensity(value);
    phenixHaptics.setIntensity(value);
  };
  
  return (
    <div className="min-h-screen bg-void p-md">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-xl">
          <button
            onClick={() => router.push('/')}
            className="text-text-muted hover:text-primary transition-colors mb-md"
          >
            ← Back to Home
          </button>
          
          <h1 className={`${responsive.text['4xl']} font-black text-primary mb-sm`}>
            🧠 Sensory Regulation
          </h1>
          <p className="text-text-muted">
            Your Phenix Communicator provides haptic patterns to help regulate your nervous system.
            {connectionStatus !== 'connected' && (
              <span className="text-alert ml-sm">
                ⚠️ Phenix not connected
              </span>
            )}
          </p>
        </div>
        
        {/* Intensity Control */}
        <div className="mb-xl p-lg bg-surface border border-border-base rounded-xl">
          <div className="flex items-center justify-between mb-md">
            <h3 className="text-lg font-bold text-text-main">
              Haptic Intensity
            </h3>
            <span className="text-primary font-mono">
              {Math.round(hapticIntensity * 100)}%
            </span>
          </div>
          
          <input
            type="range"
            min="0"
            max="100"
            value={hapticIntensity * 100}
            onChange={(e) => handleIntensityChange(parseInt(e.target.value) / 100)}
            className="w-full h-2 bg-surface-dim rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-6
              [&::-webkit-slider-thumb]:h-6
              [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-primary
              [&::-webkit-slider-thumb]:cursor-pointer
            "
          />
          
          <div className="flex justify-between text-xs text-text-dim mt-sm">
            <span>Gentle</span>
            <span>Medium</span>
            <span>Strong</span>
          </div>
        </div>
        
        {/* Continuous Calming Section */}
        <div className="mb-xl">
          <h2 className="text-xl font-bold text-text-main mb-md">
            🧘 Continuous Calming
          </h2>
          <p className="text-sm text-text-muted mb-lg">
            Start a continuous pattern for extended regulation sessions.
          </p>
          
          <div className={`grid ${responsive.grid.cols2} gap-md`}>
            <motion.button
              onClick={() => handleStartCalming('heartbeat')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                p-lg
                bg-surface border-2
                rounded-xl
                text-left
                transition-all
                ${continuousMode === 'heartbeat'
                  ? 'border-primary shadow-glow-primary'
                  : 'border-border-base hover:border-primary/50'
                }
              `}
            >
              <div className="text-5xl mb-md">💓</div>
              <h3 className="text-lg font-bold text-primary mb-sm">
                Heartbeat Mode
              </h3>
              <p className="text-sm text-text-muted">
                Continuous heartbeat pattern. Good for anxiety and grounding.
              </p>
              <div className="mt-md text-xs font-bold">
                {continuousMode === 'heartbeat' ? (
                  <span className="text-success">● Running - Tap to stop</span>
                ) : (
                  <span className="text-text-dim">Tap to start</span>
                )}
              </div>
            </motion.button>
            
            <motion.button
              onClick={() => handleStartCalming('breathe')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                p-lg
                bg-surface border-2
                rounded-xl
                text-left
                transition-all
                ${continuousMode === 'breathe'
                  ? 'border-success shadow-glow-success'
                  : 'border-border-base hover:border-success/50'
                }
              `}
            >
              <div className="text-5xl mb-md">🌊</div>
              <h3 className="text-lg font-bold text-success mb-sm">
                Breathing Mode
              </h3>
              <p className="text-sm text-text-muted">
                Synchronized breathing pattern. Helps with panic and overwhelm.
              </p>
              <div className="mt-md text-xs font-bold">
                {continuousMode === 'breathe' ? (
                  <span className="text-success">● Running - Tap to stop</span>
                ) : (
                  <span className="text-text-dim">Tap to start</span>
                )}
              </div>
            </motion.button>
          </div>
        </div>
        
        {/* Calming Tools */}
        <div className="mb-xl">
          <h2 className="text-xl font-bold text-text-main mb-md">
            😌 Calming Patterns
          </h2>
          <div className={`grid ${responsive.grid.cols3} gap-md`}>
            {calmingTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isActive={activePattern === tool.id}
                onTrigger={() => handleTrigger(tool)}
              />
            ))}
          </div>
        </div>
        
        {/* Alert Tools */}
        <div className="mb-xl">
          <h2 className="text-xl font-bold text-text-main mb-md">
            🎯 Focus & Alert
          </h2>
          <div className={`grid ${responsive.grid.cols3} gap-md`}>
            {alertTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isActive={activePattern === tool.id}
                onTrigger={() => handleTrigger(tool)}
              />
            ))}
          </div>
        </div>
        
        {/* Feedback Tools */}
        <div className="mb-xl">
          <h2 className="text-xl font-bold text-text-main mb-md">
            📣 Feedback Patterns
          </h2>
          <div className={`grid ${responsive.grid.cols3} gap-md`}>
            {feedbackTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isActive={activePattern === tool.id}
                onTrigger={() => handleTrigger(tool)}
              />
            ))}
          </div>
        </div>
        
        {/* Info section */}
        <div className="p-lg bg-surface/50 border border-border-base rounded-xl">
          <h3 className="text-lg font-bold text-primary mb-md">
            ℹ️ About Sensory Regulation
          </h3>
          <p className="text-sm text-text-muted leading-relaxed">
            Haptic feedback can help regulate the nervous system through predictable,
            rhythmic sensory input. This is especially helpful for neurodivergent
            individuals who benefit from proprioceptive grounding. The Phenix
            Communicator&apos;s linear resonant actuator (LRA) provides precise,
            customizable patterns that can help with anxiety, overwhelm, focus,
            and emotional regulation.
          </p>
        </div>
      </div>
    </div>
  );
}

// Tool card component
function ToolCard({ 
  tool, 
  isActive, 
  onTrigger 
}: { 
  tool: SensoryTool; 
  isActive: boolean; 
  onTrigger: () => void;
}) {
  const colorClasses: Record<SensoryTool['color'], string> = {
    primary: 'border-primary shadow-glow-primary',
    success: 'border-success shadow-glow-success',
    warning: 'border-warning shadow-glow-warning',
    secondary: 'border-secondary shadow-glow-secondary',
    alert: 'border-alert shadow-glow-alert',
  };
  
  const textColorClasses: Record<SensoryTool['color'], string> = {
    primary: 'text-primary',
    success: 'text-success',
    warning: 'text-warning',
    secondary: 'text-secondary',
    alert: 'text-alert',
  };
  
  return (
    <motion.button
      onClick={onTrigger}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`
        p-md
        bg-surface border-2
        rounded-xl
        text-left
        transition-all
        ${isActive
          ? colorClasses[tool.color]
          : 'border-border-base hover:border-primary/30'
        }
      `}
    >
      <div className="text-4xl mb-sm">{tool.icon}</div>
      <h3 className={`text-base font-bold ${textColorClasses[tool.color]} mb-xs`}>
        {tool.name}
      </h3>
      <p className="text-xs text-text-muted leading-relaxed">
        {tool.description}
      </p>
      
      {isActive && (
        <div className="mt-sm text-xs font-bold text-primary">
          ● Playing...
        </div>
      )}
    </motion.button>
  );
}




