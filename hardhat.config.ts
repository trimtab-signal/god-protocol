import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

/**
 * G.O.D. PROTOCOL - HARDHAT CONFIGURATION
 * 
 * Layer 1: The Law (Immutable Contracts)
 * 
 * CONSTITUTIONAL MANDATE:
 * - No upgradable proxies
 * - No admin backdoors
 * - All contracts are immutable once deployed
 */

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      viaIR: true,
    },
  },
  
  networks: {
    // Local development network (Hardhat Network)
    hardhat: {
      chainId: 31337,
    },
    
    // Local node for testing
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
  },
  
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};

export default config;

