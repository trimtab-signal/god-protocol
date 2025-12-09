# G.O.D. Theme Refactoring Guide

## "Consistency is Calm"

This guide documents the theme system and how to migrate components to use semantic classes.

---

## The Rules

1. **NO arbitrary hex codes** - Use tokens only
2. **NO arbitrary spacing** - Use spacing scale (xs/sm/md/lg/xl)
3. **NO custom colors** - Use semantic names
4. **NO inline styles** - Use Tailwind classes

---

## The System

```
tokens.ts → tailwind.config.js → ThemeEngine.tsx → Components
     ↓              ↓                   ↓
  Source        Tailwind            CSS Vars
  of Truth      Classes              for JS
```

---

## Color Migration

| Old (Bad) | New (Good) | Purpose |
|-----------|------------|---------|
| `bg-black` | `bg-void` | Deepest background |
| `bg-gray-900` | `bg-surface` | Card backgrounds |
| `bg-gray-800` | `bg-surface-dim` | Slightly lighter |
| `text-white` | `text-text-main` | Primary text |
| `text-gray-400` | `text-text-muted` | Secondary text |
| `text-gray-600` | `text-text-dim` | Watermarks |
| `border-gray-700` | `border-border-base` | Standard borders |
| `border-gray-900` | `border-border-dim` | Subtle borders |
| `border-cyan-500` | `border-primary` | Active borders |
| `text-cyan-400` | `text-primary` | Brand accent |
| `text-purple-500` | `text-secondary` | Creation/forge |
| `text-red-500` | `text-alert` | Critical/danger |
| `text-green-500` | `text-success` | Stable/healthy |
| `text-yellow-500` | `text-warning` | Caution |

---

## Spacing Migration (4px Grid)

| Old (Bad) | New (Good) | Value |
|-----------|------------|-------|
| `p-1` | `p-xs` | 4px |
| `p-2` | `p-sm` | 8px |
| `p-4` | `p-md` | 16px |
| `p-6` | `p-lg` | 24px |
| `p-8` | `p-xl` | 32px |
| `gap-4` | `gap-md` | 16px |
| `mb-8` | `mb-xl` | 32px |

---

## Shadow Classes

| Class | Effect |
|-------|--------|
| `shadow-glow-primary` | Cyan glow |
| `shadow-glow-secondary` | Purple glow |
| `shadow-glow-alert` | Red glow |
| `shadow-glow-success` | Green glow |
| `shadow-glow-warning` | Yellow glow |

---

## Transition Classes

| Class | Duration |
|-------|----------|
| `duration-fast` | 150ms |
| `duration-normal` | 300ms |
| `duration-slow` | 500ms |

---

## Z-Index Layers

| Class | Value | Use |
|-------|-------|-----|
| `z-canvas` | 0 | 3D canvas |
| `z-content` | 10 | Page content |
| `z-controls` | 20 | Buttons, inputs |
| `z-overlay` | 30 | Tooltips, dropdowns |
| `z-modal` | 40 | Modals, dialogs |
| `z-toast` | 50 | Notifications |
| `z-debug` | 100 | Debug tools |

---

## Three.js Color Access

```typescript
import { getThemeColor, getPrimaryColor } from '@/lib/theme/utils';

// In your component:
const color = getPrimaryColor(); // '#06b6d4'

// Or specific colors:
const alertColor = getThemeColor('alert'); // '#ef4444'
```

---

## Component Checklist

For each component migration:

- [ ] Replace all arbitrary hex colors
- [ ] Replace all arbitrary spacing values
- [ ] Use semantic class names
- [ ] Remove inline styles
- [ ] Add hover states with glow effects
- [ ] Use transition duration classes
- [ ] Test in dark mode (always dark)

---

## Example Migration

### Before (Chaotic):
```tsx
<div className="bg-gray-900 border border-gray-700 text-white p-6 rounded-lg">
  <h2 className="text-cyan-400 text-xl mb-4">Title</h2>
  <p className="text-gray-400">Content</p>
</div>
```

### After (Semantic):
```tsx
<div className="bg-surface border border-border-base text-text-main p-lg rounded-lg">
  <h2 className="text-primary text-xl mb-md">Title</h2>
  <p className="text-text-muted">Content</p>
</div>
```

---

## Benefits

✅ **Cognitive Ease:** Learn once, apply everywhere
✅ **Self-Healing:** Change one value, update entire app
✅ **Type Safety:** Tokens are importable TypeScript
✅ **Visual Silence:** Consistent, calm, predictable
✅ **Semantic Meaning:** Colors have PURPOSE
✅ **Mathematical Spacing:** 4px grid enforced
✅ **Three.js Sync:** CSS variables bridge to WebGL
✅ **Future-Proof:** Easy to add themes later

---

## Token Location

All tokens are defined in:
```
src/lib/theme/tokens.ts
```

To change a color across the entire app, update it there.
The ThemeEngine will inject it as a CSS variable automatically.




