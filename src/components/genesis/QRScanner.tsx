'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamically import QR reader to avoid SSR issues
// Note: react-qr-reader may have different exports, using fallback
const QrReader = dynamic(
  () => import('react-qr-reader').then((mod) => mod.default || mod),
  { ssr: false }
);

/**
 * QR SCANNER - CAMERA MODAL
 * 
 * Opens camera to scan QR codes from peers.
 */
interface QRScannerProps {
  onClose: () => void;
  onScan: (data: string) => void;
}

export function QRScanner({ onClose, onScan }: QRScannerProps) {
  const [error, setError] = useState<string | null>(null);

  const handleScan = (data: string | null) => {
    if (data) {
      onScan(data);
    }
  };

  const handleError = (err: any) => {
    setError('Camera access denied. Please allow camera permissions.');
    console.error('QR Scanner error:', err);
  };

  return (
    <div className="
      fixed inset-0 z-dialog
      bg-black/90
      flex items-center justify-center
      p-4
    ">
      <div className="relative w-full max-w-xs">
        {/* Close button */}
        <button
          onClick={onClose}
          className="
            absolute -top-2 -right-2 z-button
            w-8 h-8
            bg-black border border-cyan-500/50
            rounded-full
            flex items-center justify-center
            text-cyan-400
            hover:border-cyan-400
            transition-all
          "
          aria-label="Close scanner"
        >
          <X size={16} />
        </button>

        {/* Scanner Container */}
        <div className="
          bg-black border-2 border-cyan-500
          rounded-lg overflow-hidden
        ">
          {/* Header */}
          <div className="p-3 border-b border-cyan-500/30 text-center">
            <h2 className="text-lg font-bold text-cyan-400">SCAN CODE</h2>
          </div>

          {/* Scanner */}
          <div className="aspect-square max-h-[240px] overflow-hidden">
            {typeof window !== 'undefined' && QrReader && (
              <QrReader
                delay={300}
                onError={handleError}
                onScan={handleScan}
                style={{ width: '100%', height: '100%' }}
              />
            )}
            {typeof window !== 'undefined' && !QrReader && (
              <div className="p-4 text-center text-cyan-400 h-full flex flex-col items-center justify-center">
                <p className="text-sm">Camera access required</p>
                <p className="text-xs text-cyan-500 mt-1">
                  Allow camera permissions
                </p>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="p-3 border-t border-cyan-500/30 text-center">
            <p className="text-cyan-500 text-xs">
              Point camera at link code
            </p>
            {error && (
              <p className="text-red-400 text-xs mt-1">{error}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

