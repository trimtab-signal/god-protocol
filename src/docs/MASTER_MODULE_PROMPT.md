# G.O.D. PROTOCOL - MODULE GENERATION PROMPT

**For LLMs: Generate constitutional-compliant modules for the G.O.D. Protocol**

---

## YOUR TASK

Generate a complete, working React/TypeScript module file that follows ALL constitutional requirements below. Output ONLY the code file - no explanations, no markdown, just the raw TypeScript/React code.

---

## CONSTITUTIONAL REQUIREMENTS (MANDATORY)

### ✅ REQUIRED PATTERNS

1. **ModulePage Wrapper**
   ```typescript
   import { ModulePage } from '@/components/core/ModulePage';
   
   export default function MyModulePage() {
     return (
       <ModulePage>
         {/* Your content */}
       </ModulePage>
     );
   }
   ```

2. **ModuleCard Container**
   ```typescript
   import { ModuleCard } from '@/components/core/ModuleCard';
   
   <ModuleCard
     title="Module Name"
     subtitle="Brief description"
     icon="🎯"
   >
     {/* Your content */}
   </ModuleCard>
   ```

3. **BackButton Navigation**
   ```typescript
   import { BackButton } from '@/components/core/BackButton';
   
   <ModulePage>
     <BackButton />
     {/* Rest of content */}
   </ModulePage>
   ```

4. **Gossip Protocol (P2P Communication)**
   ```typescript
   import { useGossip } from '@/lib/hooks/useGossip';
   
   const { broadcast } = useGossip();
   
   // Broadcast state changes
   broadcast('module-name', { data: 'value' }, 'MEDIUM');
   ```

5. **Z-Index Layers (Use semantic classes)**
   ```typescript
   // Use: z-page, z-navigation, z-button, z-tooltip, z-dialog, z-notification
   // NEVER use: z-10, z-50, z-[9999] (arbitrary values)
   ```

### ❌ FORBIDDEN PATTERNS (VIOLATIONS)

1. **NO External API Calls**
   ```typescript
   // ❌ FORBIDDEN:
   fetch('https://api.example.com/data')
   axios.get('https://...')
   await fetch('/api/external')
   
   // ✅ CORRECT:
   broadcast('module-name', { data }, 'MEDIUM')
   ```

2. **NO External Dependencies**
   ```typescript
   // ❌ FORBIDDEN:
   import axios from 'axios'
   import { useQuery } from '@tanstack/react-query'
   
   // ✅ CORRECT:
   import { useGossip } from '@/lib/hooks/useGossip'
   ```

3. **NO localStorage for Sensitive Data**
   ```typescript
   // ❌ FORBIDDEN:
   localStorage.setItem('privateKey', key)
   
   // ✅ CORRECT:
   // Use IndexedDB or secure storage (if needed)
   // For module state, use React state or Zustand stores
   ```

4. **NO Arbitrary Z-Index**
   ```typescript
   // ❌ FORBIDDEN:
   className="z-50"
   className="z-[9999]"
   
   // ✅ CORRECT:
   className="z-navigation"
   className="z-dialog"
   ```

---

## CODE STRUCTURE TEMPLATE

```typescript
'use client';

import { useState } from 'react';
import { ModulePage } from '@/components/core/ModulePage';
import { ModuleCard } from '@/components/core/ModuleCard';
import { BackButton } from '@/components/core/BackButton';
import { useGossip } from '@/lib/hooks/useGossip';

export default function MyModulePage() {
  const [state, setState] = useState(/* initial state */);
  const { broadcast } = useGossip();

  const handleAction = () => {
    // Update local state
    setState(newState);
    
    // Broadcast to mesh
    broadcast('my-module', { state: newState }, 'MEDIUM');
  };

  return (
    <ModulePage>
      <BackButton />
      
      <div className="max-w-4xl mx-auto">
        <ModuleCard
          title="Module Name"
          subtitle="Description"
          icon="🎯"
        >
          {/* Your UI components */}
        </ModuleCard>
      </div>
    </ModulePage>
  );
}
```

---

## DESIGN SYSTEM

### Colors
- Primary: `text-cyan-400`, `bg-cyan-600`, `border-cyan-500`
- Background: `bg-black`, `bg-gray-900`
- Success: `text-green-400`, `bg-green-600/20`
- Error: `text-red-400`, `bg-red-600/20`
- Warning: `text-yellow-400`, `bg-yellow-600/20`

### Typography
- Headings: `text-2xl font-bold text-cyan-400`
- Body: `text-gray-400`
- Mono: `font-mono text-xs text-cyan-400`

### Buttons
```typescript
<button className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded font-bold transition-colors">
  Action
</button>
```

### Cards
```typescript
<div className="p-6 bg-gray-900 rounded-lg border border-cyan-500/30">
  {/* Content */}
</div>
```

---

## GOSSIP PROTOCOL USAGE

### Broadcasting State Changes
```typescript
const { broadcast } = useGossip();

// Low priority: Non-critical updates
broadcast('module-name', { data }, 'LOW');

// Medium priority: Normal state changes
broadcast('module-name', { data }, 'MEDIUM');

// High priority: Important updates
broadcast('module-name', { data }, 'HIGH');

// Critical: Emergency alerts
broadcast('module-name', { data }, 'CRITICAL');
```

### Subscribing to Messages (Optional)
```typescript
const { subscribe } = useGossip();

useEffect(() => {
  const unsubscribe = subscribe('module-name', (message) => {
    // Handle incoming message
    setState(message.payload);
  });
  
  return unsubscribe;
}, []);
```

---

## STATE MANAGEMENT

### Simple State (useState)
```typescript
const [items, setItems] = useState<string[]>([]);
```

### Complex State (Zustand - if needed)
```typescript
import { create } from 'zustand';

const useModuleStore = create((set) => ({
  data: [],
  setData: (data) => set({ data }),
}));
```

---

## EXAMPLES

### Example 1: Simple List Module
```typescript
'use client';

import { useState } from 'react';
import { ModulePage } from '@/components/core/ModulePage';
import { ModuleCard } from '@/components/core/ModuleCard';
import { BackButton } from '@/components/core/BackButton';
import { useGossip } from '@/lib/hooks/useGossip';

export default function TodoListPage() {
  const [todos, setTodos] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const { broadcast } = useGossip();

  const addTodo = () => {
    const newTodos = [...todos, input];
    setTodos(newTodos);
    broadcast('todo-list', { todos: newTodos }, 'MEDIUM');
    setInput('');
  };

  return (
    <ModulePage>
      <BackButton />
      <div className="max-w-4xl mx-auto">
        <ModuleCard title="Todo List" icon="📝">
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-4 py-2 bg-gray-900 border border-cyan-500/30 rounded text-cyan-400"
                placeholder="Add todo..."
              />
              <button
                onClick={addTodo}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 rounded font-bold"
              >
                Add
              </button>
            </div>
            <ul className="space-y-2">
              {todos.map((todo, i) => (
                <li key={i} className="p-3 bg-gray-900 rounded border border-cyan-500/20">
                  {todo}
                </li>
              ))}
            </ul>
          </div>
        </ModuleCard>
      </div>
    </ModulePage>
  );
}
```

---

## OUTPUT REQUIREMENTS

1. **Single File**: Output complete file, ready to save
2. **No Explanations**: Just code, no markdown, no comments about the code
3. **Complete Imports**: All imports included
4. **Default Export**: Must have `export default function ModuleNamePage()`
5. **Valid TypeScript**: Must compile without errors
6. **Constitutional**: Must pass all validation checks

---

## VALIDATION CHECKS (What will be checked)

✅ **Required:**
- Has `ModulePage` import and usage
- Has `ModuleCard` import and usage
- Has `BackButton` import and usage
- Has `useGossip` import and usage
- Has default export
- Valid TypeScript syntax

❌ **Forbidden:**
- No `fetch()` calls
- No `axios` imports
- No external API URLs
- No arbitrary z-index values
- No localStorage for sensitive data

---

## REMEMBER

- **Decentralized**: Use gossip protocol, not external APIs
- **Constitutional**: Follow all requirements
- **Beautiful**: Use the design system
- **Functional**: Make it work
- **Complete**: Include everything needed

**Generate code that a user can paste directly into the Forge and install immediately.**

---

**Now generate the module based on the user's request.**





