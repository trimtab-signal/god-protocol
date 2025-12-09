'use client';

import { Suspense } from 'react';
import { MasterScene } from '@/components/canvas/MasterScene';
import { CanvasErrorBoundary } from '@/components/canvas/CanvasErrorBoundary';

/**
 * CANVAS LAYER - THE GENESIS GATE
 * Delegates rendering to MasterScene (which owns the Canvas).
 */
export function CanvasLayer() {
  return (
    <CanvasErrorBoundary>
      <Suspense fallback={null}>
        <MasterScene />
      </Suspense>
    </CanvasErrorBoundary>
  );
}
