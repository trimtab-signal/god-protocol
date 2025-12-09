'use client';

/**
 * PHENIX HAPTICS LIBRARY
 * 
 * Haptic pattern definitions for sensory regulation.
 * Designed for neurodivergent users who benefit from
 * tactile grounding and rhythmic feedback.
 * 
 * "Neurodivergence is not a deficit. It is a design constraint 
 * that can be engineered around."
 */

import { phenixBridge } from '../meshtastic/serial';

// Haptic pattern step definition
export interface HapticStep {
  intensity: number;  // 0.0 to 1.0
  duration: number;   // milliseconds
  ease?: 'linear' | 'in' | 'out' | 'in-out';
}

// Complete pattern library
export const HAPTIC_PATTERNS = {
  // === CALMING PATTERNS ===
  
  /**
   * Heartbeat - Slow, rhythmic pulse for grounding
   * Mimics resting heart rate (~60 BPM)
   */
  heartbeat: [
    { intensity: 0.3, duration: 100 },  // lub
    { intensity: 0, duration: 200 },
    { intensity: 0.5, duration: 150 },  // dub
    { intensity: 0, duration: 550 },    // rest
  ] as HapticStep[],
  
  /**
   * Breathe - Slow rise and fall for breathing exercises
   * 4-second inhale, 4-second exhale
   */
  breathe: [
    { intensity: 0.1, duration: 2000, ease: 'in-out' },
    { intensity: 0.4, duration: 2000, ease: 'in-out' },
    { intensity: 0.4, duration: 2000, ease: 'in-out' },
    { intensity: 0.1, duration: 2000, ease: 'in-out' },
  ] as HapticStep[],
  
  /**
   * Wave - Gentle oscillation like ocean waves
   */
  wave: [
    { intensity: 0.2, duration: 1000, ease: 'in-out' },
    { intensity: 0.5, duration: 1500, ease: 'in-out' },
    { intensity: 0.2, duration: 1000, ease: 'in-out' },
    { intensity: 0.1, duration: 500, ease: 'out' },
  ] as HapticStep[],
  
  // === ALERT PATTERNS ===
  
  /**
   * Tap - Sharp single tap for attention
   */
  tap: [
    { intensity: 1.0, duration: 50 },
  ] as HapticStep[],
  
  /**
   * Double Tap - Two quick taps for confirmation
   */
  doubleTap: [
    { intensity: 0.8, duration: 50 },
    { intensity: 0, duration: 80 },
    { intensity: 0.8, duration: 50 },
  ] as HapticStep[],
  
  /**
   * Pulse - Triple pulse for notification
   */
  pulse: [
    { intensity: 0.7, duration: 100 },
    { intensity: 0, duration: 100 },
    { intensity: 0.7, duration: 100 },
    { intensity: 0, duration: 100 },
    { intensity: 0.7, duration: 100 },
  ] as HapticStep[],
  
  /**
   * Buzz - Sustained vibration for warning
   */
  buzz: [
    { intensity: 0.8, duration: 500 },
  ] as HapticStep[],
  
  // === FEEDBACK PATTERNS ===
  
  /**
   * Success - Rising pattern for positive feedback
   */
  success: [
    { intensity: 0.3, duration: 50 },
    { intensity: 0.6, duration: 50 },
    { intensity: 1.0, duration: 100 },
  ] as HapticStep[],
  
  /**
   * Error - Harsh double buzz for negative feedback
   */
  error: [
    { intensity: 1.0, duration: 150 },
    { intensity: 0, duration: 100 },
    { intensity: 1.0, duration: 150 },
  ] as HapticStep[],
  
  /**
   * Warning - Attention-getting pattern
   */
  warning: [
    { intensity: 0.5, duration: 100 },
    { intensity: 0, duration: 50 },
    { intensity: 0.7, duration: 100 },
    { intensity: 0, duration: 50 },
    { intensity: 1.0, duration: 150 },
  ] as HapticStep[],
  
  // === EMERGENCY PATTERNS ===
  
  /**
   * SOS - Morse code pattern (... --- ...)
   */
  sos: [
    // S: ...
    { intensity: 1.0, duration: 100 },
    { intensity: 0, duration: 50 },
    { intensity: 1.0, duration: 100 },
    { intensity: 0, duration: 50 },
    { intensity: 1.0, duration: 100 },
    { intensity: 0, duration: 150 },
    // O: ---
    { intensity: 1.0, duration: 300 },
    { intensity: 0, duration: 50 },
    { intensity: 1.0, duration: 300 },
    { intensity: 0, duration: 50 },
    { intensity: 1.0, duration: 300 },
    { intensity: 0, duration: 150 },
    // S: ...
    { intensity: 1.0, duration: 100 },
    { intensity: 0, duration: 50 },
    { intensity: 1.0, duration: 100 },
    { intensity: 0, duration: 50 },
    { intensity: 1.0, duration: 100 },
  ] as HapticStep[],
  
  /**
   * Alarm - Urgent repeating pattern
   */
  alarm: [
    { intensity: 1.0, duration: 200 },
    { intensity: 0, duration: 100 },
    { intensity: 1.0, duration: 200 },
    { intensity: 0, duration: 300 },
  ] as HapticStep[],
};

export type HapticPatternName = keyof typeof HAPTIC_PATTERNS;

/**
 * PHENIX HAPTICS CONTROLLER
 * 
 * Controls haptic patterns on the Phenix device.
 */
class PhenixHaptics {
  private isPlaying = false;
  private abortController: AbortController | null = null;
  private intensity = 1.0; // Global intensity multiplier (0-1)
  
  /**
   * Set global haptic intensity
   */
  setIntensity(value: number): void {
    this.intensity = Math.max(0, Math.min(1, value));
    console.log(`[Haptics] Intensity set to ${this.intensity}`);
  }
  
  /**
   * Get current intensity
   */
  getIntensity(): number {
    return this.intensity;
  }
  
  /**
   * Play a named haptic pattern
   */
  async play(patternName: HapticPatternName): Promise<void> {
    const pattern = HAPTIC_PATTERNS[patternName];
    
    if (!pattern) {
      console.error(`[Haptics] Unknown pattern: ${patternName}`);
      return;
    }
    
    await this.playSequence(pattern);
  }
  
  /**
   * Play a custom haptic sequence
   */
  async playSequence(steps: HapticStep[]): Promise<void> {
    // Cancel any existing pattern
    this.stop();
    
    this.isPlaying = true;
    this.abortController = new AbortController();
    
    console.log(`[Haptics] Playing sequence (${steps.length} steps)`);
    
    try {
      for (const step of steps) {
        if (this.abortController.signal.aborted) break;
        
        // Apply intensity multiplier
        const adjustedIntensity = step.intensity * this.intensity;
        
        // Send haptic command to device
        await phenixBridge.sendRaw(
          `HAPTIC:${Math.round(adjustedIntensity * 100)}:${step.duration}\n`
        );
        
        // Wait for step duration
        await this.sleep(step.duration, this.abortController.signal);
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('[Haptics] Playback error:', error);
      }
    } finally {
      this.isPlaying = false;
      this.abortController = null;
    }
  }
  
  /**
   * Play calming heartbeat pattern continuously
   */
  async startCalming(): Promise<void> {
    console.log('[Haptics] Starting calming mode');
    
    this.abortController = new AbortController();
    this.isPlaying = true;
    
    try {
      while (!this.abortController.signal.aborted) {
        await this.play('heartbeat');
        await this.sleep(1000, this.abortController.signal);
      }
    } catch (error) {
      // Expected when stopped
    } finally {
      this.isPlaying = false;
    }
  }
  
  /**
   * Play breathing pattern continuously
   */
  async startBreathing(): Promise<void> {
    console.log('[Haptics] Starting breathing mode');
    
    this.abortController = new AbortController();
    this.isPlaying = true;
    
    try {
      while (!this.abortController.signal.aborted) {
        await this.play('breathe');
      }
    } catch (error) {
      // Expected when stopped
    } finally {
      this.isPlaying = false;
    }
  }
  
  /**
   * Stop any playing pattern
   */
  stop(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.isPlaying = false;
    
    // Send stop command to device
    phenixBridge.sendRaw('HAPTIC:STOP\n').catch(() => {});
    
    console.log('[Haptics] Stopped');
  }
  
  /**
   * Check if a pattern is playing
   */
  isActive(): boolean {
    return this.isPlaying;
  }
  
  // Helper for interruptible sleep
  private sleep(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(resolve, ms);
      
      signal?.addEventListener('abort', () => {
        clearTimeout(timeout);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });
  }
}

// Singleton instance
export const phenixHaptics = new PhenixHaptics();




