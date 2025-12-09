/**
 * ETERNAL LAYERS - Z-INDEX SYSTEM
 * 
 * Based on K₄ tetrahedron geometry: 4 vertices + 1 center = 5 layers
 * 
 * LAYER 0: FOUNDATION (z=0)
 *   - Canvas, Background, Grid, 3D visualization
 *   - Never interactive, always behind everything
 * 
 * LAYER 1: CONTENT (z=10)
 *   - Pages, Modules, Text, Images, Cards
 *   - User's primary focus, above foundation only
 * 
 * LAYER 2: CONTROLS (z=20)
 *   - Buttons, Inputs, Navigation, Links, Forms
 *   - ALWAYS clickable, never obscured
 * 
 * LAYER 3: OVERLAYS (z=30)
 *   - Tooltips, Dropdowns, Popovers, Context menus
 *   - Temporary, dismissible, over controls
 * 
 * LAYER 4: MODALS (z=40)
 *   - Dialogs, Confirmations, Alerts, Full-screen overlays
 *   - Blocks lower layers, must be addressed
 * 
 * LAYER 5: SYSTEM (z=50)
 *   - Critical notifications, Emergency alerts, System errors
 *   - ALWAYS visible, cannot be blocked, highest priority
 */

// ============================================
// BASE LAYER VALUES
// ============================================

export const LAYERS = {
  FOUNDATION: 0,
  CONTENT: 10,
  CONTROLS: 20,
  OVERLAYS: 30,
  MODALS: 40,
  SYSTEM: 50,
} as const;

// ============================================
// SUB-LAYER OFFSETS (for fine-grained control)
// ============================================

export const SUB_LAYERS = {
  // Layer 0: Foundation
  CANVAS: 0,
  BACKGROUND: 1,
  GRID: 2,
  
  // Layer 1: Content
  PAGE: 10,
  MODULE: 11,
  CARD: 12,
  TEXT: 13,
  
  // Layer 2: Controls
  BUTTON: 20,
  INPUT: 21,
  NAVIGATION: 22,
  LINK: 23,
  FORM: 24,
  
  // Layer 3: Overlays
  TOOLTIP: 30,
  DROPDOWN: 31,
  POPOVER: 32,
  CONTEXT_MENU: 33,
  
  // Layer 4: Modals
  BACKDROP: 40,
  DIALOG: 41,
  CONFIRMATION: 42,
  ALERT: 43,
  
  // Layer 5: System
  NOTIFICATION: 50,
  EMERGENCY: 51,
  ERROR: 52,
  SYSTEM_ALERT: 53,
} as const;

// ============================================
// TYPE DEFINITIONS
// ============================================

export type LayerName = keyof typeof LAYERS;
export type SubLayerName = keyof typeof SUB_LAYERS;

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get z-index value for a layer
 */
export function getLayer(layer: LayerName): number {
  return LAYERS[layer];
}

/**
 * Get z-index value for a sub-layer
 */
export function getSubLayer(subLayer: SubLayerName): number {
  return SUB_LAYERS[subLayer];
}

/**
 * Get Tailwind z-index class name
 * 
 * @example
 * layerClass('CONTROLS', 'BUTTON') // Returns 'z-[20]'
 * layerClass('MODALS', 'DIALOG') // Returns 'z-[41]'
 */
export function layerClass(
  layer: LayerName | null,
  subLayer: SubLayerName | null
): string {
  if (subLayer) {
    const value = SUB_LAYERS[subLayer];
    return `z-[${value}]`;
  }
  if (layer) {
    const value = LAYERS[layer];
    return `z-[${value}]`;
  }
  return 'z-0';
}

/**
 * Validate z-index value
 * Returns warning if not in system
 */
export function validateZIndex(zIndex: number): {
  valid: boolean;
  warning?: string;
  suggested?: string;
} {
  const values = Object.values(SUB_LAYERS);
  const baseValues = Object.values(LAYERS);
  
  if (values.includes(zIndex as any) || baseValues.includes(zIndex as any)) {
    return { valid: true };
  }
  
  // Find closest layer
  const allValues = [...values, ...baseValues].sort((a, b) => a - b);
  const closest = allValues.reduce((prev, curr) => {
    return Math.abs(curr - zIndex) < Math.abs(prev - zIndex) ? curr : prev;
  });
  
  // Find layer name for closest value
  let suggested = 'z-0';
  for (const [name, value] of Object.entries(SUB_LAYERS)) {
    if (value === closest) {
      suggested = layerClass(null, name as SubLayerName);
      break;
    }
  }
  
  return {
    valid: false,
    warning: `Z-index ${zIndex} is not in the layer system. Use ${suggested} instead.`,
    suggested,
  };
}

/**
 * Get layer name from z-index value
 */
export function getLayerName(zIndex: number): {
  layer?: LayerName;
  subLayer?: SubLayerName;
} {
  // Check sub-layers first (more specific)
  for (const [name, value] of Object.entries(SUB_LAYERS)) {
    if (value === zIndex) {
      return { subLayer: name as SubLayerName };
    }
  }
  
  // Check base layers
  for (const [name, value] of Object.entries(LAYERS)) {
    if (value === zIndex) {
      return { layer: name as LayerName };
    }
  }
  
  return {};
}

// ============================================
// SEMANTIC CLASS NAMES (for Tailwind)
// ============================================

/**
 * Semantic z-index class names
 * These should be added to Tailwind config
 */
export const Z_INDEX_CLASSES = {
  // Foundation
  'z-canvas': SUB_LAYERS.CANVAS,
  'z-background': SUB_LAYERS.BACKGROUND,
  'z-grid': SUB_LAYERS.GRID,
  
  // Content
  'z-page': SUB_LAYERS.PAGE,
  'z-module': SUB_LAYERS.MODULE,
  'z-card': SUB_LAYERS.CARD,
  'z-text': SUB_LAYERS.TEXT,
  
  // Controls
  'z-button': SUB_LAYERS.BUTTON,
  'z-input': SUB_LAYERS.INPUT,
  'z-navigation': SUB_LAYERS.NAVIGATION,
  'z-link': SUB_LAYERS.LINK,
  'z-form': SUB_LAYERS.FORM,
  
  // Overlays
  'z-tooltip': SUB_LAYERS.TOOLTIP,
  'z-dropdown': SUB_LAYERS.DROPDOWN,
  'z-popover': SUB_LAYERS.POPOVER,
  'z-context-menu': SUB_LAYERS.CONTEXT_MENU,
  
  // Modals
  'z-backdrop': SUB_LAYERS.BACKDROP,
  'z-dialog': SUB_LAYERS.DIALOG,
  'z-confirmation': SUB_LAYERS.CONFIRMATION,
  'z-alert': SUB_LAYERS.ALERT,
  
  // System
  'z-notification': SUB_LAYERS.NOTIFICATION,
  'z-emergency': SUB_LAYERS.EMERGENCY,
  'z-error': SUB_LAYERS.ERROR,
  'z-system-alert': SUB_LAYERS.SYSTEM_ALERT,
} as const;





