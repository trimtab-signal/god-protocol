import { test, expect } from '@playwright/test';
import { BLE_RANGE_LIMIT_RSSI, SECRET_ROTATION_MS, totemBLE } from '@/lib/sync/totem-ble';
import { LOCAL_SIGNALING } from '@/lib/sync/p2p-sync';

test.describe('Constitutional Presence & Privacy', () => {
  test('BLE RSSI distance filter rejects out-of-range devices', async () => {
    const farDeviceRssi = BLE_RANGE_LIMIT_RSSI - 10;
    const nearDeviceRssi = BLE_RANGE_LIMIT_RSSI + 20;

    await expect(totemBLE.validateProximity(farDeviceRssi)).resolves.toBe(false);
    await expect(totemBLE.validateProximity(nearDeviceRssi)).resolves.toBe(true);
  });

  test('Secret rotation window is 5 minutes', () => {
    expect(SECRET_ROTATION_MS).toBe(300_000);
  });

  test('Default signaling is local-only', () => {
    expect(LOCAL_SIGNALING.every((url) => url.startsWith('ws://localhost'))).toBe(true);
  });
});


