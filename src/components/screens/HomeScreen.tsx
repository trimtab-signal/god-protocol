'use client';

/**
 * HOME SCREEN - The Void (Outside the Event Horizon)
 * 
 * The cosmic operating system entry point.
 * User is a traveler in the void. The Orb is the Seed.
 * No UI overlay - just stars and the Gateway Orb.
 * 
 * This is the "Outside" state before entering the mesh.
 */
export function HomeScreen() {
  return (
    <div className="h-full w-full relative pointer-events-none">
      {/* The stage belongs to the 3D Scene (MasterScene) */}
      {/* Minimal overlay - just version text */}
      <div className="absolute bottom-10 w-full text-center pointer-events-none">
        <p className="text-cyan-900/50 text-xs font-mono tracking-[0.5em] animate-pulse">
          G.O.D. PROTOCOL v2.0
        </p>
      </div>
    </div>
  );
}




