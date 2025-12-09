'use client';

import { ModulePage } from '@/components/core/ModulePage';
import { ModuleCard } from '@/components/core/ModuleCard';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { Button, InfoRow } from '@/components/core/Form';

/**
 * FOOD MODULE - DELTA VIEW
 * 
 * Displays food status and pantry information.
 * Part of the DELTA configuration (3 vertices in focus).
 */
export default function FoodPage() {
  return (
    <ModulePage>
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      <div className="pt-10 sm:pt-12">
        <ModuleCard 
          title="Food Status"
          subtitle="Pantry & Meal Planning"
          icon="🍎"
          actions={
            <>
              <Button variant="primary" fullWidth>
                📝 Make Grocery List
              </Button>
              <Button variant="secondary" fullWidth>
                📅 Plan Meals
              </Button>
            </>
          }
        >
          <div className="space-y-3">
            <InfoRow 
              label="Status" 
              value="MEDIUM" 
              valueColor="text-yellow-400"
            />
            <InfoRow 
              label="Last Updated" 
              value="2025-12-04 10:30" 
            />
            <InfoRow 
              label="Next Shopping" 
              value="2025-12-06" 
            />
          </div>
        </ModuleCard>
      </div>
    </ModulePage>
  );
}

