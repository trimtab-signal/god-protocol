import { totem } from './p2p-sync';
import { totemBLE } from './totem-ble';
import { QRHandshake } from './qr-handshake';
import { ConnectionType } from './schema';
import { useUserStore } from '../store/userStore';

const isHex32 = (value: string) => /^[a-fA-F0-9]{32}$/.test(value);

export class TotemCoordinator {
  private qr = new QRHandshake();

  /**
   * Unified connection entry point for poly-totem strategies.
   */
  async connect(strategy: ConnectionType, payload?: string): Promise<void> {
    let secret = '';
    let hardwareType = 'Browser';
    const { userName, userRole } = useUserStore.getState();

    switch (strategy) {
      case 'BLE':
        secret = await totemBLE.handshake();
        hardwareType = 'BLE Hardware';
        break;
      case 'QR':
        if (!payload) throw new Error('QR payload required');
        secret = this.qr.scanQR(payload);
        hardwareType = 'Optical/QR';
        break;
      case 'MANUAL':
        if (!payload) throw new Error('Secret required');
        secret = this.validateManual(payload);
        hardwareType = 'Manual Entry';
        break;
      default:
        throw new Error('Unsupported strategy');
    }

    // Join mesh with constitutional defaults (local-only signaling).
    await totem.joinMesh(secret, { signaling: undefined });

    // Announce self topology after join
    setTimeout(() => {
      const resolvedName = userName || `${userRole || 'Operator'}-${String(totem.doc.clientID).slice(-4)}`;
      totem.announceSelf(strategy, hardwareType);
      // Update name in topology map if provided
      const topology = totem.topology as any;
      const self = topology.get(String(totem.doc.clientID));
      if (self) {
        topology.set(String(totem.doc.clientID), { ...self, name: resolvedName });
      }
    }, 500);
  }

  /**
   * Connect via manual secret entry.
   */
  validateManual(secret: string): string {
    const clean = secret.trim();
    if (!isHex32(clean)) throw new Error('Secret must be 32 hex characters.');
    return clean;
  }
}

export const totemCoordinator = new TotemCoordinator();


