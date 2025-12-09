/**
 * WEB3 CONTRACT INTEGRATION (Ethers v6)
 * 
 * Connects frontend to Layer 1 (Smart Contract).
 * Provides functions to interact with GodProtocol.sol
 * 
 * V6 SYNTAX: Uses BrowserProvider (not providers.Web3Provider)
 */

import { BrowserProvider, Contract } from 'ethers';

// Minimal ABI for required functions
// Full ABI will be generated after contract compilation
const MINIMAL_ABI = [
  'function formTetrahedron(address[4] memory _vertices) public returns (bytes32)',
  'function recordPhysicalMeeting(bytes32 _tetrahedronId, address[3] memory _signers) public',
  'function getTetrahedron(bytes32 _tetrahedronId) public view returns (address[4] memory, uint256, uint256, bool)',
  'function checkTetrahedronHealth(bytes32 _tetrahedronId) public view returns (bool)',
  'function abdicatePower() public',
  'function TETRAHEDRON_SIZE() public view returns (uint8)',
  'function QUORUM_THRESHOLD() public view returns (uint8)',
  'function isAbdicated() public view returns (bool)',
  'event TetrahedronFormed(bytes32 indexed tetrahedronId, address[4] vertices, uint256 timestamp)',
  'event PhysicalMeetingRecorded(bytes32 indexed tetrahedronId, uint256 timestamp)',
  'event PowerAbdicated(address indexed formerOperator, uint256 timestamp)',
] as const;

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_GOD_PROTOCOL_ADDRESS || '0x0000000000000000000000000000000000000000';

/**
 * Get contract instance (V6 Syntax)
 */
async function getContract(): Promise<Contract> {
  if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
    throw new Error('NEXT_PUBLIC_GOD_PROTOCOL_ADDRESS not set');
  }
  
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask not installed');
  }
  
  // V6 SYNTAX: use BrowserProvider directly
  const provider = new BrowserProvider(window.ethereum as any);
  const signer = await provider.getSigner();
  
  return new Contract(CONTRACT_ADDRESS, MINIMAL_ABI, signer);
}

/**
 * Form a new tetrahedron (K₄ complete graph)
 * Called during Genesis when 4 vertices are connected
 */
export async function formTetrahedron(
  vertices: [string, string, string, string]
): Promise<string> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('No Wallet Found');
  }
  
  // Validate exactly 4 vertices
  if (vertices.length !== 4) {
    throw new Error('CONSTITUTIONAL VIOLATION: Must have exactly 4 vertices');
  }
  
  // Validate all addresses are unique
  const unique = new Set(vertices);
  if (unique.size !== 4) {
    throw new Error('CONSTITUTIONAL VIOLATION: All vertices must be unique');
  }
  
  // V6 SYNTAX: use BrowserProvider
  const provider = new BrowserProvider(window.ethereum as any);
  const signer = await provider.getSigner();
  const contract = new Contract(CONTRACT_ADDRESS, MINIMAL_ABI, signer);
  
  const tx = await contract.formTetrahedron(vertices);
  await tx.wait();
  
  // Get tetrahedron ID from event
  const receipt = await tx.wait();
  const event = receipt.logs.find((log: any) => {
    try {
      const parsed = contract.interface.parseLog(log);
      return parsed?.name === 'TetrahedronFormed';
    } catch {
      return false;
    }
  });
  
  if (event) {
    const parsed = contract.interface.parseLog(event);
    return parsed?.args[0]; // tetrahedronId
  }
  
  // Fallback: generate ID from transaction
  return tx.hash;
}

/**
 * Record a physical meeting
 * Called when Jitterbug mission completes
 */
export async function recordPhysicalMeeting(
  tetrahedronId: string,
  signers: [string, string, string]
): Promise<void> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('No Wallet Found');
  }
  
  // Validate exactly 3 signers (quorum)
  if (signers.length !== 3) {
    throw new Error('CONSTITUTIONAL VIOLATION: Must have exactly 3 signers for quorum');
  }
  
  // V6 SYNTAX: use BrowserProvider
  const provider = new BrowserProvider(window.ethereum as any);
  const signer = await provider.getSigner();
  const contract = new Contract(CONTRACT_ADDRESS, MINIMAL_ABI, signer);
  
  const tx = await contract.recordPhysicalMeeting(tetrahedronId, signers);
  await tx.wait();
}

/**
 * Get tetrahedron data from blockchain
 */
export async function getTetrahedron(tetrahedronId: string): Promise<{
  vertices: [string, string, string, string];
  formationTimestamp: bigint;
  lastPhysicalMeeting: bigint;
  isActive: boolean;
}> {
  const contract = await getContract();
  const result = await contract.getTetrahedron(tetrahedronId);
  
  return {
    vertices: result[0],
    formationTimestamp: result[1],
    lastPhysicalMeeting: result[2],
    isActive: result[3],
  };
}

/**
 * Check tetrahedron health
 */
export async function checkTetrahedronHealth(tetrahedronId: string): Promise<boolean> {
  const contract = await getContract();
  return await contract.checkTetrahedronHealth(tetrahedronId);
}

/**
 * Abdicate power (The George Washington Moment)
 */
export async function abdicatePower(): Promise<void> {
  const contract = await getContract();
  const tx = await contract.abdicatePower();
  await tx.wait();
}

/**
 * Get contract constants
 */
export async function getContractConstants(): Promise<{
  tetrahedronSize: number;
  quorumThreshold: number;
  isAbdicated: boolean;
}> {
  const contract = await getContract();
  
  const [tetrahedronSize, quorumThreshold, isAbdicated] = await Promise.all([
    contract.TETRAHEDRON_SIZE(),
    contract.QUORUM_THRESHOLD(),
    contract.isAbdicated(),
  ]);
  
  return {
    tetrahedronSize: Number(tetrahedronSize),
    quorumThreshold: Number(quorumThreshold),
    isAbdicated,
  };
}

/**
 * Check if wallet is connected (V6 Syntax)
 */
export async function isWalletConnected(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.ethereum) {
    return false;
  }
  
  try {
    const provider = new BrowserProvider(window.ethereum as any);
    const accounts = await provider.listAccounts();
    return accounts.length > 0;
  } catch {
    return false;
  }
}

/**
 * Connect wallet (V6 Syntax)
 */
export async function connectWallet(): Promise<string> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask not installed');
  }
  
  // V6: Request accounts directly from window.ethereum
  const accounts = await (window.ethereum as any).request({ 
    method: 'eth_requestAccounts' 
  });
  
  if (accounts.length === 0) {
    throw new Error('No accounts found');
  }
  
  return accounts[0];
}

/**
 * Get current wallet address (V6 Syntax)
 */
export async function getWalletAddress(): Promise<string | null> {
  if (typeof window === 'undefined' || !window.ethereum) {
    return null;
  }
  
  try {
    const provider = new BrowserProvider(window.ethereum as any);
    const signer = await provider.getSigner();
    return await signer.getAddress();
  } catch {
    return null;
  }
}
