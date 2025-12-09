import { test, expect } from '@playwright/test';
import { generateQrPayload, parseQrPayload } from '@/lib/sync/qr-handshake';
import { TotemCoordinator } from '@/lib/sync/totem-coordinator';

test.describe('Constitutional QR & Manual secrets', () => {
  test('QR payload encodes and parses within freshness window', () => {
    const secret = 'a'.repeat(32);
    const payload = generateQrPayload(secret);
    const parsed = parseQrPayload(JSON.stringify(payload));
    expect(parsed).toBe(secret);
  });

  test('QR payload rejects stale timestamp', () => {
    const payload = {
      protocol: 'v1',
      secret: 'b'.repeat(32),
      timestamp: Date.now() - 400_000, // > 5 minutes
    };
    expect(() => parseQrPayload(JSON.stringify(payload))).toThrow();
  });

  test('Manual secret validation enforces 32-hex', () => {
    const coordinator = new TotemCoordinator();
    expect(() => coordinator.validateManual('deadbeef'.repeat(4))).not.toThrow();
    expect(() => coordinator.validateManual('short')).toThrow();
    expect(() => coordinator.validateManual('z'.repeat(32))).toThrow();
  });
});


