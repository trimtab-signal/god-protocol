'use client';

import { useEffect, useState } from 'react';
import { Radio, MapPin, AlertTriangle } from 'lucide-react';
import { useBeaconStore } from '@/lib/store/beaconStore';
import { BeaconDetection } from '@/lib/beacon/beaconMode';

/**
 * BEACON MODE VIEW
 * 
 * Displays beacon mode status and detected signals from offline nodes.
 */
export function BeaconModeView() {
  const { localBeaconMode, detectedBeacons, checkBeaconMode } = useBeaconStore();
  const [detections, setDetections] = useState<BeaconDetection[]>([]);

  useEffect(() => {
    // Check beacon mode status periodically
    checkBeaconMode();
    const interval = setInterval(checkBeaconMode, 60000); // Every minute
    return () => clearInterval(interval);
  }, [checkBeaconMode]);

  useEffect(() => {
    // Update detections list
    setDetections(Array.from(detectedBeacons.values()));
  }, [detectedBeacons]);

  const formatTimeAgo = (timestamp: number) => {
    const hours = Math.floor((Date.now() - timestamp) / (1000 * 60 * 60));
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="p-6 bg-black border border-yellow-500/30 rounded-lg">
      <div className="flex items-center gap-2 mb-4">
        <Radio size={24} className="text-yellow-400" />
        <h2 className="text-xl font-bold text-yellow-400">BEACON MODE</h2>
      </div>

      {/* Local Beacon Status */}
      {localBeaconMode.active ? (
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/50 rounded mb-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={20} className="text-yellow-400" />
            <span className="font-bold text-yellow-400">BEACON MODE ACTIVE</span>
          </div>
          <div className="text-sm text-gray-400">
            <div>Loss of Signal detected. Broadcasting low-power SOS.</div>
            <div className="mt-1">Next beacon: {new Date(localBeaconMode.nextBeaconTime).toLocaleTimeString()}</div>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-green-500/10 border border-green-500/50 rounded mb-4">
          <div className="text-sm text-green-400">
            Mesh connection active. Beacon mode inactive.
          </div>
        </div>
      )}

      {/* Detected Beacons */}
      <div>
        <div className="text-sm font-bold text-cyan-400 mb-3">
          Detected Signals ({detections.length})
        </div>
        {detections.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No faint signals detected
          </div>
        ) : (
          <div className="space-y-2">
            {detections.map((detection) => (
              <div
                key={detection.nodeId}
                className="p-3 bg-gray-900 rounded border border-yellow-500/30"
              >
                <div className="flex items-start gap-2 mb-2">
                  <Radio size={16} className="text-yellow-400 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-bold text-yellow-400">
                      Node {detection.nodeId.substring(0, 8)}...
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      Last contact: {formatTimeAgo(detection.lastKnownTimestamp)}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">RSSI:</span>
                    <span className="text-cyan-400 ml-1">{detection.rssi} dBm</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Distance:</span>
                    <span className="text-cyan-400 ml-1">{(detection.estimatedDistance / 1000).toFixed(1)} km</span>
                  </div>
                </div>
                {detection.location && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
                    <MapPin size={12} />
                    <span>
                      Est. location: {detection.location.radius.toFixed(0)}m radius
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

