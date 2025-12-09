'use client';

import { useMemo, useState, useEffect } from 'react';
import { totem } from '@/lib/sync/p2p-sync';
import { totemBLE } from '@/lib/sync/totem-ble';
import { totemCoordinator } from '@/lib/sync/totem-coordinator';
import { parseQrPayload, generateQrPayload } from '@/lib/sync/qr-handshake';
import { ConnectionType } from '@/lib/sync/schema';
import QRCode from 'qrcode';

type Status =
  | 'idle'
  | 'unsupported'
  | 'scanning'
  | 'connecting'
  | 'validating'
  | 'handshaking'
  | 'connected'
  | 'error';

interface StatusMeta {
  label: string;
  accent: string;
}

const STATUS_META: Record<Status, StatusMeta> = {
  idle: { label: 'Ready to Sync', accent: 'text-gray-400' },
  unsupported: { label: 'Web Bluetooth unavailable', accent: 'text-red-400' },
  scanning: { label: 'Scanning for Totem…', accent: 'text-cyan-300' },
  connecting: { label: 'Connecting…', accent: 'text-cyan-300' },
  validating: { label: 'Validating proximity…', accent: 'text-yellow-300' },
  handshaking: { label: 'Fetching room secret…', accent: 'text-cyan-200' },
  connected: { label: 'Mesh linked', accent: 'text-green-400' },
  error: { label: 'Sync error', accent: 'text-red-400' },
};

export function TotemSyncButton() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<ConnectionType | null>(null);
  const [manualSecret, setManualSecret] = useState('');
  const [qrInput, setQrInput] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [qrSecret, setQrSecret] = useState('');
  const [qrPayload, setQrPayload] = useState('');

  const statusMeta = useMemo(() => STATUS_META[status], [status]);
  const qrPreview = useMemo(() => {
    try {
      if (manualSecret.trim().length === 32) {
        return JSON.stringify(generateQrPayload(manualSecret.trim()));
      }
      return '';
    } catch {
      return '';
    }
  }, [manualSecret]);

  const resetErrors = () => {
    setError(null);
  };

  const handleBLE = async () => {
    resetErrors();

    // BLE support check is inside the coordinator via adapter
    if (!totemBLE.isSupported()) {
      setStatus('unsupported');
      setError('Web Bluetooth not available in this browser.');
      return;
    }

    if (totem.connected) {
      setStatus('connected');
      return;
    }

    try {
      setMode('BLE');
      setStatus('scanning');
      await totemCoordinator.connect('BLE');
      setStatus('connected');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const handleQR = async () => {
    resetErrors();
    try {
      setMode('QR');
      setStatus('handshaking');
      const secret = parseQrPayload(qrInput.trim());
      await totemCoordinator.connect('QR', qrInput.trim());
      setStatus('connected');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Invalid or expired QR payload');
    }
  };

  const handleManual = async () => {
    resetErrors();
    try {
      setMode('MANUAL');
      setStatus('handshaking');
      await totemCoordinator.connect('MANUAL', manualSecret.trim());
      setStatus('connected');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Invalid secret');
    }
  };

  // Auto-generate a sharable QR when mode is set to QR (Tier 2 producer)
  useEffect(() => {
    const run = async () => {
      if (mode !== 'QR') return;
      try {
        const random = crypto.getRandomValues(new Uint8Array(16));
        const hex = Array.from(random).map((b) => b.toString(16).padStart(2, '0')).join('');
        const payload = generateQrPayload(hex);
        const json = JSON.stringify(payload);
        const url = await QRCode.toDataURL(json, {
          color: { dark: '#22d3ee', light: '#00000000' },
          width: 220,
        });
        setQrSecret(hex);
        setQrPayload(json);
        setQrUrl(url);
        // Auto-join this mesh locally using the generated secret
        await totem.joinMesh(hex);
      } catch (err) {
        console.error(err);
        setQrUrl('');
        setQrSecret('');
        setError('Failed to generate QR');
      }
    };
    void run();
  }, [mode]);

  return (
    <div className="p-4 bg-glass backdrop-blur-glass-xl border-2 border-cyan-500/50 rounded-lg space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-cyan-300 uppercase tracking-wide">Totem Sync</p>
          <p className={`text-[11px] font-mono ${statusMeta.accent}`}>{statusMeta.label}</p>
        </div>
        <div
          className={`w-3 h-3 rounded-full ${
            status === 'connected'
              ? 'bg-green-400 shadow-[0_0_12px_rgba(74,222,128,0.7)]'
              : status === 'error' || status === 'unsupported'
                ? 'bg-red-400 shadow-[0_0_12px_rgba(248,113,113,0.7)]'
                : 'bg-gray-500'
          }`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <button
          onClick={handleBLE}
          className="px-3 py-2 text-xs font-bold uppercase tracking-wide rounded border border-cyan-500/70 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
          disabled={status === 'scanning' || status === 'connecting' || status === 'handshaking' || status === 'validating'}
        >
          🛰️ BLE
        </button>
        <button
          onClick={handleQR}
          className="px-3 py-2 text-xs font-bold uppercase tracking-wide rounded border border-purple-500/70 bg-purple-600/20 hover:bg-purple-600/30 text-purple-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
          disabled={status === 'handshaking'}
        >
          📷 QR
        </button>
        <button
          onClick={handleManual}
          className="px-3 py-2 text-xs font-bold uppercase tracking-wide rounded border border-amber-500/70 bg-amber-600/20 hover:bg-amber-600/30 text-amber-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
          disabled={status === 'handshaking'}
        >
          ⌨️ Manual
        </button>
      </div>

      <div className="space-y-2">
        <label className="block text-[10px] text-gray-400 font-mono uppercase tracking-wide">QR Payload</label>
        <textarea
          value={qrInput}
          onChange={(e) => setQrInput(e.target.value)}
          className="w-full text-[11px] bg-gray-900 border border-gray-700 rounded p-2 text-gray-100 font-mono resize-y"
          rows={3}
          placeholder='{"protocol":"v1","secret":"<32hex>","timestamp":1700000000000}'
        />
        {mode === 'QR' && qrUrl ? (
          <div className="flex flex-col items-center gap-2">
            <img src={qrUrl} alt="Scan to Sync" className="border border-cyan-500/40 rounded-lg p-2 bg-black/60" />
            <p className="text-[10px] text-gray-400 text-center max-w-[240px]">
              Scan to join. Secret: {qrSecret.slice(0, 4)}…{qrSecret.slice(-4)}
            </p>
          </div>
        ) : null}
      </div>

      <div className="space-y-1">
        <label className="block text-[10px] text-gray-400 font-mono uppercase tracking-wide">Manual Secret</label>
        <input
          value={manualSecret}
          onChange={(e) => setManualSecret(e.target.value)}
          className="w-full text-[11px] bg-gray-900 border border-gray-700 rounded p-2 text-gray-100 font-mono"
          placeholder="Paste 32-character Secret"
          maxLength={32}
        />
      </div>

      {qrPreview ? (
        <div className="space-y-1">
          <label className="block text-[10px] text-gray-400 font-mono uppercase tracking-wide">Shareable QR Payload (from manual secret)</label>
          <pre className="w-full text-[11px] bg-gray-900 border border-gray-700 rounded p-2 text-gray-100 font-mono overflow-x-auto">
            {qrPreview}
          </pre>
        </div>
      ) : null}

      {/* Hidden test hook for extracting generated QR payload */}
      {qrPayload ? (
        <div data-testid="qr-payload" data-payload={qrPayload} className="hidden">
          {qrPayload}
        </div>
      ) : null}

      {error ? <p className="text-[10px] text-red-400 leading-tight">{error}</p> : null}
      <p className="text-[10px] text-gray-500 leading-tight">
        Multi-Tier Access: BLE (physics presence), QR (optical), Manual (fallback). No vendor lock-in.
      </p>
    </div>
  );
}

export default TotemSyncButton;


