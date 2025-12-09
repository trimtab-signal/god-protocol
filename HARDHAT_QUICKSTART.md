# G.O.D. PROTOCOL - HARDHAT QUICK START

**Constitutional Testing on Local Chain**

---

## Quick Start Commands

```bash
# 1. Install dependencies (if not already done)
npm install

# 2. Compile contracts
npm run compile

# 3. Start local blockchain (in terminal 1)
npm run node

# 4. Deploy contract (in terminal 2)
npm run deploy:local

# 5. Run tests
npm test
```

---

## Network Configuration

**Local Hardhat Network:**
- **RPC URL:** `http://127.0.0.1:8545`
- **Chain ID:** `31337`
- **Accounts:** 20 pre-funded accounts (10,000 ETH each)
- **Mining:** Instant (auto-mining enabled)

---

## Contract Structure

```
GodProtocol.sol
├── Article I: Privacy (ENCRYPTION_REQUIRED)
├── Article II: Topology (K₄, size=4)
├── Article III: Presence (3-of-4 multisig)
├── formTetrahedron() - Form K₄ structure
├── recordPhysicalMeeting() - Record presence
├── checkTetrahedronHealth() - Monitor health
├── getTetrahedron() - Query state
└── abdicatePower() - The George Washington Moment
```

---

## Test Coverage

✅ **Deployment Tests**
- Prime operator setup
- Constitutional constants
- Initial state

✅ **K₄ Topology Tests**
- Valid tetrahedron formation
- Duplicate address rejection
- Zero address rejection
- Multi-membership prevention
- Data storage verification

✅ **Presence Tests**
- 3-of-4 quorum validation
- Non-member rejection
- Timestamp updates
- Meeting recording

✅ **Health Monitoring**
- Initial health check
- Degradation over time
- Recovery through meetings

✅ **Power Abdication**
- Successful abdication
- Permission checks
- Irreversibility
- Timestamp recording

✅ **Vertex Tracking**
- Membership tracking
- Tetrahedron mapping

---

## Deployment Flow

1. **Start Local Chain**
   ```bash
   npm run node
   ```
   - Starts Hardhat network
   - Creates 20 test accounts
   - Displays account addresses and private keys

2. **Deploy Contract**
   ```bash
   npm run deploy:local
   ```
   - Compiles contract
   - Deploys to local network
   - Outputs contract address
   - Verifies deployment

3. **Update Environment**
   - Copy contract address from deployment output
   - Add to `.env`:
     ```
     NEXT_PUBLIC_GOD_PROTOCOL_ADDRESS=0x...
     ```

4. **Run Tests**
   ```bash
   npm test
   ```
   - Executes full test suite
   - Verifies constitutional compliance
   - Tests all edge cases

---

## Frontend Integration

After deploying, update your frontend to use the local chain:

```typescript
// src/lib/web3/contract.ts already configured
// Just update .env with deployed contract address

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_GOD_PROTOCOL_ADDRESS;
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545";
```

**Usage in components:**

```typescript
import { useContract } from '@/lib/hooks/useContract';

function MyComponent() {
  const { contract, formTetrahedron, registerVertex } = useContract();
  
  // Form a tetrahedron
  const handleFormation = async () => {
    const vertices = [addr1, addr2, addr3, addr4];
    const tx = await formTetrahedron(vertices);
    await tx.wait();
  };
}
```

---

## Testing Workflow

### Run All Tests
```bash
npm test
```

### Run Specific Test File
```bash
npx hardhat test test/GodProtocol.test.ts
```

### Run with Gas Reporting
```bash
REPORT_GAS=true npm test
```

### Run with Coverage
```bash
npx hardhat coverage
```

---

## Scripts

### `npm run compile`
Compiles Solidity contracts and generates TypeScript types.

### `npm run node`
Starts local Hardhat blockchain node.

### `npm run deploy:local`
Deploys contract to local network.

### `npm run test`
Runs comprehensive test suite.

### `npm run abdicate`
Executes power abdication (irreversible on mainnet).

---

## Important Notes

⚠️ **Local Development Only**
- This setup is for testing only
- Do NOT use test private keys in production
- Do NOT commit `.env` file to git

🔒 **Immutability**
- Contracts cannot be upgraded
- No admin backdoors
- Code is law

📜 **Constitutional Compliance**
- All tests verify constitutional articles
- 3-of-4 quorum enforced
- K₄ topology verified
- Physical presence required

---

## Troubleshooting

### "Error: Cannot find module 'hardhat'"
```bash
npm install
```

### "Error: Network 'localhost' not found"
Start the local node first:
```bash
npm run node
```

### "Error: Insufficient funds"
The local network provides 10,000 ETH per account. If you're seeing this error, check your account selection.

### "Error: Contract not deployed"
Deploy the contract first:
```bash
npm run deploy:local
```

### "Tests failing"
1. Ensure local node is running
2. Clean and recompile:
   ```bash
   npx hardhat clean
   npm run compile
   npm test
   ```

---

## Next Steps

1. ✅ Setup complete
2. 🚀 Start local chain: `npm run node`
3. 📜 Deploy contract: `npm run deploy:local`
4. ✅ Run tests: `npm test`
5. 🔗 Update `.env` with contract address
6. 🌐 Start frontend: `npm run dev`
7. 🎮 Test Genesis flow in browser

---

**CONSTITUTIONAL TESTING ENABLED.**
**EXECUTE.**




