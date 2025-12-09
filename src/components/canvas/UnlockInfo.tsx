'use client';

import { Html } from '@react-three/drei';

interface UnlockInfoProps {
  unlockCost: number;
  canAfford: boolean;
  availableHz: number;
}

/**
 * UNLOCK INFO - Transparent info card showing unlock requirement
 * 
 * Shows only when locked vertex is hovered.
 * Green if affordable, red if not.
 */
export function UnlockInfo({ unlockCost, canAfford, availableHz }: UnlockInfoProps) {
  return (
    <Html distanceFactor={8} position={[0, -0.5, 0]} center>
      <div className="bg-black/60 backdrop-blur-sm border border-cyan-500/50 rounded-lg px-3 py-2 pointer-events-none select-none">
        <div className="flex items-center gap-2">
          <span className="text-lg">🔒</span>
          <div>
            <p className="text-xs font-mono text-cyan-400">
              {unlockCost} Hz
            </p>
            <p className={`text-[10px] ${canAfford ? 'text-green-400' : 'text-red-400'}`}>
              {canAfford ? `You have ${availableHz} Hz` : `Need ${unlockCost - availableHz} more`}
            </p>
          </div>
        </div>
      </div>
    </Html>
  );
}




