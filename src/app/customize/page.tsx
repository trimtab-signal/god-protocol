'use client';

import { useState } from 'react';
import { GOD_THEME } from '@/lib/theme/tokens';

/**
 * CUSTOMIZE PAGE - Personalization Space
 * 
 * Allows users to customize visual aspects of their mesh:
 * - Vertex colors
 * - Particle settings
 * - Theme preferences
 * - Visual effects
 */
export default function CustomizePage() {
  // Vertex Colors
  const [vertexColors, setVertexColors] = useState({
    module: GOD_THEME.colors.primary,
    world: GOD_THEME.colors.secondary,
    person: GOD_THEME.colors.success,
    resource: GOD_THEME.colors.warning,
  });

  // Particle Settings
  const [particleCount, setParticleCount] = useState(1000);
  const [particleSpeed, setParticleSpeed] = useState(0.5);
  const [particleSize, setParticleSize] = useState(0.03);

  // Theme
  const [glowEnabled, setGlowEnabled] = useState(true);
  const [motionBlur, setMotionBlur] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Effects
  const [showParticles, setShowParticles] = useState(true);
  const [showEdges, setShowEdges] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  return (
    <div className="fixed inset-0 bg-void text-primary flex flex-col overflow-hidden pt-12">
      
      {/* Header - Above cards */}
      <div className="text-center py-2 px-4 shrink-0">
        <h1 className="text-base font-bold text-primary">🎨 CUSTOMIZE</h1>
        <p className="text-text-muted text-[10px] uppercase tracking-wider">Personalize Your Mesh</p>
      </div>
      
      <div className="flex-1 min-h-0 max-w-7xl mx-auto w-full px-3 pb-3 overflow-y-auto">
          {/* Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
            
            {/* VERTEX COLORS */}
            <div className="p-2 bg-surface/80 border border-border-base rounded-lg">
              <h3 className="text-xs font-bold text-primary mb-2 flex items-center gap-1">
                <span>🎨</span> Vertex Colors
              </h3>
              <div className="space-y-1.5">
                <ColorPicker
                  label="Module"
                  value={vertexColors.module}
                  onChange={(color) => setVertexColors({ ...vertexColors, module: color })}
                />
                <ColorPicker
                  label="World"
                  value={vertexColors.world}
                  onChange={(color) => setVertexColors({ ...vertexColors, world: color })}
                />
                <ColorPicker
                  label="Person"
                  value={vertexColors.person}
                  onChange={(color) => setVertexColors({ ...vertexColors, person: color })}
                />
                <ColorPicker
                  label="Resource"
                  value={vertexColors.resource}
                  onChange={(color) => setVertexColors({ ...vertexColors, resource: color })}
                />
                <button className="w-full mt-1 px-2 py-1 bg-primary/20 hover:bg-primary/30 border border-primary/30 rounded text-primary text-[10px] font-medium transition-all duration-normal">
                  Reset
                </button>
              </div>
            </div>

            {/* PARTICLE SETTINGS */}
            <div className="p-2 bg-surface/80 border border-border-base rounded-lg">
              <h3 className="text-xs font-bold text-primary mb-2 flex items-center gap-1">
                <span>✨</span> Particles
              </h3>
              <div className="space-y-2">
                <Slider
                  label="Count"
                  value={particleCount}
                  onChange={setParticleCount}
                  min={100}
                  max={5000}
                  step={100}
                  unit=""
                />
                <Slider
                  label="Speed"
                  value={particleSpeed}
                  onChange={setParticleSpeed}
                  min={0.1}
                  max={2}
                  step={0.1}
                  unit="x"
                />
                <Slider
                  label="Size"
                  value={particleSize}
                  onChange={setParticleSize}
                  min={0.01}
                  max={0.1}
                  step={0.01}
                  unit=""
                />
              </div>
            </div>

            {/* THEME PREFERENCES */}
            <div className="p-2 bg-surface/80 border border-border-base rounded-lg">
              <h3 className="text-xs font-bold text-primary mb-2 flex items-center gap-1">
                <span>🌓</span> Theme
              </h3>
              <div className="space-y-1">
                <Toggle
                  label="Glow Effects"
                  description="Node halos"
                  checked={glowEnabled}
                  onChange={setGlowEnabled}
                />
                <Toggle
                  label="Motion Blur"
                  description="Camera trails"
                  checked={motionBlur}
                  onChange={setMotionBlur}
                />
                <Toggle
                  label="Reduced Motion"
                  description="Minimal animations"
                  checked={reducedMotion}
                  onChange={setReducedMotion}
                />
              </div>
            </div>

            {/* VISUAL EFFECTS */}
            <div className="p-2 bg-surface/80 border border-border-base rounded-lg">
              <h3 className="text-xs font-bold text-primary mb-2 flex items-center gap-1">
                <span>💫</span> Effects
              </h3>
              <div className="space-y-1">
                <Toggle
                  label="Particle Flow"
                  description="Data packets"
                  checked={showParticles}
                  onChange={setShowParticles}
                />
                <Toggle
                  label="Edges"
                  description="Connection lines"
                  checked={showEdges}
                  onChange={setShowEdges}
                />
                <Toggle
                  label="Labels"
                  description="Hover text"
                  checked={showLabels}
                  onChange={setShowLabels}
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="mt-2 flex gap-2 justify-center">
            <button className="px-4 py-1.5 bg-primary hover:bg-primary/80 rounded text-void font-bold text-xs transition-all duration-normal">
              Save Changes
            </button>
            <button className="px-4 py-1.5 bg-surface hover:bg-surface-dim border border-border-base rounded text-text-muted font-medium text-xs transition-all duration-normal">
              Reset All
            </button>
          </div>
      </div>
    </div>
  );
}

// Color Picker Component
function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (color: string) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-text-muted">{label}</span>
      <div className="flex items-center gap-1">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-6 rounded border border-border-base cursor-pointer"
        />
        <span className="text-[9px] font-mono text-text-dim w-12">{value.slice(0, 7)}</span>
      </div>
    </div>
  );
}

// Slider Component
function Slider({ 
  label, 
  value, 
  onChange, 
  min, 
  max, 
  step, 
  unit 
}: { 
  label: string; 
  value: number; 
  onChange: (value: number) => void; 
  min: number; 
  max: number; 
  step: number; 
  unit: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[10px] text-text-muted">{label}</span>
        <span className="text-[10px] font-mono text-primary">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-surface rounded-lg appearance-none cursor-pointer slider-thumb"
        style={{
          background: `linear-gradient(to right, ${GOD_THEME.colors.primary} 0%, ${GOD_THEME.colors.primary} ${((value - min) / (max - min)) * 100}%, ${GOD_THEME.colors.surface} ${((value - min) / (max - min)) * 100}%, ${GOD_THEME.colors.surface} 100%)`
        }}
      />
    </div>
  );
}

// Toggle Component
function Toggle({ 
  label, 
  description, 
  checked, 
  onChange 
}: { 
  label: string; 
  description: string; 
  checked: boolean; 
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <div className="flex-1 min-w-0">
        <div className="text-[10px] font-medium text-text-main">{label}</div>
        <div className="text-[8px] text-text-dim truncate">{description}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`
          relative w-8 h-4 rounded-full transition-all duration-normal shrink-0 ml-2
          ${checked ? 'bg-primary' : 'bg-surface-dim border border-border-base'}
        `}
      >
        <div
          className={`
            absolute top-0.5 w-3 h-3 rounded-full bg-void transition-all duration-normal
            ${checked ? 'left-4' : 'left-0.5'}
          `}
        />
      </button>
    </div>
  );
}




