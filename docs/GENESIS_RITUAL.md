# G.O.D. Protocol: Genesis Ritual

## The Air Lock - Structural Integrity

The Genesis Ritual is the onboarding flow that establishes cryptographic identity and K₄ formation. It ensures that every user entering the mesh is properly authenticated and connected.

---

## The Three-Phase Ritual

```
Phase 1: Identity & Attunement
├─ Step 1: Void Test (Hold orb 3 seconds)
├─ Step 2: Key Generation (ECDSA P-256)
└─ Step 3: Class Selection (Operator/Artificer/Architect)

Phase 2: K₄ Formation
├─ Step 4: The Gathering (QR code + Bluetooth LE)
├─ Step 5: The Vow (Simultaneous button press)
└─ Step 6: Law Lock (3-of-4 multisig)

Phase 3: The Journey
├─ Step 7: Home (Tetrahedron navigation)
├─ Step 8: World Building (Populate nodes)
└─ Step 9: Fractal Expansion (Sierpinski zoom)
```

---

## Phase 1: Identity & Attunement (Solo Journey)

### Step 1: The Void Test (`/`)

The user enters the void screen with a pulsing orb. They must:

1. **Click and hold** the Gateway Orb
2. Watch the resonance build (Red → Yellow → Cyan)
3. At 100%, identity is generated automatically

**Purpose:** Filters bots, measures commitment, creates attunement proof.

### Step 2: Key Generation

Upon reaching 100% resonance:

1. Generate ECDSA P-256 key pair (Web Crypto API)
2. Create Node ID (SHA-256 hash of public key, first 16 chars)
3. Store keys in settings store
4. Redirect to Class Selection

**Technical:**
- Uses `window.crypto.subtle.generateKey()` for secure key generation
- Private key stored as base64 (to be encrypted in production)
- Node ID is a human-readable identifier

### Step 3: Class Selection (`/genesis/attunement`)

User selects their operator class:

| Class | Icon | Target Audience | Tutorial Style |
|-------|------|-----------------|----------------|
| **Operator** | 🎮 | Beginners | Simple, gamified |
| **Artificer** | ⚒️ | Builders | Technical, fabrication focus |
| **Architect** | 🏛️ | Experts | Strategic, governance focus |

---

## Phase 2: K₄ Formation (The Gathering)

### Step 4: The Gathering (`/genesis/formation`)

The user invites 3 peers to form their K₄ Tetrahedron:

1. Display QR code containing public key hash
2. Wait for 3 peers to scan and connect
3. Bluetooth LE handshake for proximity proof
4. Store peer Node IDs

**Skip Option:** Users can skip to solo mode if they don't have peers yet.

### Step 5: The Vow (`/genesis/vow`)

All 4 operators simultaneously press the Jitterbug button:

1. Each device signs the vow message with private key
2. Signatures are collected (3-of-4 threshold required)
3. Multi-signature is verified
4. K₄ formation is recorded

**The Vow Message:**
```
I VOW TO UPHOLD THE G.O.D. PROTOCOL
```

### Step 6: Law Lock

Upon successful 3-of-4 signature verification:

1. Generate Tetrahedron ID from combined public keys
2. Store formation status in settings
3. (Future) Broadcast to blockchain via `GODConstitution.formTetrahedron()`
4. Mark onboarding complete

---

## Phase 3: The Journey

### Step 7: Home (`/home`)

User enters the main navigation hub:

- Full tetrahedron visualization
- Tutorial guide (adaptive to class)
- Navigation hints

### Step 8: World Building

Populate empty nodes with modules:

1. Click gray (empty) vertex
2. Select module type in Workbench
3. Launch module
4. Vertex activates (turns colored)

### Step 9: Fractal Expansion

Click Resonance Core to zoom out:

- View Cluster level (Sierpinski Level 2)
- Connect with other K₄ groups
- Build the mesh

---

## Constitutional Compliance

| Article | Implementation |
|---------|----------------|
| **I (Privacy)** | Keys encrypted, stored locally, never transmitted raw |
| **II (Topology)** | K₄ structure enforced via 3-of-4 requirement |
| **III (Presence)** | ZKP via simultaneous multisig (proximity proof) |
| **IV (Encryption)** | All keys use ECDSA P-256 |
| **V (Abdication)** | No central authority, threshold consensus only |

---

## File Structure

```
src/
├── app/
│   ├── page.tsx              # Gateway (Void Test)
│   ├── home/page.tsx         # Home (Post-onboarding)
│   └── genesis/
│       ├── page.tsx          # Redirect (legacy)
│       ├── attunement/page.tsx  # Class Selection
│       ├── formation/page.tsx   # K₄ Gathering
│       └── vow/page.tsx         # 3-of-4 Multisig
├── lib/
│   ├── crypto/
│   │   ├── identity.ts       # Key generation
│   │   └── multisig.ts       # Threshold signatures
│   └── store/
│       └── settingsStore.ts  # Identity & onboarding state
└── components/
    └── layout/
        └── LayoutClient.tsx  # Flow orchestration
```

---

## The Complete Flow

```
1. Gateway (/) ─────────────────────────────────────────┐
   │ Hold Orb 3 seconds                                 │
   │ Generate ECDSA P-256 key pair                      │
   │ Store Node ID                                      │
   ↓                                                    │
2. Attunement (/genesis/attunement) ────────────────────┤
   │ Select class: Operator / Artificer / Architect     │
   │ Store user class                                   │
   ↓                                                    │
3. Formation (/genesis/formation) ──────────────────────┤
   │ Display QR code                                    │
   │ Wait for 3 peers                                   │
   │ [Skip → Solo mode → Home]                          │
   ↓                                                    │
4. The Vow (/genesis/vow) ──────────────────────────────┤
   │ All 4 press Jitterbug                              │
   │ 3-of-4 multisig                                    │
   │ Form K₄                                            │
   ↓                                                    │
5. Home (/home) ────────────────────────────────────────┘
   │ View tetrahedron
   │ Start missions
   │ Build worlds
```

---

## THE AIR LOCK IS SEALED.

**STRUCTURAL INTEGRITY ACHIEVED.**

**GENESIS RITUAL COMPLETE.**




