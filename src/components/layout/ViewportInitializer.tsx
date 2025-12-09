'use client';

import { useViewport } from '@/lib/hooks/useViewport';

/**
 * VIEWPORT INITIALIZER
 * 
 * This component's only purpose is to ensure useViewport is called once 
 * at the root of the application, starting the global measurement process.
 * 
 * It subscribes to viewport changes and updates the global store,
 * making dimensions available to all components.
 */
export function ViewportInitializer() {
  useViewport(); // Activate the hook globally
  return null; // This component renders nothing
}





