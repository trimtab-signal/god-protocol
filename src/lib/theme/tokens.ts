/**
 * G.O.D. THEME TOKENS
 * 
 * The Single Source of Truth for all visual design.
 * 
 * RULES:
 * 1. These are the ONLY allowed values
 * 2. NO arbitrary hex codes in components
 * 3. Use semantic names (bg-surface, text-main)
 * 4. Update here to change entire app
 * 
 * "For a neurodivergent mind, Consistency is Calm."
 */

export const GOD_THEME = {
  // ===================
  // COLORS
  // ===================
  
  colors: {
    // THE VOID (Backgrounds)
    void: '#000000',        // Deepest black - space itself
    surface: 'rgba(9, 9, 11, 0.6)', // Transparent Zinc-950 - Cyber-Slate glass
    surfaceDim: '#18181b',  // Zinc-900 - slightly lighter
    overlay: 'rgba(9, 9, 11, 0.8)', // Glassmorphism base
    
    // GLASS (Cyber-Slate Transparency)
    glass: 'rgba(0, 0, 0, 0.5)',      // 50% transparent black
    glassLight: 'rgba(0, 0, 0, 0.3)', // 30% transparent black
    glassHeavy: 'rgba(0, 0, 0, 0.7)', // 70% transparent black
    
    // THE ENERGY (Actions/States)
    primary: '#06b6d4',     // Cyan-500 - systems nominal
    primaryDim: '#0e7490',  // Cyan-700 - subdued
    primaryGlow: '#a5f3fc', // Cyan-200 - highlights
    
    secondary: '#a855f7',   // Purple-500 - creation/forge
    secondaryDim: '#7e22ce', // Purple-700
    secondaryGlow: '#e9d5ff', // Purple-200
    
    alert: '#ef4444',       // Red-500 - critical/danger
    alertDim: '#b91c1c',    // Red-700
    alertGlow: '#fca5a5',   // Red-300
    
    success: '#22c55e',     // Green-500 - stable
    successDim: '#15803d',  // Green-700
    successGlow: '#86efac', // Green-300
    
    warning: '#eab308',     // Yellow-500 - caution
    warningDim: '#a16207',  // Yellow-700
    warningGlow: '#fde047', // Yellow-300
    
    // THE STRUCTURE (Borders/Lines)
    border: '#27272a',      // Zinc-800 - subtle containment
    borderDim: '#18181b',   // Zinc-900 - very subtle
    borderActive: '#06b6d4', // Cyan - focus state
    
    // THE DATA (Text)
    textMain: '#f8fafc',    // Slate-50 - high legibility
    textMuted: '#94a3b8',   // Slate-400 - low visual noise
    textDim: '#475569',     // Slate-600 - watermarks
  },
  
  // ===================
  // SPACING (The Rhythm)
  // 4px Grid System
  // ===================
  
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem',   // 64px
  },
  
  // ===================
  // RADIUS (The Geometry)
  // ===================
  
  radius: {
    none: '0',
    sm: '0.25rem',   // 4px - sharp/technical
    md: '0.5rem',    // 8px - standard UI
    lg: '1rem',      // 16px - containers
    xl: '1.5rem',    // 24px - large cards
    full: '9999px',  // Orbs/buttons
  },
  
  // ===================
  // SHADOWS
  // ===================
  
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.5)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.5)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
    
    // Glow effects
    glowPrimary: '0 0 20px rgba(6, 182, 212, 0.3)',
    glowSecondary: '0 0 20px rgba(168, 85, 247, 0.3)',
    glowAlert: '0 0 20px rgba(239, 68, 68, 0.3)',
    glowSuccess: '0 0 20px rgba(34, 197, 94, 0.3)',
    glowWarning: '0 0 20px rgba(234, 179, 8, 0.3)',
  },
  
  // ===================
  // MOTION (The Physics)
  // ===================
  
  transition: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '500ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
  
  // ===================
  // TYPOGRAPHY (Technical/Submarine)
  // ===================
  
  fontFamily: {
    mono: "'JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', monospace",
    sans: 'Inter, system-ui, sans-serif',
  },
  
  fontSize: {
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    lg: '1.125rem',    // 18px
    xl: '1.25rem',     // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
  },
  
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
  
  letterSpacing: {
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',   // Technical labels
  },
  
  // ===================
  // Z-INDEX (The Layers)
  // ===================
  
  zIndex: {
    canvas: 0,
    content: 10,
    controls: 20,
    overlay: 30,
    modal: 40,
    toast: 50,
    debug: 100,
  },
  
  // ===================
  // GLASSMORPHISM (Cyber-Slate)
  // ===================
  
  glass: {
    blur: {
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '40px',      // Heavy backdrop blur
    },
    opacity: {
      light: 0.3,      // 30%
      base: 0.5,      // 50%
      heavy: 0.7,      // 70%
    },
  },
  
  // ===================
  // NEON BORDERS (Status-based)
  // ===================
  
  neon: {
    primary: 'rgba(6, 182, 212, 0.5)',    // Cyan
    secondary: 'rgba(168, 85, 247, 0.5)',  // Purple
    success: 'rgba(34, 197, 94, 0.5)',     // Green
    warning: 'rgba(234, 179, 8, 0.5)',     // Amber
    alert: 'rgba(239, 68, 68, 0.5)',       // Red
  },
} as const;

// Export individual sections for convenience
export const COLORS = GOD_THEME.colors;
export const SPACING = GOD_THEME.spacing;
export const RADIUS = GOD_THEME.radius;
export const SHADOWS = GOD_THEME.shadows;
export const TRANSITION = GOD_THEME.transition;
export const Z_INDEX = GOD_THEME.zIndex;

// Type exports
export type ThemeColors = typeof GOD_THEME.colors;
export type ThemeSpacing = typeof GOD_THEME.spacing;
export type AccentColor = 'primary' | 'secondary' | 'alert' | 'success' | 'warning';


