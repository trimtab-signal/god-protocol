'use client';

/**
 * PHENIX EMERGENCY PROTOCOL
 * 
 * SOS system for critical situations.
 * Broadcasts to mesh network, triggers haptic alerts,
 * and coordinates with tetrahedron members.
 */

import { phenixBridge } from '../meshtastic/serial';
import { phenixHaptics } from './haptics';
import type { EmergencyEvent, NodePosition } from '../meshtastic/types';

// Emergency message templates
const EMERGENCY_MESSAGES = {
  SOS: '🚨 EMERGENCY - Need immediate assistance',
  SOS_LOCATION: '🚨 EMERGENCY - Location attached',
  CHECK_IN: '✓ All good here',
  RESPONDING: '🏃 On my way to help',
  SAFE: '✅ I am safe now',
  SHELTER: '🏠 At shelter/home',
};

class EmergencyProtocol {
  private isSOSActive = false;
  private sosInterval: NodeJS.Timeout | null = null;
  
  /**
   * Send SOS emergency alert
   * 
   * This is the most critical function:
   * 1. Triggers SOS haptic pattern
   * 2. Sets device LEDs to red flash
   * 3. Broadcasts to all mesh channels
   * 4. Continues repeating until cancelled
   */
  async sendSOS(location?: NodePosition): Promise<void> {
    if (this.isSOSActive) {
      console.log('[Emergency] SOS already active');
      return;
    }
    
    console.log('🚨 [Emergency] INITIATING SOS PROTOCOL');
    this.isSOSActive = true;
    
    try {
      // 1. Trigger SOS haptic pattern
      await phenixHaptics.play('sos');
      
      // 2. Set device LED to red flash
      await phenixBridge.setLED('RED', 'flash');
      
      // 3. Display SOS on OLED
      await phenixBridge.displayMessage('!!! SOS !!!', 'HELP NEEDED');
      
      // 4. Broadcast SOS message
      const message = location 
        ? `${EMERGENCY_MESSAGES.SOS_LOCATION} [${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}]`
        : EMERGENCY_MESSAGES.SOS;
      
      // Send on public channel
      await phenixBridge.sendMessage(message, 'LongFast');
      
      // Send on family channel if configured
      await phenixBridge.sendMessage(message, 'Family');
      
      console.log('✅ [Emergency] SOS broadcast sent');
      
      // 5. Repeat broadcast every 30 seconds
      this.sosInterval = setInterval(async () => {
        if (!this.isSOSActive) return;
        
        await phenixHaptics.play('sos');
        await phenixBridge.sendMessage(message, 'LongFast');
        console.log('[Emergency] SOS repeat broadcast');
      }, 30000);
      
    } catch (error) {
      console.error('[Emergency] SOS failed:', error);
      this.isSOSActive = false;
    }
  }
  
  /**
   * Cancel active SOS
   */
  async cancelSOS(sendAllClear = true): Promise<void> {
    if (!this.isSOSActive) return;
    
    console.log('[Emergency] Cancelling SOS');
    
    this.isSOSActive = false;
    
    if (this.sosInterval) {
      clearInterval(this.sosInterval);
      this.sosInterval = null;
    }
    
    // Stop haptics
    phenixHaptics.stop();
    
    // Reset LED to normal
    await phenixBridge.setLED('CYAN', 'solid');
    
    // Clear display
    await phenixBridge.displayMessage('SOS Cancelled', 'Status: OK');
    
    // Send all-clear message
    if (sendAllClear) {
      await phenixBridge.sendMessage(EMERGENCY_MESSAGES.SAFE, 'LongFast');
      await phenixBridge.sendMessage(EMERGENCY_MESSAGES.SAFE, 'Family');
    }
    
    // Confirmation haptic
    await phenixHaptics.play('success');
    
    console.log('✅ [Emergency] SOS cancelled, all-clear sent');
  }
  
  /**
   * Send quick check-in
   * 
   * Lets family know you're okay without full SOS.
   * Good for scheduled check-ins or after events.
   */
  async sendCheckIn(message?: string): Promise<void> {
    console.log('[Emergency] Sending check-in');
    
    await phenixHaptics.play('doubleTap');
    
    const text = message || EMERGENCY_MESSAGES.CHECK_IN;
    
    // Send on family channel only
    await phenixBridge.sendMessage(text, 'Family');
    
    await phenixBridge.displayMessage('Check-in sent', '✓ Family notified');
    
    console.log('✅ [Emergency] Check-in sent');
  }
  
  /**
   * Send "I'm responding" message
   * 
   * When you receive SOS and are going to help.
   */
  async sendResponding(toWho?: string): Promise<void> {
    console.log('[Emergency] Sending responding');
    
    await phenixHaptics.play('pulse');
    
    const text = toWho 
      ? `${EMERGENCY_MESSAGES.RESPONDING} to help ${toWho}`
      : EMERGENCY_MESSAGES.RESPONDING;
    
    await phenixBridge.sendMessage(text, 'LongFast');
    await phenixBridge.sendMessage(text, 'Family');
    
    console.log('✅ [Emergency] Response sent');
  }
  
  /**
   * Send "At shelter" message
   * 
   * For disaster situations when reaching safety.
   */
  async sendAtShelter(location?: string): Promise<void> {
    console.log('[Emergency] Sending at-shelter');
    
    await phenixHaptics.play('success');
    
    const text = location 
      ? `${EMERGENCY_MESSAGES.SHELTER}: ${location}`
      : EMERGENCY_MESSAGES.SHELTER;
    
    await phenixBridge.sendMessage(text, 'Family');
    
    await phenixBridge.displayMessage('At shelter', location || 'Safe location');
    
    console.log('✅ [Emergency] Shelter status sent');
  }
  
  /**
   * Get current location from GPS
   * 
   * Uses browser geolocation API.
   */
  async getLocation(): Promise<NodePosition | null> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        console.warn('[Emergency] Geolocation not supported');
        resolve(null);
        return;
      }
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            altitude: position.coords.altitude || 0,
            time: Date.now(),
            satsInView: 0,
          });
        },
        (error) => {
          console.warn('[Emergency] Location error:', error.message);
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  }
  
  /**
   * Check if SOS is currently active
   */
  isActive(): boolean {
    return this.isSOSActive;
  }
}

// Singleton instance
export const emergencyProtocol = new EmergencyProtocol();




