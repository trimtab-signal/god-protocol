'use client';

import { useEffect, useState } from 'react';
import { totem } from './p2p-sync';

type TotemStats = {
  voltage: number;
  maxVoltage: number;
  totalHz: number;
  streakDays: number;
  peerCount: number;
};

/**
 * Subscribe to Totem shared stats/topology for lightweight UI displays.
 */
export function useTotemStats(): TotemStats {
  const [stats, setStats] = useState<TotemStats>({
    voltage: 0,
    maxVoltage: 100,
    totalHz: 0,
    streakDays: 0,
    peerCount: 0,
  });

  useEffect(() => {
    const statsMap = totem.stats;
    const topology = totem.topology;

    const recompute = () => {
      setStats({
        voltage: statsMap.get('voltage') ?? 0,
        maxVoltage: statsMap.get('max_voltage') ?? 100,
        totalHz: statsMap.get('total_hz') ?? 0,
        streakDays: statsMap.get('streak_days') ?? 0,
        peerCount: topology?.size ?? 0,
      });
    };

    recompute();

    const statsHandler = () => recompute();
    const topoHandler = () => recompute();

    statsMap.observe(statsHandler);
    topology.observe(topoHandler);

    return () => {
      statsMap.unobserve(statsHandler);
      topology.unobserve(topoHandler);
    };
  }, []);

  return stats;
}


