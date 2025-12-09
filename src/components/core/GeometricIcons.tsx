import React from 'react';

/**
 * G.O.D. GEOMETRIC ICON SET
 * 
 * Pure geometry derived from K₄ tetrahedron structure.
 * No complex illustrations - only mathematical forms.
 * 
 * The visual language of Geometric Operations Decentralized.
 */

// ==============================================
// 1. THE MESH ICON (Tetrahedron / Pod / Home)
// ==============================================
export const MeshIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    {/* 4 Vertices (Nodes) */}
    <circle cx="50" cy="15" r="6" fill="currentColor" />
    <circle cx="20" cy="85" r="6" fill="currentColor" />
    <circle cx="80" cy="85" r="6" fill="currentColor" />
    <circle cx="50" cy="60" r="6" fill="currentColor" />
    
    {/* 6 Edges (K₄ Complete Graph) */}
    <line x1="50" y1="15" x2="20" y2="85" />
    <line x1="50" y1="15" x2="80" y2="85" />
    <line x1="50" y1="15" x2="50" y2="60" />
    <line x1="20" y1="85" x2="80" y2="85" />
    <line x1="20" y1="85" x2="50" y2="60" />
    <line x1="80" y1="85" x2="50" y2="60" />
  </svg>
);

// ==============================================
// 2. THE QUORUM ICON (Governance / 3/4 Consensus)
// ==============================================
export const QuorumIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    {/* 4 elements representing the vote - 3 filled (consensus), 1 empty (dissent allowed) */}
    <circle cx="30" cy="30" r="12" fill="currentColor" />
    <circle cx="70" cy="30" r="12" fill="currentColor" />
    <circle cx="30" cy="70" r="12" fill="currentColor" />
    <circle cx="70" cy="70" r="12" fill="none" strokeDasharray="4 2" />
  </svg>
);

// ==============================================
// 3. THE PULSE ICON (Heartbeat / Resonance)
// ==============================================
export const PulseIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M5 50 L20 50 L30 25 L40 75 L50 25 L60 75 L70 50 L85 50 L95 50" />
  </svg>
);

// ==============================================
// 4. THE DELTA ICON (Change / Transformation)
// ==============================================
export const DeltaIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    <path d="M50 10 L90 90 L10 90 Z" fill="none" />
    {/* Inner triangle (resonance) */}
    <path d="M50 35 L70 75 L30 75 Z" fill="currentColor" opacity="0.3" />
  </svg>
);

// ==============================================
// 5. THE MONOLITH ICON (Decision Engine)
// ==============================================
export const MonolithIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    {/* Hexagonal shape (purity, structure) */}
    <path d="M50 5 L85 27.5 L85 72.5 L50 95 L15 72.5 L15 27.5 Z" />
    {/* Inner core */}
    <circle cx="50" cy="50" r="8" fill="currentColor" />
  </svg>
);

// ==============================================
// 6. THE FORGE ICON (Creation / Building)
// ==============================================
export const ForgeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    {/* Anvil shape */}
    <rect x="25" y="60" width="50" height="15" rx="2" fill="currentColor" opacity="0.5" />
    <rect x="35" y="75" width="30" height="15" rx="1" />
    {/* Hammer */}
    <rect x="45" y="20" width="10" height="35" rx="2" fill="currentColor" />
    <rect x="35" y="15" width="30" height="12" rx="3" fill="currentColor" />
  </svg>
);

// ==============================================
// 7. THE VERTEX ICON (Single Node / Identity)
// ==============================================
export const VertexIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    {/* Central node with emanating connections */}
    <circle cx="50" cy="50" r="12" fill="currentColor" />
    <line x1="50" y1="38" x2="50" y2="10" />
    <line x1="62" y1="56" x2="85" y2="75" />
    <line x1="38" y1="56" x2="15" y2="75" />
  </svg>
);

// ==============================================
// 8. THE EDGE ICON (Connection / Bond)
// ==============================================
export const EdgeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    {/* Two nodes connected */}
    <circle cx="20" cy="50" r="10" fill="currentColor" />
    <circle cx="80" cy="50" r="10" fill="currentColor" />
    <line x1="30" y1="50" x2="70" y2="50" />
    {/* Energy flow indicator */}
    <circle cx="50" cy="50" r="4" fill="currentColor" opacity="0.5" />
  </svg>
);

// ==============================================
// 9. THE BROADCAST ICON (Signal / Communication)
// ==============================================
export const BroadcastIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    {/* Central transmitter */}
    <circle cx="50" cy="50" r="8" fill="currentColor" />
    {/* Broadcast waves */}
    <path d="M30 30 Q50 45 70 30" fill="none" />
    <path d="M20 20 Q50 40 80 20" fill="none" />
    <path d="M30 70 Q50 55 70 70" fill="none" />
    <path d="M20 80 Q50 60 80 80" fill="none" />
  </svg>
);

// ==============================================
// 10. THE SHIELD ICON (Security / Protection)
// ==============================================
export const ShieldIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" {...props}>
    <path d="M50 10 L85 25 L85 55 Q85 80 50 95 Q15 80 15 55 L15 25 Z" />
    {/* Inner checkmark */}
    <path d="M35 50 L45 60 L65 40" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ==============================================
// ICON MAP (For dynamic rendering)
// ==============================================
export const GEOMETRIC_ICONS = {
  mesh: MeshIcon,
  quorum: QuorumIcon,
  pulse: PulseIcon,
  delta: DeltaIcon,
  monolith: MonolithIcon,
  forge: ForgeIcon,
  vertex: VertexIcon,
  edge: EdgeIcon,
  broadcast: BroadcastIcon,
  shield: ShieldIcon,
} as const;

export type GeometricIconName = keyof typeof GEOMETRIC_ICONS;

interface GeometricIconProps extends React.SVGProps<SVGSVGElement> {
  name: GeometricIconName;
}

export function GeometricIcon({ name, ...props }: GeometricIconProps) {
  const IconComponent = GEOMETRIC_ICONS[name];
  return <IconComponent {...props} />;
}





