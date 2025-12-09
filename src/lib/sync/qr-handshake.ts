import { SECRET_ROTATION_MS } from './totem-ble';

type QRPayload = {
  protocol: 'v1';
  secret: string;
  timestamp: number; // ms epoch
};

const isHex32 = (value: string) => /^[a-fA-F0-9]{32}$/.test(value);

/**
 * Generate a QR payload for optical handshake.
 */
export const generateQrPayload = (secret: string): QRPayload => {
  if (!isHex32(secret)) {
    throw new Error('Secret must be 32 hex characters.');
  }
  return {
    protocol: 'v1',
    secret,
    timestamp: Date.now(),
  };
};

/**
 * Validate and parse a scanned QR payload.
 * Enforces protocol version and freshness (< SECRET_ROTATION_MS).
 */
export const parseQrPayload = (raw: string): string => {
  let payload: QRPayload;
  try {
    payload = JSON.parse(raw);
  } catch {
    throw new Error('Invalid QR payload (not JSON).');
  }

  if (payload.protocol !== 'v1') {
    throw new Error('Unsupported QR protocol version.');
  }

  if (!isHex32(payload.secret)) {
    throw new Error('Invalid secret format.');
  }

  const age = Date.now() - Number(payload.timestamp);
  if (Number.isNaN(age) || age < 0 || age > SECRET_ROTATION_MS) {
    throw new Error('QR code expired.');
  }

  return payload.secret;
};

/**
 * Helper class wrapper.
 */
export class QRHandshake {
  generate(secret: string): string {
    return JSON.stringify(generateQrPayload(secret));
  }

  scanQR(raw: string): string {
    return parseQrPayload(raw);
  }
}


