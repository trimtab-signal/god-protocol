import { ethers } from "hardhat";

/**
 * G.O.D. PROTOCOL - ABDICATION SCRIPT (THE KILL SWITCH)
 * 
 * BURN THE BOATS: This script executes the irreversible abdication ceremony.
 * Once run, the founder permanently relinquishes all power.
 * 
 * The system becomes a public utility.
 * No central authority remains.
 * 
 * This is the George Washington moment.
 */

async function main() {
  const contractAddress = process.env.NEXT_PUBLIC_GOD_PROTOCOL_ADDRESS;
  
  if (!contractAddress) {
    throw new Error("NEXT_PUBLIC_GOD_PROTOCOL_ADDRESS not set in environment");
  }
  
  console.log("═══════════════════════════════════════════");
  console.log("  G.O.D. PROTOCOL - ABDICATION CEREMONY");
  console.log("═══════════════════════════════════════════");
  console.log(`\nContract Address: ${contractAddress}`);
  
  const [signer] = await ethers.getSigners();
  console.log(`Executor: ${signer.address}`);
  
  // Get contract instance
  const GodProtocol = await ethers.getContractAt("GodProtocol", contractAddress);
  
  // Check current state
  const primeOperator = await GodProtocol.primeOperator();
  const isAbdicated = await GodProtocol.isAbdicated();
  
  console.log(`\nCurrent Prime Operator: ${primeOperator}`);
  console.log(`Already Abdicated: ${isAbdicated}`);
  
  if (isAbdicated) {
    console.log("\n⚠️  WARNING: Power has already been abdicated.");
    console.log("This operation cannot be performed again.");
    process.exit(0);
  }
  
  if (primeOperator.toLowerCase() !== signer.address.toLowerCase()) {
    throw new Error("Only the prime operator can abdicate power");
  }
  
  // Final confirmation
  console.log("\n⚠️  FINAL WARNING:");
  console.log("This action is IRREVERSIBLE.");
  console.log("After execution:");
  console.log("  - Founder address will be set to 0x000...000");
  console.log("  - All special privileges will be revoked");
  console.log("  - The system will become a public utility");
  console.log("  - This action CANNOT be undone");
  
  // Execute abdication
  console.log("\n🔥 Executing abdication...");
  const tx = await GodProtocol.abdicatePower();
  console.log(`Transaction Hash: ${tx.hash}`);
  
  console.log("⏳ Waiting for confirmation...");
  await tx.wait();
  
  // Verify abdication
  const newPrimeOperator = await GodProtocol.primeOperator();
  const newIsAbdicated = await GodProtocol.isAbdicated();
  const abdicationTimestamp = await GodProtocol.abdicationTimestamp();
  
  console.log("\n✅ ABDICATION COMPLETE");
  console.log("═══════════════════════════════════════════");
  console.log(`New Prime Operator: ${newPrimeOperator}`);
  console.log(`Abdicated: ${newIsAbdicated}`);
  console.log(`Abdication Timestamp: ${new Date(Number(abdicationTimestamp) * 1000).toISOString()}`);
  console.log("\nThe system is now a Public Utility.");
  console.log("No central authority exists.");
  console.log("The mesh is self-governing.");
  console.log("═══════════════════════════════════════════");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ ABDICATION FAILED:");
    console.error(error);
    process.exit(1);
  });

