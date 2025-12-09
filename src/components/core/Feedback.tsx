'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

/**
 * FEEDBACK COMPONENTS - SUCCESS & ERROR STATES
 * 
 * Provides visual feedback for user actions.
 */

interface SuccessFlashProps {
  message: string;
  onClose?: () => void;
}

export function SuccessFlash({ message, onClose }: SuccessFlashProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="
        fixed top-6 right-6 z-notification
        px-6 py-4
        bg-green-600/20 border-2 border-green-500
        rounded-lg
        backdrop-blur-sm
        flex items-center gap-3
        min-w-[300px]
        max-w-md
      "
    >
      <CheckCircle size={20} className="text-green-400" />
      <p className="flex-1 text-green-400 font-medium">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="text-green-400/80 hover:text-green-400 transition-colors"
        >
          <X size={18} />
        </button>
      )}
    </motion.div>
  );
}

interface ErrorShakeProps {
  message: string;
  onClose?: () => void;
}

export function ErrorShake({ message, onClose }: ErrorShakeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ 
        opacity: 1, 
        x: 0,
        transition: { type: 'spring', stiffness: 500, damping: 30 }
      }}
      exit={{ opacity: 0, x: -20 }}
      className="
        fixed top-6 right-6 z-notification
        px-6 py-4
        bg-red-600/20 border-2 border-red-500
        rounded-lg
        backdrop-blur-sm
        flex items-center gap-3
        min-w-[300px]
        max-w-md
      "
    >
      <AlertCircle size={20} className="text-red-400" />
      <p className="flex-1 text-red-400 font-medium">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="text-red-400/80 hover:text-red-400 transition-colors"
        >
          <X size={18} />
        </button>
      )}
    </motion.div>
  );
}

