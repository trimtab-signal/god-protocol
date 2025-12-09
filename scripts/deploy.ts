import { ethers } from "hardhat";
import hre from "hardhat";

/**
 * G.O.D. PROTOCOL - DEPLOYMENT SCRIPT
 * 
 * Deploys the immutable constitutional contract.
 * Once deployed, this contract can NEVER be upgraded.
 */

async function main() {
  console.log("Deploying G.O.D. Protocol Constitution...");
  console.log("═══════════════════════════════════════════");
  
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying with account: ${deployer.address}`);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Account balance: ${ethers.formatEther(balance)} ETH`);
  
  // Deploy contract
  const GodProtocol = await ethers.getContractFactory("GodProtocol");
  const protocol = await GodProtocol.deploy();
  
  await protocol.waitForDeployment();
  const contractAddress = await protocol.getAddress();
  
  console.log("\n✅ Constitution deployed successfully!");
  console.log("═══════════════════════════════════════════");
  console.log(`Contract Address: ${contractAddress}`);
  console.log(`Founder: ${await protocol.primeOperator()}`);
  console.log(`Tetrahedron Size: ${await protocol.TETRAHEDRON_SIZE()}`);
  console.log(`Quorum Threshold: ${await protocol.QUORUM_THRESHOLD()}`);
  console.log(`Max Days Between Meetings: ${await protocol.MAX_DAYS_BETWEEN_MEETINGS()}`);
  console.log(`Abdicated: ${await protocol.isAbdicated()}`);
  
  // Wait for block confirmations (for verification)
  console.log("\n⏳ Waiting for block confirmations...");
  const deployTx = protocol.deploymentTransaction();
  if (deployTx) {
    await deployTx.wait(6);
  }
  
  // Verify on Etherscan (if network supports it)
  if (process.env.ETHERSCAN_API_KEY && hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
    console.log("\n🔍 Verifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("✅ Contract verified on Etherscan");
    } catch (error) {
      console.log("⚠️  Verification failed (may already be verified)");
    }
  }
  
  console.log("\n═══════════════════════════════════════════");
  console.log("📜 This contract is now IMMUTABLE");
  console.log("🔒 No upgrades possible");
  console.log("⚖️  Law is code. Code is law.");
  console.log("═══════════════════════════════════════════");
  
  // Save deployment info
  console.log("\n💾 Save this deployment information:");
  console.log(`NEXT_PUBLIC_GOD_PROTOCOL_ADDRESS=${contractAddress}`);
  
  return contractAddress;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

