'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Fingerprint } from 'lucide-react';
import { useOnboardingStore } from '@/lib/store/onboardingStore';
import { encryptPrivateKey } from '@/lib/crypto/identity';
import { ethers } from 'ethers';

/**
 * BIO-LOCK - WALLET GENERATION SCREEN
 * 
 * User holds finger down (Long Press 2s) to generate cryptographic identity.
 * Visual: Pulsing fingerprint icon.
 * Feedback: Haptic buildup, progress bar, flash on success.
 */
export function BioLock() {
  const { setState, setProgress, setWallet } = useOnboardingStore();
  const [isPressing, setIsPressing] = useState(false);
  const [progress, setLocalProgress] = useState(0);
  const pressStartTime = useRef<number | null>(null);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);
  const hapticInterval = useRef<NodeJS.Timeout | null>(null);
  const requiredDuration = 2000; // 2 seconds

  const handlePressStart = () => {
    setIsPressing(true);
    pressStartTime.current = Date.now();
    
    // Start haptic feedback (increasing intensity)
    let intensity = 0.1;
    hapticInterval.current = setInterval(() => {
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
      intensity = Math.min(intensity + 0.1, 1.0);
    }, 200);
    
    // Update progress
    pressTimer.current = setInterval(() => {
      if (pressStartTime.current) {
        const elapsed = Date.now() - pressStartTime.current;
        const newProgress = Math.min((elapsed / requiredDuration) * 100, 100);
        setLocalProgress(newProgress);
        setProgress(newProgress);
        
        if (newProgress >= 100) {
          handlePressComplete();
        }
      }
    }, 16); // ~60fps
  };

  const handlePressEnd = () => {
    setIsPressing(false);
    pressStartTime.current = null;
    
    if (pressTimer.current) {
      clearInterval(pressTimer.current);
      pressTimer.current = null;
    }
    
    if (hapticInterval.current) {
      clearInterval(hapticInterval.current);
      hapticInterval.current = null;
    }
    
    // Reset progress if not complete
    if (progress < 100) {
      setLocalProgress(0);
      setProgress(0);
    }
  };

  const handlePressComplete = async () => {
    // Clear intervals
    if (pressTimer.current) {
      clearInterval(pressTimer.current);
      pressTimer.current = null;
    }
    
    if (hapticInterval.current) {
      clearInterval(hapticInterval.current);
      hapticInterval.current = null;
    }
    
    // Generate wallet
    const wallet = ethers.Wallet.createRandom();
    const address = wallet.address;
    const privateKey = wallet.privateKey;

    // Encrypt the private key at rest with a user passphrase before storing it.
    // Base64 is encoding, not encryption, and must never be written to storage.
    const passphrase = window.prompt(
      'Create a passphrase to encrypt your wallet key (at least 8 characters).\nYou will need this passphrase to recover the wallet.'
    );

    if (!passphrase || passphrase.length < 8) {
      window.alert('A passphrase of at least 8 characters is required. Wallet generation cancelled.');
      return;
    }

    const bioSignature = await encryptPrivateKey(privateKey, passphrase);

    // Store in localStorage (encrypted blob only, never the raw key)
    localStorage.setItem('god-wallet-address', address);
    localStorage.setItem('god-bio-signature', bioSignature);

    // Update store
    setWallet(address, bioSignature);
    
    // Play success sound
    playSuccessSound();
    
    // Flash screen cyan
    flashScreen();
    
    // Show success message
    setTimeout(() => {
      setState('SCANNING');
    }, 1500);
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-black relative overflow-hidden">
      {/* Background grid effect */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(6, 182, 212, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(6, 182, 212, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
        }}
      />
      
      {/* Main content */}
      <div className="relative z-page text-center space-y-6 px-4">
        {/* Fingerprint icon */}
        <motion.div
          animate={{
            scale: isPressing ? [1, 1.1, 1] : 1,
            opacity: isPressing ? [0.8, 1, 0.8] : 0.6,
          }}
          transition={{
            duration: 1,
            repeat: isPressing ? Infinity : 0,
            ease: 'easeInOut',
          }}
          className="flex justify-center"
        >
          <button
            onMouseDown={handlePressStart}
            onMouseUp={handlePressEnd}
            onMouseLeave={handlePressEnd}
            onTouchStart={handlePressStart}
            onTouchEnd={handlePressEnd}
            className="
              w-32 h-32
              flex items-center justify-center
              bg-cyan-500/10 border-2 border-cyan-500/30
              rounded-full
              hover:border-cyan-500
              transition-all
              focus:outline-none focus:ring-4 focus:ring-cyan-500/50
              active:scale-95
            "
            aria-label="Hold to generate identity"
          >
            <Fingerprint 
              size={64} 
              className="text-cyan-400"
            />
          </button>
        </motion.div>
        
        {/* Instructions */}
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-cyan-400">
            {progress >= 100 ? 'IDENTITY ESTABLISHED' : 'INITIALIZE SYSTEM'}
          </h1>
          <p className="text-cyan-500 text-sm max-w-xs mx-auto">
            {progress >= 100 
              ? 'Bio-Signature generated. Proceeding...'
              : 'Hold to generate your digital DNA'
            }
          </p>
        </div>
        
        {/* Progress bar */}
        {isPressing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-48 mx-auto"
          >
            <div className="h-1.5 bg-cyan-500/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-cyan-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <p className="text-cyan-500 text-xs mt-2 text-center">
              Decrypting... {Math.round(progress)}%
            </p>
          </motion.div>
        )}
      </div>
      
      {/* Flash overlay */}
      <FlashOverlay />
    </div>
  );
}

/**
 * Flash overlay for success feedback
 */
function FlashOverlay() {
  const { currentState } = useOnboardingStore();
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (currentState === 'SCANNING') {
      setIsFlashing(true);
      setTimeout(() => setIsFlashing(false), 500);
    }
  }, [currentState]);

  return (
    <motion.div
      className="absolute inset-0 bg-cyan-500 pointer-events-none z-alert"
      initial={{ opacity: 0 }}
      animate={{ opacity: isFlashing ? 0.8 : 0 }}
      transition={{ duration: 0.3 }}
    />
  );
}

/**
 * Play success sound
 */
function playSuccessSound() {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.2);
  oscillator.type = 'sine';

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.3);
}

/**
 * Flash screen cyan
 */
function flashScreen() {
  // Handled by FlashOverlay component
}

