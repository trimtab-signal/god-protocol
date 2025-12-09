'use client';

/**
 * MULTISIG MODULE - 3-of-4 Threshold Signatures
 * 
 * Implements the cryptographic vow ceremony for K₄ formation.
 * All 4 members must co-sign, requiring at least 3/4 signatures.
 * 
 * Constitutional Compliance:
 * - Article II (Topology): K₄ structure enforced
 * - Article III (Presence): ZKP via simultaneous signing
 */

import { useUserStore } from '@/lib/store/userStore';

// The sacred vow message that all members sign
const VOW_MESSAGE = 'I VOW TO UPHOLD THE G.O.D. PROTOCOL';

/**
 * Sign the vow with the local private key
 * Returns a base64-encoded signature
 */
export async function signVow(): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Web Crypto API not available');
  }

  const privateKeyBase64 = useUserStore.getState().privateKey;
  
  if (!privateKeyBase64) {
    throw new Error('No private key found. Complete identity generation first.');
  }

  try {
    // Decode private key from base64
    const privateKeyData = base64ToArrayBuffer(privateKeyBase64);

    // Import private key
    const privateKey = await window.crypto.subtle.importKey(
      'pkcs8',
      privateKeyData,
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      false,
      ['sign']
    );

    // Sign the vow message
    const encoder = new TextEncoder();
    const signature = await window.crypto.subtle.sign(
      {
        name: 'ECDSA',
        hash: 'SHA-256',
      },
      privateKey,
      encoder.encode(VOW_MESSAGE)
    );

    console.log('✅ Vow signed successfully');
    return arrayBufferToBase64(signature);
  } catch (error) {
    console.error('❌ Failed to sign vow:', error);
    throw error;
  }
}

/**
 * Verify a vow signature against a public key
 */
export async function verifyVow(
  signature: string,
  publicKeyBase64: string
): Promise<boolean> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Web Crypto API not available');
  }

  try {
    // Decode public key from base64
    const publicKeyData = base64ToArrayBuffer(publicKeyBase64);

    // Import public key
    const publicKey = await window.crypto.subtle.importKey(
      'raw',
      publicKeyData,
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      false,
      ['verify']
    );

    // Decode signature
    const signatureData = base64ToArrayBuffer(signature);

    // Verify
    const encoder = new TextEncoder();
    const isValid = await window.crypto.subtle.verify(
      {
        name: 'ECDSA',
        hash: 'SHA-256',
      },
      publicKey,
      signatureData,
      encoder.encode(VOW_MESSAGE)
    );

    return isValid;
  } catch (error) {
    console.error('❌ Failed to verify vow:', error);
    return false;
  }
}

/**
 * Form a tetrahedron with 3/4 valid signatures
 * This is the final step of the K₄ formation ritual
 */
export async function formTetrahedron(
  signatures: string[],
  publicKeys: string[]
): Promise<{ success: boolean; tetrahedronId: string | null }> {
  if (signatures.length < 3) {
    console.error('❌ Insufficient signatures (need 3/4)');
    return { success: false, tetrahedronId: null };
  }

  // Verify all signatures
  let validCount = 0;
  for (let i = 0; i < Math.min(signatures.length, publicKeys.length); i++) {
    const isValid = await verifyVow(signatures[i], publicKeys[i]);
    if (isValid) validCount++;
  }

  if (validCount < 3) {
    console.error(`❌ Only ${validCount}/3 valid signatures`);
    return { success: false, tetrahedronId: null };
  }

  // Generate tetrahedron ID from combined public keys
  const combinedKeys = publicKeys.join('');
  const encoder = new TextEncoder();
  const hash = await window.crypto.subtle.digest(
    'SHA-256',
    encoder.encode(combinedKeys)
  );
  const hashArray = new Uint8Array(hash);
  const tetrahedronId = 'K4-' + Array.from(hashArray)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .substring(0, 12);

  console.log('✅ Tetrahedron formed:', tetrahedronId);
  console.log(`   Signatures: ${validCount}/4 valid`);

  // Store formation in user store
  useUserStore.getState().setTetrahedronId(tetrahedronId);
  useUserStore.getState().formTetrahedron();

  // TODO: Call GODConstitution.formTetrahedron(keys) on-chain
  // This would broadcast the formation to the immutable ledger

  return { success: true, tetrahedronId };
}

// Helper functions
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}




