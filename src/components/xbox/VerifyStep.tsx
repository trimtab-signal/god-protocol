'use client';

import { useState, useEffect } from 'react';

interface VerifyStepProps {
  onComplete: () => void;
}

export function VerifyStep({ onComplete }: VerifyStepProps) {
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    // Simulate verification progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => onComplete(), 500);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
    
    return () => clearInterval(interval);
  }, [onComplete]);
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">
          Verifying Clone
        </h2>
        <p className="text-gray-400">
          Checking integrity of cloned data...
        </p>
      </div>
      
      <div className="w-full h-4 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-green-600 to-green-400 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      <div className="p-4 bg-gray-900 rounded border border-cyan-500/20">
        <div className="text-xs font-mono text-gray-400 space-y-1">
          <div>Comparing checksums...</div>
          <div>Verifying console key...</div>
          <div>Checking partition integrity...</div>
          <div className="text-cyan-400">⟳ {progress}% complete</div>
        </div>
      </div>
    </div>
  );
}





