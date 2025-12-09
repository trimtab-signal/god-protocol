/**
 * LOGIC WIRES
 * 
 * Visual connections between widgets in the Workbench.
 * Enables drag-and-drop wiring of Input → Logic → Output.
 */

export interface LogicWire {
  id: string;
  fromWidgetId: string; // Source widget
  toWidgetId: string; // Target widget
  fromPort: 'output' | 'state'; // Which port on source
  toPort: 'input' | 'trigger'; // Which port on target
  condition?: string; // Optional condition (e.g., "value === 'EMPTY'")
  topic?: string; // Broadcast topic (for mesh connections)
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  encrypted: boolean; // Always true for P2P
}

export interface WirePort {
  widgetId: string;
  portType: 'input' | 'output' | 'trigger' | 'state';
  portId: string; // e.g., 'value', 'state', 'onClick'
  position: { x: number; y: number }; // Visual position on widget
}

/**
 * Calculate wire path between two widgets
 */
export function calculateWirePath(
  from: WirePort,
  to: WirePort,
  widgetPositions: Map<string, { x: number; y: number; width: number; height: number }>
): { x1: number; y1: number; x2: number; y2: number } {
  const fromWidget = widgetPositions.get(from.widgetId);
  const toWidget = widgetPositions.get(to.widgetId);
  
  if (!fromWidget || !toWidget) {
    return { x1: 0, y1: 0, x2: 0, y2: 0 };
  }
  
  // Calculate port positions relative to widget
  const x1 = fromWidget.x + from.position.x;
  const y1 = fromWidget.y + from.position.y;
  const x2 = toWidget.x + to.position.x;
  const y2 = toWidget.y + to.position.y;
  
  return { x1, y1, x2, y2 };
}

