'use client';

import { useState, useMemo } from 'react';
import { Search, Copy, Download } from 'lucide-react';
import { MODULE_LIBRARY, type ModuleCategory, getModulesByCategory, searchModules } from '@/lib/data/moduleLibrary';
import { useModuleInstaller } from '@/lib/hooks/useModuleInstaller';
import { ToastManager } from '@/components/core/Toast';
import GOD_CONFIG from '@/god.config';

/**
 * MODULE GALLERY - THE ARMORY
 * 
 * Visual browser for ready-to-deploy starter modules.
 * Cyber-marketplace aesthetic with category filters and search.
 */
export default function ModuleGalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState<ModuleCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const { installModule, copyCode, toasts, removeToast } = useModuleInstaller();

  // Filter modules
  const filteredModules = useMemo(() => {
    let modules = MODULE_LIBRARY;

    // Filter by category
    if (selectedCategory !== 'ALL') {
      modules = getModulesByCategory(selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      modules = searchModules(searchQuery);
    }

    return modules;
  }, [selectedCategory, searchQuery]);

  const categories: Array<ModuleCategory | 'ALL'> = ['ALL', 'CORE', 'FAMILY', 'PREPAREDNESS', 'COMMUNITY', 'ENTERTAINMENT'];

  const categoryLabels = {
    ALL: 'All Modules',
    CORE: 'Core',
    FAMILY: 'Family',
    PREPAREDNESS: 'Preparedness',
    COMMUNITY: 'Community',
    ENTERTAINMENT: 'Entertainment',
  };

  return (
    <div className="fixed inset-0 bg-void text-text-main flex flex-col overflow-hidden">
      {/* Toast Manager */}
      <ToastManager toasts={toasts} onRemove={removeToast} />

      {/* Header - Fixed, Centered */}
      <div className="shrink-0 bg-surface/90 backdrop-blur-sm border-b border-border-base pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2">
          {/* Centered Title */}
          <div className="text-center mb-2">
            <h1 className="text-lg sm:text-xl font-bold text-primary">
              {GOD_CONFIG.systemName} • Module Library
            </h1>
            <p className="text-xs text-text-muted">
              The Armory • {MODULE_LIBRARY.length} Modules
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative mb-3">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-text-dim" size={16} />
            <input
              type="text"
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-surface border border-border-base rounded text-sm text-text-main placeholder-text-dim focus:border-primary focus:outline-none transition-all duration-normal"
            />
          </div>

          {/* Category Filters - Centered */}
          <div className="flex flex-wrap justify-center gap-1">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`
                  px-2 py-1 rounded-full text-xs font-medium transition-all duration-normal shrink-0
                  ${
                    selectedCategory === category
                      ? 'bg-primary text-void border border-primary'
                      : 'bg-surface text-text-muted border border-border-base hover:border-primary/50'
                  }
                `}
              >
                {categoryLabels[category]}
                {category !== 'ALL' && (
                  <span className="ml-1 opacity-75">
                    ({getModulesByCategory(category).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Module Grid - Scrollable */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          {filteredModules.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-lg text-text-muted mb-1">No modules found</p>
              <p className="text-xs text-text-dim">
                Try adjusting your search or category filter
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredModules.map((module) => (
                <ModuleCard
                  key={module.id}
                  module={module}
                  onInstall={() => installModule(module)}
                  onCopy={() => copyCode(module.codeSnippet, module.title)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * MODULE CARD - Individual module display
 */
interface ModuleCardProps {
  module: typeof MODULE_LIBRARY[0];
  onInstall: () => void;
  onCopy: () => void;
}

function ModuleCard({ module, onInstall, onCopy }: ModuleCardProps) {
  const difficultyColors = {
    Beginner: 'bg-primary/20 text-primary border-primary/30',
    Intermediate: 'bg-secondary/20 text-secondary border-secondary/30',
  };

  return (
    <div className="
      p-4
      bg-surface/80 border border-border-base
      rounded-lg
      hover:border-primary
      transition-all duration-normal
      backdrop-blur-sm
    ">
      {/* Icon & Title */}
      <div className="flex items-start gap-3 mb-3">
        <div className="text-4xl">{module.icon}</div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-primary truncate">
            {module.title}
          </h3>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${difficultyColors[module.difficulty]}`}>
              {module.difficulty}
            </span>
            <span className="text-[10px] text-text-muted">{module.category}</span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-text-muted mb-2 text-xs">{module.description}</p>

      {/* Use Case */}
      <div className="mb-3 p-2 bg-primary/5 border border-primary/20 rounded">
        <p className="text-[10px] text-primary font-medium mb-0.5">Use Case</p>
        <p className="text-[10px] text-text-muted">{module.useCase}</p>
      </div>

      {/* File Path */}
      <div className="mb-3 p-2 bg-surface border border-border-base rounded">
        <p className="text-[10px] text-text-dim mb-0.5">File Path</p>
        <p className="text-[10px] font-mono text-primary break-all">{module.filePath}</p>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onInstall}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-primary hover:bg-primary/80 rounded text-void font-bold text-xs transition-all duration-normal"
        >
          <Download size={14} />
          Install
        </button>
        <button
          onClick={onCopy}
          className="px-3 py-2 bg-primary/20 hover:bg-primary/30 border border-primary/30 rounded text-primary transition-all duration-normal"
          title="Copy source code"
        >
          <Copy size={14} />
        </button>
      </div>
    </div>
  );
}

