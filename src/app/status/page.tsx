'use client';

import { ModulePage } from '@/components/core/ModulePage';
import { ModuleCard } from '@/components/core/ModuleCard';
import { Button, InfoRow } from '@/components/core/Form';

/**
 * STATUS MODULE - DELTA VIEW
 * 
 * Displays vertex information and status.
 * Part of the DELTA configuration (3 vertices in focus).
 */
export default function StatusPage() {
  return (
    <ModulePage>
      <div className="pt-14">
        <ModuleCard 
          title="Status"
          subtitle="Vertex Information"
          icon="📊"
          actions={
            <>
              <Button variant="primary" fullWidth>
                🔑 Export Keys
              </Button>
              <Button variant="secondary" fullWidth>
                View Full Profile
              </Button>
            </>
          }
        >
          <div className="space-y-3">
          <InfoRow 
            label="Unique Sigil" 
            value="TRIMTAB_01" 
          />
          <InfoRow 
            label="Vertex ID" 
            value="0x71C...9A2" 
            mono 
          />
          <InfoRow 
            label="Genesis" 
            value="2025-12-04" 
          />
          <InfoRow 
            label="Tetrahedron" 
            value="ALPHA" 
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

