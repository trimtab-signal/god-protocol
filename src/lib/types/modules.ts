/**
 * CUSTOM MODULE TYPES
 * 
 * Defines the schema for user-created modules (Utility Capsules).
 * These modules are assembled from pre-certified geometric components.
 * 
 * The Workbench allows drag-and-drop construction without code.
 */

/**
 * Widget types available in the parts bin
 * 
 * INPUT PRIMITIVES:
 */
export type InputWidgetType =
  | 'toggle'      // Boolean switch (On/Off)
  | 'slider'      // Number range
  | 'button'      // Trigger action
  | 'text-field'  // Short text input
  | 'text-area'   // Long text input
  | 'time-picker' // Time selection
  | 'date-picker' // Date selection
  | 'number-input' // Quantity input
  | 'dropdown'    // Select one option
  | 'checkbox-list'; // Select many options

/**
 * OUTPUT PRIMITIVES:
 */
export type OutputWidgetType =
  | 'text-display'    // Show text value
  | 'number-display'  // Show number count
  | 'status-light'    // Color indicator
  | 'progress-bar'    // Completion visualization
  | 'chart'           // Data visualization
  | 'list'            // Show multiple items
  | 'alert-banner'    // Notification display
  | 'sound';          // Audio feedback

/**
 * LOGIC PRIMITIVES:
 */
export type LogicWidgetType =
  | 'if-then'     // Conditional logic
  | 'timer'       // Delay action
  | 'counter'     // Track number
  | 'listener'    // Watch value
  | 'broadcaster' // Send to mesh
  | 'filter'      // Show subset
  | 'transform';   // Modify data

/**
 * Combined widget type
 */
export type WidgetType = InputWidgetType | OutputWidgetType | LogicWidgetType | 'alert' | 'status' | 'map';

/**
 * A single widget component
 */
export interface Widget {
  /** Unique identifier */
  id: string;
  
  /** Widget type */
  type: WidgetType;
  
  /** Display label (e.g., "Food Level", "Dad's Location") */
  label: string;
  
  /** Color (hex code) - Electric Cyan, Magenta, Yellow palette */
  color: string;
  
  /** Position in grid (x, y) */
  position: {
    x: number;
    y: number;
  };
  
  /** Size in grid units */
  size: {
    width: number;
    height: number;
  };
  
  /** Widget-specific configuration */
  config?: {
    // For toggle
    defaultValue?: boolean;
    // For counter
    initialValue?: number;
    min?: number;
    max?: number;
    // For text
    placeholder?: string;
    maxLength?: number;
    // For alert
    alertMessage?: string;
    // For status
    statusOptions?: string[];
  };
}

/**
 * A custom module (Utility Capsule)
 * Created by the user in The Workbench
 */
export interface CustomModule {
  /** Unique identifier */
  id: string;
  
  /** Module name (e.g., "Secret Base Logic", "Life Support Module") */
  name: string;
  
  /** Icon identifier (Lucide icon name) */
  icon: string;
  
  /** Widgets contained in this module */
  widgets: Widget[];
  
  /** Creation timestamp */
  createdAt: Date;
  
  /** Last modified timestamp */
  updatedAt: Date;
  
  /** Which vertex this module is docked to (0-3) */
  dockedTo?: number;
  
  /** IPFS hash (simulated as LocalStorage key) */
  storageHash?: string;
}

/**
 * Widget template (from parts bin)
 */
export interface WidgetTemplate {
  type: WidgetType;
  label: string;
  icon: string;
  description: string;
  defaultColor: string;
  defaultSize: {
    width: number;
    height: number;
  };
}

/**
 * Available widget templates for the parts bin
 * 
 * THE COMPLETE PARTS BIN - All primitives for building anything
 */
export const WIDGET_TEMPLATES: readonly WidgetTemplate[] = [
  // ===== INPUT PRIMITIVES =====
  {
    type: 'toggle',
    label: 'Toggle',
    icon: 'ToggleLeft',
    description: 'On/Off switch',
    defaultColor: '#06b6d4',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'slider',
    label: 'Slider',
    icon: 'GripVertical',
    description: 'Number range input',
    defaultColor: '#06b6d4',
    defaultSize: { width: 3, height: 1 },
  },
  {
    type: 'button',
    label: 'Button',
    icon: 'Square',
    description: 'Trigger action',
    defaultColor: '#06b6d4',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'text-field',
    label: 'Text Field',
    icon: 'Type',
    description: 'Short text input',
    defaultColor: '#06b6d4',
    defaultSize: { width: 3, height: 1 },
  },
  {
    type: 'text-area',
    label: 'Text Area',
    icon: 'FileText',
    description: 'Long text input',
    defaultColor: '#06b6d4',
    defaultSize: { width: 4, height: 3 },
  },
  {
    type: 'time-picker',
    label: 'Time Picker',
    icon: 'Clock',
    description: 'Select time',
    defaultColor: '#06b6d4',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'date-picker',
    label: 'Date Picker',
    icon: 'Calendar',
    description: 'Select date',
    defaultColor: '#06b6d4',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'number-input',
    label: 'Number Input',
    icon: 'Hash',
    description: 'Quantity input',
    defaultColor: '#06b6d4',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'dropdown',
    label: 'Dropdown',
    icon: 'ChevronDown',
    description: 'Select one option',
    defaultColor: '#06b6d4',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'checkbox-list',
    label: 'Checkbox List',
    icon: 'CheckSquare',
    description: 'Select many options',
    defaultColor: '#06b6d4',
    defaultSize: { width: 3, height: 2 },
  },
  
  // ===== OUTPUT PRIMITIVES =====
  {
    type: 'text-display',
    label: 'Text Display',
    icon: 'Type',
    description: 'Show text value',
    defaultColor: '#22d3ee',
    defaultSize: { width: 3, height: 1 },
  },
  {
    type: 'number-display',
    label: 'Number Display',
    icon: 'Hash',
    description: 'Show number count',
    defaultColor: '#22d3ee',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'status-light',
    label: 'Status Light',
    icon: 'Circle',
    description: 'Color indicator',
    defaultColor: '#10b981',
    defaultSize: { width: 1, height: 1 },
  },
  {
    type: 'progress-bar',
    label: 'Progress Bar',
    icon: 'BarChart',
    description: 'Completion visualization',
    defaultColor: '#22d3ee',
    defaultSize: { width: 3, height: 1 },
  },
  {
    type: 'chart',
    label: 'Chart',
    icon: 'LineChart',
    description: 'Visualize data',
    defaultColor: '#22d3ee',
    defaultSize: { width: 4, height: 3 },
  },
  {
    type: 'list',
    label: 'List',
    icon: 'List',
    description: 'Show multiple items',
    defaultColor: '#22d3ee',
    defaultSize: { width: 3, height: 3 },
  },
  {
    type: 'alert-banner',
    label: 'Alert Banner',
    icon: 'AlertTriangle',
    description: 'Notification display',
    defaultColor: '#ef4444',
    defaultSize: { width: 4, height: 1 },
  },
  {
    type: 'sound',
    label: 'Sound',
    icon: 'Volume2',
    description: 'Audio feedback',
    defaultColor: '#22d3ee',
    defaultSize: { width: 2, height: 1 },
  },
  
  // ===== LOGIC PRIMITIVES =====
  {
    type: 'if-then',
    label: 'If/Then',
    icon: 'GitBranch',
    description: 'Conditional logic',
    defaultColor: '#a855f7',
    defaultSize: { width: 2, height: 2 },
  },
  {
    type: 'timer',
    label: 'Timer',
    icon: 'Timer',
    description: 'Delay action',
    defaultColor: '#a855f7',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'counter',
    label: 'Counter',
    icon: 'Hash',
    description: 'Track number',
    defaultColor: '#a855f7',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'listener',
    label: 'Listener',
    icon: 'Ear',
    description: 'Watch value',
    defaultColor: '#a855f7',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'broadcaster',
    label: 'Broadcaster',
    icon: 'Radio',
    description: 'Send to mesh',
    defaultColor: '#a855f7',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'filter',
    label: 'Filter',
    icon: 'Filter',
    description: 'Show subset',
    defaultColor: '#a855f7',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'transform',
    label: 'Transform',
    icon: 'RefreshCw',
    description: 'Modify data',
    defaultColor: '#a855f7',
    defaultSize: { width: 2, height: 1 },
  },
  
  // ===== LEGACY/SPECIAL =====
  {
    type: 'alert',
    label: 'Siren',
    icon: 'AlertTriangle',
    description: 'Emergency alert',
    defaultColor: '#ef4444',
    defaultSize: { width: 2, height: 1 },
  },
  {
    type: 'status',
    label: 'Status',
    icon: 'Circle',
    description: 'Status indicator',
    defaultColor: '#10b981',
    defaultSize: { width: 1, height: 1 },
  },
  {
    type: 'map',
    label: 'Map',
    icon: 'Map',
    description: 'Location display',
    defaultColor: '#3b82f6',
    defaultSize: { width: 4, height: 3 },
  },
] as const;

/**
 * Grid configuration for the chassis
 */
export const GRID_CONFIG = {
  /** Grid cell size in pixels */
  cellSize: 64,
  
  /** Grid dimensions (columns, rows) */
  columns: 6,
  rows: 8,
  
  /** Minimum widget size in grid units */
  minWidgetSize: 1,
  
  /** Maximum widget size in grid units */
  maxWidgetSize: 6,
} as const;

/**
 * Create a new widget from a template
 */
export function createWidgetFromTemplate(
  template: WidgetTemplate,
  position: { x: number; y: number }
): Widget {
  return {
    id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: template.type,
    label: template.label,
    color: template.defaultColor,
    position,
    size: template.defaultSize,
  };
}

/**
 * Validate a custom module
 */
export function validateCustomModule(module: CustomModule): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (!module.name || module.name.trim().length === 0) {
    errors.push('Module must have a name');
  }
  
  if (module.widgets.length === 0) {
    errors.push('Module must have at least one widget');
  }
  
  // Check for overlapping widgets
  for (let i = 0; i < module.widgets.length; i++) {
    for (let j = i + 1; j < module.widgets.length; j++) {
      const w1 = module.widgets[i];
      const w2 = module.widgets[j];
      
      const overlap = !(
        w1.position.x + w1.size.width <= w2.position.x ||
        w2.position.x + w2.size.width <= w1.position.x ||
        w1.position.y + w1.size.height <= w2.position.y ||
        w2.position.y + w2.size.height <= w1.position.y
      );
      
      if (overlap) {
        errors.push(`Widgets "${w1.label}" and "${w2.label}" overlap`);
      }
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

