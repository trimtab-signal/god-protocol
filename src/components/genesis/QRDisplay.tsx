'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useOnboardingStore } from '@/lib/store/onboardingStore';

/**
 * QR DISPLAY - SHOW MY CODE
 * 
 * Displays the user's QR code for others to scan.
 */
interface QRDisplayProps {
  onClose: () => void;
}

export function QRDisplay({ onClose }: QRDisplayProps) {
  const { walletAddress } = useOnboardingStore();
  const [qrData, setQrData] = useState<string>('');

  useEffect(() => {
    if (walletAddress) {
      // Generate QR data (JSON with address and metadata)
      const data = JSON.stringify({
        address: walletAddress,
        name: 'G.O.D. Protocol Node',
        protocol: 'god-v1',
        timestamp: Date.now(),
      });
      setQrData(data);
    }
  }, [walletAddress]);

  if (!walletAddress || !qrData) {
    return null;
  }

  return (
    <div className="
      fixed inset-0 z-dialog
      bg-black/90
      flex items-center justify-center
      p-4
    ">
      <div className="relative bg-black border-2 border-cyan-500 rounded-lg p-5 max-w-xs w-full">
        {/* Close button */}
        <button
          onClick={onClose}
          className="
            absolute top-2 right-2
            w-8 h-8
            flex items-center justify-center
            text-cyan-400
            hover:text-cyan-300
            transition-colors
          "
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* QR Code */}
        <div className="flex flex-col items-center space-y-3">
          <h2 className="text-lg font-bold text-cyan-400">
            MY LINK CODE
          </h2>
          
          <div className="p-2 bg-white rounded-lg">
            <QRCodeSVG
              value={qrData}
              size={160}
              level="H"
              includeMargin={false}
            />
          </div>

          <p className="text-cyan-500 text-xs text-center">
            Have another person scan this code to connect
          </p>

          <div className="
            px-3 py-1.5
            bg-cyan-500/10 border border-cyan-500/30
            rounded
            text-cyan-400 text-[10px] font-mono
            break-all
            w-full
            text-center
          ">
            {walletAddress.slice(0, 20)}...{walletAddress.slice(-8)}
          </div>
        </div>
      </div>
    </div>
  );
}

