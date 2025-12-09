/** @type {import('tailwindcss').Config} */

/**
 * G.O.D. TAILWIND CONFIGURATION
 * 
 * Single source of truth for visual design.
 * All values come from theme tokens.
 * 
 * SEMANTIC NAMING:
 * - bg-void, bg-surface, bg-surface-dim
 * - text-text-main, text-text-muted, text-text-dim
 * - border-border-base, border-primary
 * - p-sm, p-md, p-lg (spacing)
 * - rounded-sm, rounded-md, rounded-lg (radius)
 * - shadow-glow-primary (shadows)
 * 
 * "Consistency is Calm."
 */

// Import tokens (must use require for .js config)
// Note: The actual token values are duplicated here for Tailwind compatibility
// The ThemeEngine injects CSS variables for runtime access

const COLORS = {
  // THE VOID (Backgrounds)
  void: '#000000',
  surface: '#09090b',
  surfaceDim: '#18181b',
  overlay: 'rgba(9, 9, 11, 0.8)',
  
  // GLASS (Cyber-Slate)
  glass: 'rgba(0, 0, 0, 0.5)',
  glassLight: 'rgba(0, 0, 0, 0.3)',
  glassHeavy: 'rgba(0, 0, 0, 0.7)',
  
  // THE ENERGY (Actions/States)
  primary: '#06b6d4',
  primaryDim: '#0e7490',
  primaryGlow: '#a5f3fc',
  
  secondary: '#a855f7',
  secondaryDim: '#7e22ce',
  secondaryGlow: '#e9d5ff',
  
  alert: '#ef4444',
  alertDim: '#b91c1c',
  alertGlow: '#fca5a5',
  
  success: '#22c55e',
  successDim: '#15803d',
  successGlow: '#86efac',
  
  warning: '#eab308',
  warningDim: '#a16207',
  warningGlow: '#fde047',
  
  // THE STRUCTURE (Borders)
  border: '#27272a',
  borderDim: '#18181b',
  borderActive: '#06b6d4',
  
  // THE DATA (Text)
  textMain: '#f8fafc',
  textMuted: '#94a3b8',
  textDim: '#475569',
};

const SPACING = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
  '3xl': '4rem',   // 64px
};

const RADIUS = {
  none: '0',
  sm: '0.25rem',
  md: '0.5rem',
  lg: '1rem',
  xl: '1.5rem',
  full: '9999px',
};

module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // ===================
      // COLORS (Semantic)
      // ===================
      colors: {
        // Backgrounds
        void: COLORS.void,
        surface: COLORS.surface,
        'surface-dim': COLORS.surfaceDim,
        overlay: COLORS.overlay,
        
        // Glass (Cyber-Slate)
        glass: COLORS.glass,
        'glass-light': COLORS.glassLight,
        'glass-heavy': COLORS.glassHeavy,
        
        // Brand / Energy
        primary: {
          DEFAULT: COLORS.primary,
          dim: COLORS.primaryDim,
          glow: COLORS.primaryGlow,
        },
        secondary: {
          DEFAULT: COLORS.secondary,
          dim: COLORS.secondaryDim,
          glow: COLORS.secondaryGlow,
        },
        
        // States
        alert: {
          DEFAULT: COLORS.alert,
          dim: COLORS.alertDim,
          glow: COLORS.alertGlow,
        },
        success: {
          DEFAULT: COLORS.success,
          dim: COLORS.successDim,
          glow: COLORS.successGlow,
        },
        warning: {
          DEFAULT: COLORS.warning,
          dim: COLORS.warningDim,
          glow: COLORS.warningGlow,
        },
        
        // Structure (borders)
        'border-base': COLORS.border,
        'border-dim': COLORS.borderDim,
        'border-active': COLORS.borderActive,
        
        // Text (prefixed to avoid conflict with Tailwind's text-*)
        'text-main': COLORS.textMain,
        'text-muted': COLORS.textMuted,
        'text-dim': COLORS.textDim,
        
        // Legacy aliases (for compatibility)
        'void-black': COLORS.void,
        'electric-cyan': COLORS.primary,
        'electric-cyan-light': COLORS.primaryGlow,
        'electric-cyan-dark': COLORS.primaryDim,
      },
      
      // ===================
      // SPACING (4px Grid)
      // ===================
      spacing: SPACING,
      
      // ===================
      // BORDER RADIUS
      // ===================
      borderRadius: RADIUS,
      
      // ===================
      // BOX SHADOW (Glow Effects)
      // ===================
      boxShadow: {
        'glow-primary': '0 0 20px rgba(6, 182, 212, 0.3)',
        'glow-secondary': '0 0 20px rgba(168, 85, 247, 0.3)',
        'glow-alert': '0 0 20px rgba(239, 68, 68, 0.3)',
        'glow-success': '0 0 20px rgba(34, 197, 94, 0.3)',
        'glow-warning': '0 0 20px rgba(234, 179, 8, 0.3)',
      },
      
      // ===================
      // Z-INDEX (Layers)
      // ===================
      zIndex: {
        // Layer 0: Canvas
        'canvas': 0,
        'background': 1,
        
        // Layer 1: Content
        'content': 10,
        'page': 10,
        'module': 11,
        'card': 12,
        
        // Layer 2: Controls
        'controls': 20,
        'button': 20,
        'navigation': 22,
        
        // Layer 3: Overlays
        'overlay': 30,
        'tooltip': 30,
        'dropdown': 31,
        'popover': 32,
        
        // Layer 4: Modals
        'modal': 40,
        'backdrop': 40,
        'dialog': 41,
        
        // Layer 5: System
        'toast': 50,
        'notification': 50,
        'debug': 100,
      },
      
      // ===================
      // ANIMATIONS
      // ===================
      animation: {
        'breath': 'breath 2s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'breathe': 'breathe 3s ease-in-out infinite',
      },
      keyframes: {
        breath: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
      },
      
      // ===================
      // TRANSITION DURATION
      // ===================
      transitionDuration: {
        'fast': '150ms',
        'normal': '300ms',
        'slow': '500ms',
      },
      
      // ===================
      // BACKDROP BLUR (Glassmorphism)
      // ===================
      backdropBlur: {
        'glass-sm': '8px',
        'glass-md': '16px',
        'glass-lg': '24px',
        'glass-xl': '40px',
      },
      
      // ===================
      // FONT FAMILY (Technical)
      // ===================
      fontFamily: {
        'mono': ["'JetBrains Mono'", "'Fira Code'", "'Consolas'", "'Monaco'", 'monospace'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      
      // ===================
      // LETTER SPACING (Technical Labels)
      // ===================
      letterSpacing: {
        'tight': '-0.025em',
        'normal': '0',
        'wide': '0.025em',
        'wider': '0.05em',
        'widest': '0.1em',
      },
    },
  },
  plugins: [],
};
