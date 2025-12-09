# TEST PLAN: Crash & Encryption Fixes

## Phase 1: WebGL Crash Fix Testing

### Test 1: Canvas Stability on Route Changes
**Objective:** Verify Canvas doesn't crash when navigating between routes

**Steps:**
1. Start dev server: `npm run dev`
2. Navigate to `/welcome`
3. Navigate to `/genesis`
4. Navigate to `/dashboard`
5. Navigate to `/`
6. Navigate to `/workbench`
7. Navigate back to `/`

**Expected Results:**
- ✅ Canvas renders without errors
- ✅ No "WebGL context lost" errors in console
- ✅ Canvas remounts cleanly on each route change
- ✅ No memory leaks (check browser DevTools Memory tab)

**Console Checks:**
- Look for: `[Canvas Reset] Key incremented to X after route change to /path`
- Should NOT see: `WEBGL CONTEXT LOST` or `Context Lost` errors
- Should NOT see: Infinite remount loops

### Test 2: Vertex Clickability
**Objective:** Verify vertices remain clickable after route changes

**Steps:**
1. Navigate to `/` (home/WYE view)
2. Click on a vertex
3. Navigate to `/dashboard`
4. Navigate back to `/`
5. Click on a vertex again

**Expected Results:**
- ✅ Vertices are clickable
- ✅ Click events fire correctly
- ✅ No errors in console

### Test 3: Multiple Rapid Navigation
**Objective:** Stress test with rapid route changes

**Steps:**
1. Rapidly navigate: `/` → `/dashboard` → `/` → `/genesis` → `/` (repeat 10 times)
2. Check console for errors
3. Check browser memory usage

**Expected Results:**
- ✅ No crashes
- ✅ No memory leaks
- ✅ Canvas remains stable

---

## Phase 2: Encryption Fix Testing

### Test 1: Verify Encryption is Real (Not Base64)
**Objective:** Confirm messages are actually encrypted with AES-GCM

**Steps:**
1. Open browser DevTools → Network tab
2. Open browser DevTools → Console tab
3. Navigate to `/dashboard` (triggers gossip protocol)
4. Look for gossip messages in console logs
5. Check if messages are encrypted (should NOT be readable JSON)

**Expected Results:**
- ✅ Messages in console show encrypted data (base64 strings, not JSON)
- ✅ Cannot read message content without decryption
- ✅ Console logs show: `[Gossip] Sent encrypted PULSE to...`

**Code Verification:**
```typescript
// In browser console, check:
// Should see encrypted strings like: "AABBCCDD..." (base64)
// Should NOT see: {"id":"...","type":"PULSE",...} (plaintext JSON)
```

### Test 2: Encryption/Decryption Roundtrip
**Objective:** Verify messages can be encrypted and decrypted correctly

**Steps:**
1. Open browser DevTools → Console
2. Navigate to `/dashboard`
3. Wait for gossip messages to be sent/received
4. Check console for decryption success messages
5. Verify no decryption errors

**Expected Results:**
- ✅ Messages are encrypted before sending
- ✅ Messages are decrypted after receiving
- ✅ No "Decryption failed" errors
- ✅ Message content is correct after decryption

**Console Checks:**
- Should NOT see: `[Crypto] Decryption failed`
- Should NOT see: `[Gossip] Receive failed`
- Should see: `[Gossip] Sent encrypted PULSE to...`

### Test 3: Verify Different Keys Per Peer
**Objective:** Confirm each peer connection uses different encryption keys

**Steps:**
1. Set up multiple peers (or simulate)
2. Send messages to different peers
3. Verify encrypted messages are different (even for same content)

**Expected Results:**
- ✅ Same message to different peers = different encrypted output
- ✅ Each peer pair has unique encryption key
- ✅ Messages encrypted for one peer cannot be decrypted by another

---

## Manual Verification Checklist

### WebGL Crash Fix ✅
- [ ] Navigate between routes - no crashes
- [ ] Canvas remounts cleanly
- [ ] No context lost errors
- [ ] Vertices remain clickable
- [ ] No memory leaks

### Encryption Fix ✅
- [ ] Messages are encrypted (not plaintext)
- [ ] Encryption uses AES-GCM (check crypto.ts)
- [ ] Decryption works correctly
- [ ] No decryption errors in console
- [ ] Different keys per peer connection

---

## How to Verify Encryption is Real

### Method 1: Console Inspection
```javascript
// In browser console, after gossip starts:
// Look for messages - they should be base64 strings, not JSON
// Example encrypted: "AABBCCDDEEFF..." (long base64 string)
// NOT: {"id":"123","type":"PULSE",...} (readable JSON)
```

### Method 2: Code Inspection
Check `src/lib/p2p/crypto.ts`:
- ✅ Uses `crypto.subtle.encrypt()` with AES-GCM
- ✅ NOT using `btoa()` for encryption (only for final encoding)
- ✅ Generates random IV for each message
- ✅ Uses key derivation from peer addresses

### Method 3: Network Inspection
1. Open DevTools → Network tab
2. Filter for WebRTC data channels
3. Check message payloads
4. Should see encrypted data, not plaintext

---

## Success Criteria

### WebGL Crash Fix: ✅ PASS
- No crashes on route changes
- Canvas remounts successfully
- No context lost errors
- Vertices remain functional

### Encryption Fix: ✅ PASS
- Messages are encrypted (AES-GCM)
- Not using base64 encoding as encryption
- Decryption works correctly
- Constitutional requirement met

---

## If Tests Fail

### WebGL Still Crashing?
1. Check console for error messages
2. Verify `CanvasKeyProvider` is wrapping `LayoutClient`
3. Verify `CanvasLayer` uses `key={canvasKey}`
4. Check for infinite remount loops

### Encryption Not Working?
1. Check console for `[Crypto] Encryption failed` errors
2. Verify `crypto.subtle` is available (HTTPS required)
3. Check that `encrypt()` and `decrypt()` are async
4. Verify gossip.ts calls are using `await`

---

**Run these tests and report results!**





