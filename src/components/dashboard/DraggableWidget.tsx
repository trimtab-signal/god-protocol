'use client';

import dynamic from 'next/dynamic';
import { ReactNode } from 'react';
import { WidgetId } from '@/lib/store/dashboardWidgetsStore';

interface DraggableWidgetProps {
  id: WidgetId;
  children: ReactNode;
  showDragHandle?: boolean;
}

/**
 * Draggable Widget - CLIENT-SIDE ONLY WRAPPER
 * 
 * Uses dynamic import with ssr: false to prevent hydration mismatches.
 * Framer Motion and DndKit calculate positions differently on server vs client,
 * causing style prop mismatches. This wrapper ensures the component only
 * renders on the client side.
 */
const DraggableWidgetClient = dynamic(
  () => import('./DraggableWidgetClient').then(mod => ({ default: mod.DraggableWidgetClient })),
  { ssr: false }
);

export function DraggableWidget(props: DraggableWidgetProps) {
  return <DraggableWidgetClient {...props} />;
}

