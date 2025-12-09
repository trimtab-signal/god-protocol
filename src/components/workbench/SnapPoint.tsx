'use client';

import { useEffect, useState } from 'react';
import { WORKBENCH_SNAP_POINTS } from '@/lib/math/constants';

interface SnapPointProps {
  point: typeof WORKBENCH_SNAP_POINTS[number];
  isNear: boolean;
  isOccupied: boolean;
}

export function SnapPoint({ point, isNear, isOccupied }: SnapPointProps) {
  const [showPulse, setShowPulse] = useState(false);
  
  // Show brief pulse when nearby
  useEffect(() => {
    if (isNear && !isOccupied) {
      setShowPulse(true);
      const timer = setTimeout(() => setShowPulse(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isNear, isOccupied]);
  
  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: `${point.x}%`,
        top: `${point.y}%`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* Base ring (always visible, subtle) */}
      <div className={`
        w-16 h-16
        rounded-full
        border-2
        transition-all duration-200
        ${isOccupied 
          ? 'border-gray-700 bg-gray-800/30' 
          : 'border-cyan-500/20 bg-cyan-500/5'
        }
        ${isNear && !isOccupied 
          ? 'border-cyan-400 bg-cyan-400/20 scale-110' 
          : ''
        }
      `} />
      
      {/* Pulse ring (when nearby) */}
      {showPulse && !isOccupied && (
        <div className="
          absolute inset-0
          rounded-full
          border-2 border-cyan-400
          animate-ping
          opacity-75
        " />
      )}
      
      {/* Magnet icon (when nearby) */}
      {isNear && !isOccupied && (
        <div className="
          absolute inset-0
          flex items-center justify-center
          text-2xl
          animate-bounce
        ">
          🧲
        </div>
      )}
      
      {/* Occupied marker */}
      {isOccupied && (
        <div className="
          absolute inset-0
          flex items-center justify-center
          text-gray-600
        ">
          ✓
        </div>
      )}
      
      {/* Label (dev mode) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="
          absolute -bottom-6
          left-1/2 -translate-x-1/2
          text-xs text-gray-600
          whitespace-nowrap
        ">
          {point.label}
        </div>
      )}
    </div>
  );
}

