'use client';

import { Workbench } from '@/components/builder/Workbench';

/**
 * THE WORKBENCH - MODULE BUILDER PAGE
 * 
 * No-code module creator for children (age 9+).
 * Drag-and-drop interface for building Utility Capsules.
 * 
 * FITS VIEWPORT - Uses fixed positioning, no scroll.
 * Back button handled by UniversalBackButton in layout.
 */
export default function WorkbenchPage() {
  return <Workbench />;
}

