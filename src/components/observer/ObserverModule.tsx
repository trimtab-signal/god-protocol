'use client';

import { useEffect, useState } from 'react';
import { useSensorStore } from '@/lib/store/sensorStore';
import { useGossip } from '@/lib/hooks/useGossip';
import { SensorData, TemperatureReading, NoiseReading, PressureReading, LightReading } from '@/lib/sensors/sensorTypes';
import { Thermometer, Volume2, Gauge, Sun } from 'lucide-react';

/**
 * OBSERVER MODULE
 * 
 * Displays environmental sensor data from the mesh.
 * Provides sensory scaffolding for neurodivergent individuals.
 */
export function ObserverModule() {
  const { localReadings, meshReadings, requestRegulation } = useSensorStore();
  const { subscribe } = useGossip();
  const [latestReadings, setLatestReadings] = useState<Map<string, SensorData>>(new Map());

  // Subscribe to sensor data from mesh
  useEffect(() => {
    const unsubscribe = subscribe('sensor-data', (packet) => {
      const reading = packet.payload as SensorData;
      const { addMeshReading } = useSensorStore.getState();
      addMeshReading(reading.nodeId, reading);
      
      // Update latest readings
      setLatestReadings((prev) => {
        const next = new Map(prev);
        next.set(`${reading.nodeId}-${reading.type}`, reading);
        return next;
      });
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [subscribe]);

  // Get latest reading for each sensor type
  const getLatestReading = (type: string): SensorData | null => {
    for (const reading of latestReadings.values()) {
      if (reading.type === type) {
        return reading;
      }
    }
    return null;
  };

  const tempReading = getLatestReading('temperature') as TemperatureReading | null;
  const noiseReading = getLatestReading('noise') as NoiseReading | null;
  const pressureReading = getLatestReading('pressure') as PressureReading | null;
  const lightReading = getLatestReading('light') as LightReading | null;

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'HIGH':
        return 'text-red-400';
      case 'MEDIUM':
        return 'text-yellow-400';
      default:
        return 'text-green-400';
    }
  };

  return (
    <div className="p-6 bg-black border border-cyan-500/30 rounded-lg space-y-4">
      <h2 className="text-xl font-bold text-cyan-400 mb-4">ENVIRONMENT LOG</h2>
      
      {/* Temperature */}
      <div className="p-4 bg-gray-900 rounded border border-cyan-500/20">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Thermometer size={20} className="text-cyan-400" />
            <span className="font-bold text-cyan-400">Temperature</span>
          </div>
          {tempReading && (
            <span className={`text-sm font-mono ${getRiskColor(tempReading.riskLevel)}`}>
              {tempReading.value}°C
            </span>
          )}
        </div>
        {tempReading ? (
          <div className="text-sm text-gray-400">
            <div>Comfort: {tempReading.comfortLevel}</div>
            <div className={getRiskColor(tempReading.riskLevel)}>
              Risk: {tempReading.riskLevel}
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-500">No data</div>
        )}
      </div>

      {/* Noise */}
      <div className="p-4 bg-gray-900 rounded border border-cyan-500/20">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Volume2 size={20} className="text-cyan-400" />
            <span className="font-bold text-cyan-400">Ambient Noise</span>
          </div>
          {noiseReading && (
            <span className="text-sm font-mono text-cyan-400">
              {noiseReading.value} dB
            </span>
          )}
        </div>
        {noiseReading ? (
          <div className="text-sm text-gray-400">
            <div>Level: {noiseReading.alertLevel}</div>
            {noiseReading.alertLevel === 'LOUD' || noiseReading.alertLevel === 'DANGEROUS' ? (
              <button
                onClick={() => requestRegulation('QUIET', 'MEDIUM')}
                className="mt-2 px-3 py-1 bg-yellow-600/20 border border-yellow-500/50 rounded text-yellow-400 text-xs hover:bg-yellow-600/30"
              >
                Request Quiet
              </button>
            ) : null}
          </div>
        ) : (
          <div className="text-sm text-gray-500">No data</div>
        )}
      </div>

      {/* Pressure */}
      <div className="p-4 bg-gray-900 rounded border border-cyan-500/20">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Gauge size={20} className="text-cyan-400" />
            <span className="font-bold text-cyan-400">Barometric Pressure</span>
          </div>
          {pressureReading && (
            <span className="text-sm font-mono text-cyan-400">
              {pressureReading.value} hPa
            </span>
          )}
        </div>
        {pressureReading ? (
          <div className="text-sm text-gray-400">
            <div>Migraine Risk: <span className={getRiskColor(pressureReading.migraineRisk)}>{pressureReading.migraineRisk}</span></div>
            <div>Trend: {pressureReading.trend}</div>
          </div>
        ) : (
          <div className="text-sm text-gray-500">No data</div>
        )}
      </div>

      {/* Light */}
      <div className="p-4 bg-gray-900 rounded border border-cyan-500/20">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Sun size={20} className="text-cyan-400" />
            <span className="font-bold text-cyan-400">Light Level</span>
          </div>
          {lightReading && (
            <span className="text-sm font-mono text-cyan-400">
              {lightReading.value} lux
            </span>
          )}
        </div>
        {lightReading ? (
          <div className="text-sm text-gray-400">
            <div>Brightness: {lightReading.brightness}</div>
            {lightReading.brightness === 'BRIGHT' || lightReading.brightness === 'HARSH' ? (
              <button
                onClick={() => requestRegulation('DIM', 'MEDIUM')}
                className="mt-2 px-3 py-1 bg-yellow-600/20 border border-yellow-500/50 rounded text-yellow-400 text-xs hover:bg-yellow-600/30"
              >
                Request Dim
              </button>
            ) : null}
          </div>
        ) : (
          <div className="text-sm text-gray-500">No data</div>
        )}
      </div>
    </div>
  );
}

