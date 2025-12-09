'use client';

import { TrimtabButton } from '@/components/interface/TrimtabButton';
import { WidgetFoundry } from '@/components/foundry/WidgetFoundry';

/**
 * WIDGET FOUNDRY - Micro-Builder
 * 
 * Generate custom widget code (JSX) that users can copy into their modules.
 * This is the ultimate expression of Permissionless Innovation.
 */
export default function WidgetFoundryPage() {
  return (
    <div className="h-screen bg-black text-cyan-400 overflow-hidden relative">
      {/* Navigation - Top Left */}
      <div className="fixed top-4 left-4 z-navigation">
        <TrimtabButton />
      </div>

      {/* Foundry Interface */}
      <WidgetFoundry />
    </div>
  );
}

