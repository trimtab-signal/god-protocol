/**
 * Generate ABI from compiled contract
 * Run: npx ts-node scripts/generate-abi.ts
 */

import * as fs from 'fs';
import * as path from 'path';

async function main() {
  const artifactsPath = path.join(__dirname, '../artifacts/contracts/GodProtocol.sol/GodProtocol.json');
  
  if (!fs.existsSync(artifactsPath)) {
    console.error('Contract not compiled. Run: npx hardhat compile');
    process.exit(1);
  }
  
  const artifact = JSON.parse(fs.readFileSync(artifactsPath, 'utf-8'));
  const abi = artifact.abi;
  
  // Write to contracts directory
  const outputPath = path.join(__dirname, '../contracts/GodProtocol.json');
  fs.writeFileSync(outputPath, JSON.stringify(abi, null, 2));
  
  console.log(`✅ ABI written to ${outputPath}`);
}

main().catch(console.error);

