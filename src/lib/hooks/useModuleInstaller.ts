'use client';

import { useState, useCallback } from 'react';
import type { LibraryModule } from '@/lib/data/moduleLibrary';
import type { ToastType } from '@/components/core/Toast';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

/**
 * Hook for installing modules from the library
 * Handles copying code to clipboard and showing notifications
 */
export function useModuleInstaller() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const installModule = useCallback(async (module: LibraryModule) => {
    try {
      // Copy code to clipboard
      await navigator.clipboard.writeText(module.codeSnippet);
      
      // Show success toast with instructions
      showToast(
        `Blueprint copied! Create file: ${module.filePath}`,
        'success'
      );
      
      // Optional: Haptic feedback
      if ('vibrate' in navigator) {
        navigator.vibrate(50);
      }
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      showToast('Failed to copy code. Please copy manually.', 'error');
    }
  }, [showToast]);

  const copyCode = useCallback(async (code: string, _moduleName: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Code copied to clipboard!`, 'success');
      
      if ('vibrate' in navigator) {
        navigator.vibrate(30);
      }
    } catch (error) {
      console.error('Failed to copy code:', error);
      showToast('Failed to copy code. Please copy manually.', 'error');
    }
  }, [showToast]);

  return {
    installModule,
    copyCode,
    toasts,
    removeToast,
  };
}

