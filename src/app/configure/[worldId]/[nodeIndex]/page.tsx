'use client';

import { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorldStore, WorldType, WorldCategory, LOBBY_ID } from '@/lib/store/worldStore';
import { useHaptics } from '@/lib/hooks/useHaptics';

/**
 * NODE TEMPLATES - Pre-configured options
 */
const TEMPLATES = {
  WORLDS: [
    { name: 'FAMILY', icon: '👨‍👩‍👧‍👦', color: '#f472b6', category: 'FAMILY' as WorldCategory, description: 'Family & Household' },
    { name: 'WORK', icon: '💼', color: '#60a5fa', category: 'WORK' as WorldCategory, description: 'Professional & Career' },
    { name: 'HEALTH', icon: '❤️', color: '#4ade80', category: 'HEALTH' as WorldCategory, description: 'Wellness & Fitness' },
    { name: 'LEARNING', icon: '📚', color: '#facc15', category: 'LEARNING' as WorldCategory, description: 'Education & Growth' },
    { name: 'COMMUNITY', icon: '🌐', color: '#c084fc', category: 'COMMUNITY' as WorldCategory, description: 'Social & Networks' },
    { name: 'PROJECTS', icon: '🚀', color: '#f97316', category: 'CUSTOM' as WorldCategory, description: 'Personal Projects' },
  ],
  MODULES: [
    { name: 'DASHBOARD', icon: '📊', color: '#3b82f6', path: '/dashboard', description: 'Overview & Stats' },
    { name: 'CALENDAR', icon: '📅', color: '#8b5cf6', path: '/calendar', description: 'Schedule & Events' },
    { name: 'NOTES', icon: '📝', color: '#eab308', path: '/notes', description: 'Quick Notes' },
    { name: 'TASKS', icon: '✅', color: '#22c55e', path: '/tasks', description: 'To-Do List' },
    { name: 'CHAT', icon: '💬', color: '#06b6d4', path: '/chat', description: 'Communication' },
    { name: 'FILES', icon: '📁', color: '#6366f1', path: '/files', description: 'Documents' },
  ],
  RESOURCES: [
    { name: 'FOOD', icon: '🍎', color: '#ef4444', description: 'Food Inventory' },
    { name: 'MONEY', icon: '💰', color: '#22c55e', description: 'Financial Tracking' },
    { name: 'TIME', icon: '⏰', color: '#3b82f6', description: 'Time Management' },
    { name: 'ENERGY', icon: '⚡', color: '#f59e0b', description: 'Energy Levels' },
  ],
};

/**
 * NODE CONFIGURATOR - The Assignment Workbench
 * 
 * This is where empty nodes become meaningful portals.
 */
export default function NodeConfigurator() {
  const params = useParams();
  const router = useRouter();
  const { trigger } = useHaptics();
  
  const worldId = params.worldId as string;
  const nodeIndex = parseInt(params.nodeIndex as string, 10);
  
  const { 
    getWorld, 
    updateNode, 
    createWorld, 
    assignWorldToNode 
  } = useWorldStore();
  
  const world = getWorld(worldId);
  const node = world?.nodes[nodeIndex];
  
  const [selectedType, setSelectedType] = useState<WorldType | null>(null);
  const [customName, setCustomName] = useState('');
  const [customColor, setCustomColor] = useState('#00d9ff');
  const [customIcon, setCustomIcon] = useState('✨');
  
  // If world doesn't exist, redirect
  if (!world) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="text-6xl mb-4">🌀</div>
          <p className="text-text-muted">World not found...</p>
          <button 
            onClick={() => router.push('/')}
            className="mt-4 px-4 py-2 bg-primary text-void rounded-lg"
          >
            Return Home
          </button>
        </motion.div>
      </div>
    );
  }
  
  const handleSelectType = (type: WorldType) => {
    trigger('medium');
    setSelectedType(type);
  };
  
  const handleCreateWorld = (template: typeof TEMPLATES.WORLDS[0]) => {
    trigger('heavy');
    
    // Create the new world
    const newWorldId = createWorld({
      name: template.name,
      icon: template.icon,
      color: template.color,
      category: template.category,
      description: template.description,
      parentWorldId: worldId,
      parentNodeIndex: nodeIndex,
      depth: (world.depth || 0) + 1,
    });
    
    // Link it to this node
    assignWorldToNode(worldId, nodeIndex, newWorldId);
    
    // Navigate back
    if (worldId === LOBBY_ID) {
      router.push('/');
    } else {
      router.push(`/world/${worldId}`);
    }
  };
  
  const handleCreateModule = (template: typeof TEMPLATES.MODULES[0]) => {
    trigger('heavy');
    
    updateNode(worldId, nodeIndex, {
      type: 'MODULE',
      label: template.name,
      icon: template.icon,
      color: template.color,
      description: template.description,
      modulePath: template.path,
      status: 'ACTIVE',
    });
    
    if (worldId === LOBBY_ID) {
      router.push('/');
    } else {
      router.push(`/world/${worldId}`);
    }
  };
  
  const handleCreateResource = (template: typeof TEMPLATES.RESOURCES[0]) => {
    trigger('heavy');
    
    updateNode(worldId, nodeIndex, {
      type: 'RESOURCE',
      label: template.name,
      icon: template.icon,
      color: template.color,
      description: template.description,
      status: 'ACTIVE',
    });
    
    if (worldId === LOBBY_ID) {
      router.push('/');
    } else {
      router.push(`/world/${worldId}`);
    }
  };
  
  const handleCreateCustomWorld = () => {
    if (!customName.trim()) return;
    
    trigger('heavy');
    
    const newWorldId = createWorld({
      name: customName.toUpperCase(),
      icon: customIcon,
      color: customColor,
      category: 'CUSTOM',
      description: `Custom world: ${customName}`,
      parentWorldId: worldId,
      parentNodeIndex: nodeIndex,
      depth: (world.depth || 0) + 1,
    });
    
    assignWorldToNode(worldId, nodeIndex, newWorldId);
    
    if (worldId === LOBBY_ID) {
      router.push('/');
    } else {
      router.push(`/world/${worldId}`);
    }
  };
  
  return (
    <div className="min-h-screen bg-void p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-8"
        >
          <button
            onClick={() => {
              if (worldId === LOBBY_ID) {
                router.push('/');
              } else {
                router.push(`/world/${worldId}`);
              }
            }}
            className="text-text-muted hover:text-text-main mb-4 flex items-center gap-2"
          >
            ← Back to {world.name}
          </button>
          
          <h1 className="text-3xl font-black text-primary tracking-wider">
            CONFIGURE NODE {nodeIndex}
          </h1>
          <p className="text-text-muted mt-1">
            Assign meaning to this vertex in <span className="text-primary">{world.name}</span>
          </p>
        </motion.div>
        
        {/* Type Selection */}
        {!selectedType && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            {[
              { type: 'WORLD' as WorldType, icon: '🌍', label: 'WORLD', desc: 'Create a sub-space' },
              { type: 'MODULE' as WorldType, icon: '⚡', label: 'MODULE', desc: 'Link to a tool' },
              { type: 'RESOURCE' as WorldType, icon: '📦', label: 'RESOURCE', desc: 'Track something' },
              { type: 'PERSON' as WorldType, icon: '👤', label: 'PERSON', desc: 'Assign to someone' },
            ].map((item, i) => (
              <motion.button
                key={item.type}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => handleSelectType(item.type)}
                className="
                  p-6 rounded-xl
                  bg-surface border-2 border-border-base
                  hover:border-primary hover:bg-primary/10
                  transition-all
                  text-center
                  group
                "
              >
                <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="font-black text-text-main tracking-wider">
                  {item.label}
                </h3>
                <p className="text-xs text-text-muted mt-1">{item.desc}</p>
              </motion.button>
            ))}
          </motion.div>
        )}
        
        {/* World Templates */}
        <AnimatePresence mode="wait">
          {selectedType === 'WORLD' && (
            <motion.div
              key="worlds"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-text-main">Choose a World Template</h2>
                <button 
                  onClick={() => setSelectedType(null)}
                  className="text-text-muted hover:text-text-main"
                >
                  ← Back
                </button>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {TEMPLATES.WORLDS.map((template, i) => (
                  <motion.button
                    key={template.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => handleCreateWorld(template)}
                    className="
                      p-4 rounded-xl text-left
                      bg-surface border-2 border-border-base
                      hover:border-current
                      transition-all
                      group
                    "
                    style={{ 
                      '--tw-border-opacity': 1,
                      borderColor: 'transparent',
                    } as any}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = template.color}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{template.icon}</span>
                      <div>
                        <h3 
                          className="font-black tracking-wider"
                          style={{ color: template.color }}
                        >
                          {template.name}
                        </h3>
                        <p className="text-xs text-text-muted">{template.description}</p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
              
              {/* Custom World */}
              <div className="p-4 rounded-xl bg-surface border-2 border-dashed border-border-base">
                <h3 className="font-bold text-text-main mb-3">Or create custom:</h3>
                <div className="flex flex-wrap gap-3">
                  <input
                    type="text"
                    value={customIcon}
                    onChange={(e) => setCustomIcon(e.target.value)}
                    className="w-14 px-2 py-2 bg-void border border-border-base rounded text-center text-2xl"
                    maxLength={2}
                  />
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="World name..."
                    className="flex-1 min-w-[150px] px-3 py-2 bg-void border border-border-base rounded text-text-main"
                  />
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    className="w-14 h-10 rounded cursor-pointer"
                  />
                  <button
                    onClick={handleCreateCustomWorld}
                    disabled={!customName.trim()}
                    className="px-6 py-2 bg-primary text-void font-bold rounded disabled:opacity-50"
                  >
                    CREATE
                  </button>
                </div>
              </div>
            </motion.div>
          )}
          
          {selectedType === 'MODULE' && (
            <motion.div
              key="modules"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-text-main">Choose a Module</h2>
                <button 
                  onClick={() => setSelectedType(null)}
                  className="text-text-muted hover:text-text-main"
                >
                  ← Back
                </button>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {TEMPLATES.MODULES.map((template, i) => (
                  <motion.button
                    key={template.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => handleCreateModule(template)}
                    className="
                      p-4 rounded-xl text-left
                      bg-surface border-2 border-transparent
                      hover:bg-surface-dim
                      transition-all
                    "
                    style={{ borderColor: 'transparent' }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = template.color}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{template.icon}</span>
                      <div>
                        <h3 
                          className="font-black tracking-wider"
                          style={{ color: template.color }}
                        >
                          {template.name}
                        </h3>
                        <p className="text-xs text-text-muted">{template.description}</p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
          
          {selectedType === 'RESOURCE' && (
            <motion.div
              key="resources"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-text-main">Choose a Resource</h2>
                <button 
                  onClick={() => setSelectedType(null)}
                  className="text-text-muted hover:text-text-main"
                >
                  ← Back
                </button>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {TEMPLATES.RESOURCES.map((template, i) => (
                  <motion.button
                    key={template.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => handleCreateResource(template)}
                    className="
                      p-4 rounded-xl text-center
                      bg-surface border-2 border-transparent
                      hover:bg-surface-dim
                      transition-all
                    "
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = template.color}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    <span className="text-4xl">{template.icon}</span>
                    <h3 
                      className="font-black tracking-wider mt-2"
                      style={{ color: template.color }}
                    >
                      {template.name}
                    </h3>
                    <p className="text-xs text-text-muted">{template.description}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
          
          {selectedType === 'PERSON' && (
            <motion.div
              key="person"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="text-center py-12"
            >
              <div className="text-6xl mb-4">👤</div>
              <h2 className="text-xl font-black text-text-main mb-2">Person Assignment</h2>
              <p className="text-text-muted mb-6">
                Connect this node to a person in your mesh
              </p>
              <p className="text-text-dim text-sm">
                Coming soon: Mesh member integration
              </p>
              <button 
                onClick={() => setSelectedType(null)}
                className="mt-6 px-4 py-2 text-text-muted hover:text-text-main"
              >
                ← Back
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}




