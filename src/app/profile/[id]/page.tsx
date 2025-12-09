'use client';

import { useMemo, useState, useCallback, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Icosahedron } from '@react-three/drei';
import { motion } from 'framer-motion';
import { useUserStore, UserClass } from '@/lib/store/userStore';
import { totem } from '@/lib/sync/p2p-sync';
import { useTotemStats } from '@/lib/sync/useTotemStats';
import { usePeerStore } from '@/lib/store/peerStore';

type PeerMeta = {
  id: string;
  name: string;
  class: UserClass | 'SPECTATOR' | null;
  hardware?: string;
  connectionType?: string;
  lastSeen?: number;
};

const CLASS_COLORS: Record<UserClass | 'SPECTATOR' | 'UNKNOWN', string> = {
  OPERATOR: '#06b6d4',
  ARCHITECT: '#a855f7',
  ARTIFICER: '#f97316',
  SPECTATOR: '#94a3b8',
  UNKNOWN: '#06b6d4',
};

export default function ProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { userId, userName, userClass, nodeId, publicKey } = useUserStore();
  const { peers } = usePeerStore();
  const totemStats = useTotemStats();
  const [copied, setCopied] = useState(false);
  const [peer, setPeer] = useState<PeerMeta | null>(null);

  const isSelf = useMemo(() => {
    const target = Array.isArray(id) ? id[0] : id?.toString();
    return !target || target === 'me' || target === userId || target === nodeId;
  }, [id, userId, nodeId]);

  const profileId = useMemo(() => {
    const target = Array.isArray(id) ? id[0] : id?.toString() || userId || nodeId || 'unknown';
    return target;
  }, [id, userId, nodeId]);

  useEffect(() => {
    if (isSelf) return;
    const topology = totem.topology;
    const presence = totem.presence;
    const match = () => {
      const entry = topology.get(profileId);
      if (entry) {
        setPeer({
          id: profileId,
          name: entry.name || 'Unknown Signal',
          class: (entry as any).class || 'SPECTATOR',
          hardware: entry.hardware,
          connectionType: entry.connectionType,
          lastSeen: entry.lastSeen,
        });
        return;
      }
      // fallback try presence by key
      const presenceEntry = presence.get(profileId);
      if (presenceEntry) {
        setPeer({
          id: profileId,
          name: presenceEntry,
          class: 'SPECTATOR',
        });
      } else {
        setPeer({
          id: profileId,
          name: 'Unknown Signal',
          class: 'SPECTATOR',
        });
      }
    };
    match();
    const handler = () => match();
    topology.observe(handler);
    presence.observe(handler);
    return () => {
      topology.unobserve(handler);
      presence.unobserve(handler);
    };
  }, [isSelf, profileId]);

  const displayName = isSelf ? userName || 'Operator' : peer?.name || 'Unknown Signal';
  const displayClass = (isSelf ? userClass : peer?.class) || 'UNKNOWN';
  const classColor = CLASS_COLORS[displayClass];

  const truncatedId = useMemo(() => {
    const val = profileId || '';
    return val.length > 10 ? `${val.slice(0, 6)}...${val.slice(-4)}` : val;
  }, [profileId]);

  const handleCopy = useCallback(() => {
    navigator.clipboard?.writeText(profileId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }, [profileId]);

  const livePeer = !isSelf ? peers[profileId] : undefined;
  const signalLabel = isSelf
    ? 'LOCAL'
    : livePeer?.rssi !== null && livePeer?.rssi !== undefined
      ? `${livePeer.rssi} dBm`
      : 'NET';
  const signalStatus =
    isSelf || (livePeer && livePeer.status === 'ONLINE') || peer?.connectionType
      ? 'text-green-400'
      : 'text-red-400';
  const latencyLabel = isSelf ? '0ms' : livePeer?.latency !== null && livePeer?.latency !== undefined ? `${livePeer.latency}ms` : '--';

  const handleEdit = () => router.push('/settings');
  const handleExport = () => alert('Export keys not implemented yet.');
  const handleWipe = () => {
    if (confirm('Emergency reset? This clears local identity.')) {
      // Not implementing reset here to avoid accidental destructive action.
      alert('Reset not implemented in this build.');
    }
  };
  const handlePing = () => alert('Ping sent (placeholder)');
  const handleHandshake = () => alert('Handshake retriggered (placeholder)');
  const handleDisconnect = () => alert('Disconnect (placeholder)');

  return (
    <div className="min-h-screen w-full bg-transparent text-text-main flex items-center justify-center p-6">
      <div className="relative w-full max-w-4xl bg-surface/40 backdrop-blur-2xl border border-border-base/60 rounded-2xl p-6 shadow-2xl overflow-hidden">
        <button
          onClick={() => router.back()}
          className="absolute top-4 right-4 text-text-muted hover:text-primary font-mono text-xl"
        >
          [X]
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row gap-8 items-center border-b border-border-base/60 pb-8 mb-8">
          <div className="w-32 h-32 relative">
            <div className="absolute inset-0" style={{ backgroundColor: classColor + '33', filter: 'blur(20px)' }} />
            <Canvas>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} />
              <Icosahedron args={[1, 0]}>
                <meshStandardMaterial color={classColor} wireframe />
              </Icosahedron>
              <OrbitControls enableZoom={false} autoRotate />
            </Canvas>
          </div>

          <div className="text-center md:text-left space-y-2">
            <h1 className="text-3xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-text-main to-primary">
              {displayName || 'UNIDENTIFIED'}
            </h1>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              <span className="px-2 py-1 bg-surface/80 border border-border-base rounded text-[10px] font-mono" style={{ color: classColor }}>
                {displayClass}
              </span>
              <button
                onClick={handleCopy}
                className="px-2 py-1 bg-surface/80 border border-border-base rounded text-[10px] font-mono text-text-muted hover:text-text-main"
              >
                ID: {truncatedId} {copied ? '✓' : ''}
              </button>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatBox label="STATUS" value={isSelf ? 'HOST' : livePeer?.status || 'OFFLINE'} tone={signalStatus} />
          <StatBox label="SIGNAL" value={signalLabel} />
          <StatBox label="LATENCY" value={latencyLabel} />
        </div>

        {/* Neural link */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-[0.2em] text-text-dim">Neural Link</span>
            <span className="text-xs text-text-muted">Sync Quality</span>
          </div>
          <div className="relative h-16 rounded-lg overflow-hidden bg-surface/60 border border-border-base">
            <div className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(circle at 20% 50%, ${classColor}55, transparent 40%), radial-gradient(circle at 80% 50%, ${classColor}33, transparent 40%)` }} />
            <div className="absolute inset-0 animate-[pulse_2s_ease-in-out_infinite]" style={{ background: `linear-gradient(90deg, transparent, ${classColor}66, transparent)` }} />
            <div className="absolute inset-0 animate-[wave_1.8s_linear_infinite]" style={{ background: `repeating-linear-gradient(90deg, transparent 0, transparent 20px, ${classColor}22 20px, ${classColor}22 40px)` }} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          {isSelf ? (
            <>
              <ActionButton label="EDIT IDENTITY" onClick={handleEdit} primary />
              <ActionButton label="EXPORT KEYS" onClick={handleExport} />
              <ActionButton label="WIPE (LOCAL)" onClick={handleWipe} danger />
            </>
          ) : (
            <>
              <ActionButton label="PING" onClick={handlePing} primary />
              <ActionButton label="HANDSHAKE" onClick={handleHandshake} />
              <ActionButton label="DISCONNECT" onClick={handleDisconnect} danger />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="bg-surface/70 border border-border-base rounded-lg p-4 text-center">
      <div className="text-[10px] text-text-dim tracking-widest mb-1">{label}</div>
      <div className={`text-xl font-mono ${tone || 'text-text-main'}`}>{value}</div>
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  primary,
  danger,
}: {
  label: string;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-3 rounded text-xs font-bold tracking-widest transition-all
        ${primary
          ? 'bg-primary/80 text-black hover:bg-primary'
          : danger
            ? 'bg-alert/20 text-alert border border-alert/40 hover:bg-alert/30'
            : 'bg-transparent text-text-main border border-border-base hover:bg-surface-dim'}
      `}
    >
      {label}
    </button>
  );
}

/* Animations */
/* Tailwind won't see these keyframes, define inline */
const style = document?.createElement?.('style');
if (style) {
  style.innerHTML = `
  @keyframes wave { from { transform: translateX(0); } to { transform: translateX(-40px); } }
  @keyframes pulse { 0%,100% { opacity: 0.3; } 50% { opacity: 0.8; } }
  `;
  if (!document.head.querySelector('#profile-anim')) {
    style.id = 'profile-anim';
    document.head.appendChild(style);
  }
}


