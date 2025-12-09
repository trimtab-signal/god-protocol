'use client';

import { ModulePage } from '@/components/core/ModulePage';
import { ModuleCard } from '@/components/core/ModuleCard';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { Button, InfoRow } from '@/components/core/Form';

/**
 * CHILDCARE MODULE - DELTA VIEW
 * 
 * Displays childcare coordination information.
 * Part of the DELTA configuration (3 vertices in focus).
 */
export default function ChildcarePage() {
  return (
    <ModulePage>
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      <div className="pt-10 sm:pt-12">
        <ModuleCard 
          title="Childcare"
          subtitle="Care Coordination"
          icon="👶"
          actions={
            <>
              <Button variant="primary" fullWidth>
                Schedule Care
              </Button>
              <Button variant="secondary" fullWidth>
                View Calendar
              </Button>
            </>
          }
        >
          <div className="space-y-3">
            <InfoRow 
              label="Active Agreements" 
              value="2" 
            />
            <InfoRow 
              label="Next Session" 
              value="2025-12-05 14:00" 
            />
            <InfoRow 
              label="Status" 
              value="ACTIVE" 
              valueColor="text-green-400" 
            />
          </div>
        </ModuleCard>
      </div>
    </ModulePage>
  );
}

