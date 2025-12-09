# Genesis Gate - Setup Instructions

## Required Dependencies

The Genesis Gate requires the following packages. Install them with:

```bash
npm install maath @react-spring/three
```

**Note:** The current implementation uses manual star generation (no maath dependency) and simple state transitions (no @react-spring/three). For full functionality with smoother animations, install these packages.

## Components Created

1. **Starfield.tsx** - Deep space background with 5000 stars
2. **GatewayOrb.tsx** - The Genesis Seed (clickable orb)
3. **MasterScene.tsx** - Manages transition from Orb → Tetrahedron
4. **page.tsx** - Simplified to minimal overlay

## How It Works

1. **Entry:** User lands on home page. Only stars and the Orb are visible.
2. **Inspection:** User can orbit around the Orb (OrbitControls enabled).
3. **Decision:** User clicks the Orb → Triggers `handleEnter()`.
4. **Transition:** Orb fades, Tetrahedron appears.
5. **Inside:** User is now "Inside" the mesh, can interact with Tetrahedron.

## Current Status

✅ Starfield component created (manual star generation)
✅ GatewayOrb component created (with hover effects)
✅ MasterScene component created (state-based transition)
✅ Home page simplified (minimal UI)
✅ CanvasLayer updated to use MasterScene

## Next Steps (Optional Enhancements)

- Install `maath` for optimized star generation
- Install `@react-spring/three` for smoother camera transitions
- Add camera animation during transition (fly-through effect)
- Add sound effects for the "enter" action





