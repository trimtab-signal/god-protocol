'use client';

import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface ScheduledEvent {
  id: string;
  title: string;
  scheduledFor: Date;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

/**
 * AMBIENT CLOCK
 * 
 * Displays time delta (T-minus) until next scheduled event.
 * Reduces cognitive load by showing only critical countdown.
 * Helps with Time Blindness by simplifying time into a single countdown.
 */
export function AmbientClock() {
  const [nextEvent, setNextEvent] = useState<ScheduledEvent | null>(null);
  const [timeDelta, setTimeDelta] = useState<string>('');

  useEffect(() => {
    // Load scheduled events from Chronos calendar
    const loadNextEvent = () => {
      const events = JSON.parse(localStorage.getItem('chronos-missions') || '[]') as any[];
      const now = new Date();
      
      // Find next upcoming event
      const upcoming = events
        .map(e => ({
          ...e,
          scheduledFor: new Date(e.scheduledFor),
        }))
        .filter(e => e.scheduledFor > now)
        .sort((a, b) => a.scheduledFor.getTime() - b.scheduledFor.getTime())[0];
      
      setNextEvent(upcoming || null);
    };

    loadNextEvent();
    const interval = setInterval(loadNextEvent, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!nextEvent) {
      setTimeDelta('');
      return;
    }

    const updateTimeDelta = () => {
      const now = new Date();
      const eventTime = nextEvent.scheduledFor;
      const delta = eventTime.getTime() - now.getTime();

      if (delta <= 0) {
        setTimeDelta('NOW');
        return;
      }

      const hours = Math.floor(delta / (1000 * 60 * 60));
      const minutes = Math.floor((delta % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((delta % (1000 * 60)) / 1000);

      if (hours > 0) {
        setTimeDelta(`T-minus ${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      } else if (minutes > 0) {
        setTimeDelta(`T-minus ${minutes}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setTimeDelta(`T-minus ${seconds}s`);
      }
    };

    updateTimeDelta();
    const interval = setInterval(updateTimeDelta, 1000);
    return () => clearInterval(interval);
  }, [nextEvent]);

  if (!nextEvent) {
    return (
      <div className="p-4 bg-black border border-cyan-500/30 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <Clock size={20} className="text-cyan-400" />
          <span className="text-sm font-bold text-cyan-400">AMBIENT CLOCK</span>
        </div>
        <div className="text-xs text-gray-500">No upcoming events</div>
      </div>
    );
  }

  const getPriorityColor = () => {
    switch (nextEvent.priority) {
      case 'CRITICAL':
        return 'text-red-400 border-red-500/50 bg-red-500/10';
      case 'HIGH':
        return 'text-yellow-400 border-yellow-500/50 bg-yellow-500/10';
      case 'MEDIUM':
        return 'text-cyan-400 border-cyan-500/50 bg-cyan-500/10';
      default:
        return 'text-gray-400 border-gray-500/50 bg-gray-500/10';
    }
  };

  return (
    <div className={`p-4 rounded-lg border ${getPriorityColor()}`}>
      <div className="flex items-center gap-2 mb-2">
        <Clock size={20} />
        <span className="text-sm font-bold">AMBIENT CLOCK</span>
      </div>
      <div className="text-2xl font-mono font-bold mb-1">
        {timeDelta}
      </div>
      <div className="text-xs opacity-80">
        until {nextEvent.title}
      </div>
    </div>
  );
}

