'use client';

/**
 * IDENTITY MODULE - Cryptographic Node Identity
 * 
 * Generates ECDSA P-256 key pairs for node identification.
 * This is the cryptographic foundation of the G.O.D. Protocol.
 * 
 * Constitutional Compliance:
 * - Article IV (Encryption): All keys use ECDSA P-256
 * - Article I (Privacy): Private keys are never exposed
 */

export interface NodeIdentity {
  nodeId: string;       // Public identifier (SHA-256 hash of public key, first 16 chars)
  privateKey: string;   // Private key (base64 encoded, to be encrypted)
  publicKey: string;    // Public key (base64 encoded)
  timestamp: number;    // Genesis timestamp
}

/**
 * Generate a new cryptographic node identity
 * Uses Web Crypto API for secure key generation
 */
export async function generateNodeId(): Promise<NodeIdentity> {
  // Check if Web Crypto is available
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Web Crypto API not available');
  }

  try {
    // Generate ECDSA P-256 key pair
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      true, // extractable
      ['sign', 'verify']
    );

    // Export public key
    const publicKeyRaw = await window.crypto.subtle.exportKey(
      'raw',
      keyPair.publicKey
    );
    const publicKey = arrayBufferToBase64(publicKeyRaw);

    // Generate node ID (SHA-256 hash of public key)
    const hash = await window.crypto.subtle.digest('SHA-256', publicKeyRaw);
    const hashArray = new Uint8Array(hash);
    const nodeId = Array.from(hashArray)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
      .substring(0, 16);

    // Export private key
    const privateKeyRaw = await window.crypto.subtle.exportKey(
      'pkcs8',
      keyPair.privateKey
    );
    const privateKey = arrayBufferToBase64(privateKeyRaw);

    console.log('✅ Node identity generated:', nodeId);

    return {
      nodeId,
      privateKey,
      publicKey,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('❌ Failed to generate node identity:', error);
    throw error;
  }
}

/**
 * Encrypt a private key with a passphrase
 * Uses PBKDF2 for key derivation and AES-GCM for encryption
 */
export async function encryptPrivateKey(
  privateKey: string,
  passphrase: string
): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Web Crypto API not available');
  }

  const encoder = new TextEncoder();
  
  // Import passphrase as key material
  const passphraseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  // Generate random salt
  const salt = window.crypto.getRandomValues(new Uint8Array(16));

  // Derive encryption key using PBKDF2
  const encryptionKey = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    passphraseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  // Generate random IV
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  // Encrypt private key
  const encrypted = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    encryptionKey,
    encoder.encode(privateKey)
  );

  // Combine: salt (16) + iv (12) + ciphertext
  const combined = new Uint8Array(
    salt.length + iv.length + encrypted.byteLength
  );
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(encrypted), salt.length + iv.length);

  return arrayBufferToBase64(combined.buffer);
}

/**
 * Decrypt a private key with a passphrase
 */
export async function decryptPrivateKey(
  encryptedKey: string,
  passphrase: string
): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Web Crypto API not available');
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  
  // Decode combined data
  const combined = base64ToArrayBuffer(encryptedKey);
  const data = new Uint8Array(combined);
  
  // Extract components
  const salt = data.slice(0, 16);
  const iv = data.slice(16, 28);
  const ciphertext = data.slice(28);

  // Import passphrase as key material
  const passphraseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  // Derive decryption key
  const decryptionKey = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    passphraseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  // Decrypt
  const decrypted = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    decryptionKey,
    ciphertext
  );

  return decoder.decode(decrypted);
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




