'use client';

import { ModulePage } from '@/components/core/ModulePage';
import { ModuleCard } from '@/components/core/ModuleCard';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { Button, InfoRow } from '@/components/core/Form';

/**
 * HOUSING MODULE - DELTA VIEW
 * 
 * Displays housing and shelter information.
 * Part of the DELTA configuration (3 vertices in focus).
 */
export default function HousingPage() {
  return (
    <ModulePage>
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      <div className="pt-10 sm:pt-12">
        <ModuleCard 
        title="Housing"
        subtitle="Shelter & Resources"
        icon="🏠"
        actions={
          <>
            <Button variant="primary" fullWidth>
              📋 View Resources
            </Button>
            <Button variant="secondary" fullWidth>
              📍 Map View
            </Button>
          </>
        }
      >
          <div className="space-y-3">
            <InfoRow 
              label="Status" 
              value="STABLE" 
              valueColor="text-green-400"
            />
            <InfoRow 
              label="Capacity" 
              value="4 people" 
            />
            <InfoRow 
              label="Last Updated" 
              value="2025-12-04 09:15" 
            />
          </div>
        </ModuleCard>
      </div>
    </ModulePage>
  );
}

