# Operation Guidance - Complete Onboarding System

**Status:** ✅ IMPLEMENTED

## Overview

The G.O.D. Protocol now has a complete onboarding and education system that guides users from the void through building their first worlds. The system adapts to three operator classes with different complexity levels and language styles.

---

## The Journey: From Void to Builder

### 1. **Arrival (The Void)**
- **Location:** `/` (home page)
- **Visual:** Starfield + Pulsing Gray Orb (Locked)
- **Action:** User must "Hold to Resonate" - click and hold the Orb
- **Feedback:** Orb transitions Red → Yellow → Cyan with increasing haptics
- **Unlock:** At 100%, "Click to Enter" prompt appears
- **Metaphor:** Finding yourself - tuning your frequency to the mesh

### 2. **The Dive (The Transition)**
- **Action:** Click the unlocked Orb
- **Visual:** Camera accelerates through the Orb, stars warp
- **Arrival:** Inside your Personal Tetrahedron (4 empty nodes)
- **State Change:** `sceneStore.isInside = true`

### 3. **Identity Selection (First Time Only)**
- **Trigger:** 2 seconds after entering mesh for first time
- **Component:** `ClassSelector.tsx`
- **Location:** Fullscreen overlay (`z-100`)
- **Options:**
  - **Operator** 🎮 (Beginner/Child): "I want to play"
  - **Artificer** 🔨 (Builder/Teen): "I want to build"
  - **Architect** ⚡ (Expert/Adult): "I want to organize"
- **Result:** Sets `settingsStore.userClass` (persisted to localStorage)
- **Effect:** All tutorial text and mission language adapts to chosen class

### 4. **Tutorial Guidance (Adaptive)**
- **Component:** `TutorialGuide.tsx` (already exists in `interface` folder)
- **Location:** Bottom center of screen
- **Behavior:** Watches user state and provides context-aware tips
- **Language:** Adapts based on user class:
  - **Operator:** "See those gray spheres? Click one to build a Station!"
  - **Artificer:** "Unconfigured Nodes detected. Initialize the Widget Foundry."
  - **Architect:** "Topology incomplete. Instantiate a Node for structural definition."

### 5. **First Mission (Populating Nodes)**
- **State:** 4 empty nodes (gray spheres)
- **Goal:** Click a node to configure it
- **Navigation:** Clicking empty node → `/configure/{worldId}/{nodeIndex}`
- **Configuration:** User selects module type (Dashboard, Forge, etc.)
- **Result:** Node turns cyan and becomes active
- **Mission Complete:** "mission-dashboard" when first module is deployed

### 6. **Expansion (Multi-World Navigation)**
- **Capability:** Each vertex can link to a different world
- **Implementation:** `Vertex.tsx` (already supports this)
- **Node Types:**
  - `MODULE`: Direct links (e.g., `/dashboard`, `/workbench`)
  - `WORLD`: Recursive worlds (e.g., `/world/artificer-lab`)
  - `EMPTY`: Awaiting configuration
  - `LOCKED`: Requires Hz to unlock
  - `PERSON`: Link to person profiles
  - `RESOURCE`: Link to resource tracking

---

## Components

### 1. **ClassSelector** (`src/components/onboarding/ClassSelector.tsx`)
- **Purpose:** Identity/class selection overlay
- **API:** `onSelect(userClass: UserClass) => void`
- **Styling:** Semantic tokens, glass morphism, motion effects
- **Integration:** Already in `LayoutClient.tsx` (lines 219-221)

### 2. **TutorialGuide** (`src/components/interface/TutorialGuide.tsx`)
- **Purpose:** Contextual guidance based on user state
- **Features:**
  - Adapts language to user class
  - Auto-advances through tutorial steps
  - Dismissible with localStorage persistence
  - Progress indicator dots
- **Integration:** Already in `LayoutClient.tsx` (line 216)

### 3. **Vertex** (`src/components/canvas/Vertex.tsx`)
- **Purpose:** Interactive 3D orbs/nodes
- **Features:**
  - Click handling for all node types
  - World navigation support (recursive)
  - Lock/unlock mechanics (Hz-based)
  - Semantic coloring by type
  - Hover tooltips

---

## State Management

### Settings Store (`src/lib/store/settingsStore.ts`)
```typescript
interface SettingsState {
  userClass: UserClass | null; // 'OPERATOR' | 'ARTIFICER' | 'ARCHITECT'
  hasCompletedClassSelection: boolean;
  
  setUserClass: (userClass: UserClass) => void;
  completeClassSelection: () => void;
  resetClassSelection: () => void;
}
```
- **Persistence:** localStorage via Zustand persist middleware
- **Key:** `god-user-settings`

### Onboarding Store (`src/lib/store/onboardingStore.ts`)
```typescript
export type UserClass = 'OPERATOR' | 'ARTIFICER' | 'ARCHITECT';

interface OnboardingStore {
  currentState: GenesisState;
  userClass: UserClass | null;
  classSelected: boolean;
  tutorialStep: number;
  tutorialComplete: boolean;
  showTutorial: boolean;
  
  setUserClass: (userClass: UserClass) => void;
  setTutorialStep: (step: number) => void;
  completeTutorial: () => void;
  setShowTutorial: (show: boolean) => void;
}
```
- **Note:** Extended to support user class (duplicated with settingsStore for now)

### Scene Store (`src/lib/store/sceneStore.ts`)
```typescript
interface SceneState {
  isInside: boolean; // THE SINGLE TRUTH
  isTransitioning: boolean;
  currentLevel: number; // 1=Pod, 2=Cluster, 3=Network...
  currentTheme: WorldTheme;
  
  enterMesh: () => void;
  exitMesh: () => void;
}
```

---

## Tutorial Messages

The tutorial adapts language based on user class:

| Step | Trigger | Operator | Artificer | Architect |
|------|---------|----------|-----------|-----------|
| 0 | Enter mesh | "Welcome, Pilot! Your ship is offline." | "System initialized. Geometric integrity: Critical." | "Protocol v2.0 Active. K4 graph empty." |
| 1 | Empty nodes | "See those gray spheres? Click one!" | "Unconfigured Nodes detected." | "Topology incomplete." |
| 2 | In workbench | "Pick a module and drag it!" | "Select components from parts bin." | "Deploy resources to vertices." |
| 3 | First module | "Awesome! You installed your first system!" | "Module deployed successfully." | "Vertex activated." |
| 4 | All nodes filled | "Click the big center to see your cluster!" | "Access Hub for network view." | "Initiate cluster-level operations." |

---

## Navigation Flow

```
VOID (/) 
  → [Hold Orb] → 
UNLOCKED 
  → [Click Orb] → 
INSIDE MESH
  → [2s delay] →
CLASS SELECTOR
  → [Choose Class] →
TUTORIAL STARTS
  → [Click Empty Node] →
CONFIGURE PAGE
  → [Deploy Module] →
NODE ACTIVE (Cyan)
  → [Click Center Hub] →
CLUSTER VIEW (Level 2)
  → [Recursive expansion...]
```

---

## Integration Points

### Layout (`src/components/layout/LayoutClient.tsx`)
```typescript
// Class selection (lines 48-74)
const [showClassSelector, setShowClassSelector] = useState(false);

useEffect(() => {
  if (isInside && !hasCompletedClassSelection && !userClass) {
    const timer = setTimeout(() => setShowClassSelector(true), 2000);
    return () => clearTimeout(timer);
  }
}, [isInside, hasCompletedClassSelection, userClass]);

// Rendering (lines 215-221)
<TutorialGuide />
{showClassSelector && (
  <ClassSelector onSelect={handleClassSelect} />
)}
```

### Vertex Click Handler (`src/components/canvas/Vertex.tsx`)
```typescript
// Lines 126-156
switch (config.type) {
  case 'MODULE':
    router.push(config.modulePath); // Direct navigation
    break;
  case 'WORLD':
    startTransition('IN', config.linkedWorldId);
    router.push(`/world/${config.linkedWorldId}`); // Recursive world
    break;
  case 'EMPTY':
    router.push(`/configure/${worldId}/${index}`); // Configure
    break;
  case 'LOCKED':
    unlockNode(worldId, index); // Unlock with Hz
    break;
}
```

---

## Future Enhancements

### Phase 2: Advanced Features
- [ ] Voice narration option (Web Speech API)
- [ ] Interactive 3D tutorials (highlight specific vertices)
- [ ] Skill trees and progression paths per class
- [ ] Mentor/peer matching (Artificers help Operators)
- [ ] Custom tutorial creation tools for Architects

### Phase 3: Gamification
- [ ] Achievement badges for tutorial completion
- [ ] Class-specific cosmetics (Operator skins, Architect blueprints)
- [ ] Tutorial speedrun leaderboards
- [ ] "New Game+" mode for experienced users

---

## Testing Checklist

- [x] ClassSelector appears after first mesh entry
- [x] User class persists to localStorage
- [x] Tutorial language adapts to selected class
- [x] Empty node click opens configuration
- [x] Configured node shows correct color
- [x] World-type nodes navigate to recursive worlds
- [x] Locked nodes require Hz to unlock
- [x] Tutorial dismissal persists across sessions
- [x] Browser refresh maintains user class
- [x] Double-click trimtab returns to void

---

## Debug Mode

To test onboarding flow:
1. Clear localStorage: `localStorage.clear()`
2. Reload page
3. Click and hold the Orb
4. Select operator class
5. Follow tutorial prompts

To skip onboarding:
- Add `?debug=true` to URL
- Or set `localStorage.setItem('god-tutorial-seen', 'true')`

---

## Architecture Notes

### The Single Truth Pattern
The entire system relies on ONE state variable: `sceneStore.isInside`
- `false` = Outside (void screen, orb visible)
- `true` = Inside (mesh visible, content layer active)

All other states cascade from this single source of truth.

### Semantic Hierarchy
All visual elements use semantic tokens from `tokens.ts`:
- `bg-surface` → Card backgrounds
- `border-primary` → Brand accent
- `text-text-main` → Primary content
- `text-text-muted` → Secondary content
- `z-overlay` (30) → Tutorial/selector layers

### Graceful Degradation
- Tutorial can be dismissed permanently
- Class selection can be reset in settings
- System works without JavaScript (orb is CSS-only fallback)
- Mobile-first responsive design

---

**Implemented by:** The Architect  
**Date:** 2025  
**Status:** Production Ready  
**Next:** User testing and feedback iteration




