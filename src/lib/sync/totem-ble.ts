// Web Bluetooth interface for Totem Sync (Phenix Navigator handshake)
// Article I: privacy via local BLE, Article III: presence via range limit.

const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const CHAR_PC_IP = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';
const CHAR_PH_IP = 'beb5483e-36e1-4688-b7f5-ea07361b26a9';
const CHAR_SECRET = 'beb5483e-36e1-4688-b7f5-ea07361b26aa';

// Constitutional parameters
export const BLE_RANGE_LIMIT_RSSI = -80; // ~10m
export const SECRET_ROTATION_MS = 300_000; // 5 minutes

export interface TotemDevice {
  id: string;
  name: string;
  rssi?: number;
}

const hasWebBluetooth = (): boolean => typeof navigator !== 'undefined' && !!navigator.bluetooth;

const textDecoder = new TextDecoder();
const textEncoder = new TextEncoder();

export class TotemBLE {
  private device?: BluetoothDevice;
  private server?: BluetoothRemoteGATTServer;
  private service?: BluetoothRemoteGATTService;
  private cachedSecret: { value: string; ts: number } | null = null;

  isSupported() {
    return hasWebBluetooth();
  }

  /**
   * Full handshake: request -> connect -> proximity -> read secret.
   */
  async handshake(): Promise<string> {
    const device = await this.requestDevice();
    if (!device) throw new Error('No device selected.');
    await this.connect();

    const inRange = await this.validateProximity(device.rssi);
    if (!inRange) {
      throw new Error('Out of range (>10m). Move closer and retry.');
    }

    const secret = await this.getRoomSecret();
    // Best-effort publish local host (non-fatal if it fails)
    try {
      const host = typeof window !== 'undefined' ? window.location.hostname : null;
      if (host) await this.publishLocalIP(host);
    } catch {
      /* ignore */
    }
    return secret;
  }

  /**
   * Request a Totem device via Web Bluetooth scan.
   * Uses service UUID filter to avoid broad discovery.
   */
  async requestDevice(): Promise<TotemDevice | null> {
    if (!hasWebBluetooth()) return null;

    // Universal filter: any device advertising the Totem service UUID.
    this.device = await navigator.bluetooth.requestDevice({
      filters: [{ services: [SERVICE_UUID] }],
      optionalServices: [SERVICE_UUID],
    });

    return {
      id: this.device.id ?? 'unknown',
      name: this.device.name ?? 'Totem',
      rssi: this.extractRssi(this.device),
    };
  }

  /**
   * Connect to the GATT server and prime the service handle.
   */
  async connect(): Promise<void> {
    if (!this.device) {
      throw new Error('No device selected. Call requestDevice() first.');
    }
    this.server = await this.device.gatt?.connect();
    if (!this.server) throw new Error('Failed to connect to GATT server.');
    this.service = await this.server.getPrimaryService(SERVICE_UUID);
  }

  /**
   * Read the rotating room secret from the device.
   * Cached for SECRET_ROTATION_MS to avoid stale use.
   */
  async getRoomSecret(): Promise<string> {
    if (this.cachedSecret && Date.now() - this.cachedSecret.ts < SECRET_ROTATION_MS) {
      return this.cachedSecret.value;
    }

    const value = await this.readCharacteristicAsString(CHAR_SECRET);
    this.cachedSecret = { value, ts: Date.now() };
    return value;
  }

  /**
   * Read the Phenix-advertised IP address (if provided).
   */
  async getPhenixIP(): Promise<string> {
    return this.readCharacteristicAsString(CHAR_PH_IP);
  }

  /**
   * Write the local IP to the device so peers can dial directly.
   */
  async publishLocalIP(ip: string): Promise<void> {
    await this.writeCharacteristicFromString(CHAR_PC_IP, ip);
  }

  /**
   * Enforce physical proximity. Returns true when within range.
   * Falls back to allow if RSSI is unavailable (browser limitation).
   */
  async validateProximity(rssiOverride?: number): Promise<boolean> {
    const rssi = typeof rssiOverride === 'number' ? rssiOverride : this.extractRssi(this.device);
    if (rssi == null) return true; // Cannot measure; assume UI gate handles
    return rssi >= BLE_RANGE_LIMIT_RSSI;
  }

  /**
   * Disconnect from the device.
   */
  disconnect() {
    if (this.server?.connected) {
      this.server.disconnect();
    }
    this.cachedSecret = null;
  }

  // --- Internal helpers ---

  private async readCharacteristicAsString(uuid: string): Promise<string> {
    if (!this.service) {
      throw new Error('Service not initialized. Call connect() first.');
    }
    const char = await this.service.getCharacteristic(uuid);
    const value = await char.readValue();
    return textDecoder.decode(value.buffer).trim();
  }

  private async writeCharacteristicFromString(uuid: string, payload: string): Promise<void> {
    if (!this.service) {
      throw new Error('Service not initialized. Call connect() first.');
    }
    const char = await this.service.getCharacteristic(uuid);
    await char.writeValue(textEncoder.encode(payload));
  }

  /**
   * Attempt to extract RSSI from the device (non-standard; browser-dependent).
   */
  private extractRssi(device?: BluetoothDevice | null): number | null {
    if (!device) return null;
    const anyDevice = device as unknown as { adData?: { rssi?: number }; rssi?: number };
    if (typeof anyDevice?.adData?.rssi === 'number') return anyDevice.adData.rssi;
    if (typeof anyDevice?.rssi === 'number') return anyDevice.rssi;
    return null;
  }
}

// Singleton instance for application use.
export const totemBLE = new TotemBLE();


