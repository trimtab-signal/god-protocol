'use client';

import { useEffect, useState, useCallback } from 'react';

interface ValidateStepProps {
  file: File | null;
  status: string;
  consoleKey: string;
  onKeyExtracted: (key: string) => void;
  onContinue: () => void;
  onError: (message: string) => void;
}

export function ValidateStep({ file, status, consoleKey, onKeyExtracted, onContinue, onError }: ValidateStepProps) {
  const [checks, setChecks] = useState({
    fileSize: false,
    header: false,
    key: false,
    partitions: false,
  });
  
  const validateFile = useCallback(async (fileToValidate: File) => {
    // Check 1: File size
    const validSize = fileToValidate.size === 4294967296;
    setChecks(prev => ({ ...prev, fileSize: validSize }));
    
    if (!validSize) {
      onError(`Invalid file size: ${fileToValidate.size.toLocaleString()} bytes. Should be exactly 4,294,967,296 bytes (4GB)`);
      return;
    }
    
    // Check 2: Xbox header
    try {
      const headerBuffer = await fileToValidate.slice(0, 16).arrayBuffer();
      const header = new Uint8Array(headerBuffer);
      const validHeader = header[0] === 0x58 && header[1] === 0x42 && header[2] === 0x4F && header[3] === 0x58;
      setChecks(prev => ({ ...prev, header: validHeader }));
      
      if (!validHeader) {
        onError('Invalid file format. Not an Xbox NVME dump (missing XBOX header).');
        return;
      }
      
      // Check 3: Console key
      const keyBuffer = await fileToValidate.slice(0x180, 0x190).arrayBuffer();
      const keyBytes = new Uint8Array(keyBuffer);
      const keyHex = Array.from(keyBytes).map(b => b.toString(16).padStart(2, '0')).join(' ').toUpperCase();
      const validKey = !keyBytes.every(b => b === 0) && !keyBytes.every(b => b === 0xFF);
      setChecks(prev => ({ ...prev, key: validKey }));
      
      if (validKey) {
        onKeyExtracted(keyHex);
      } else {
        onError('Invalid console key detected (all zeros or all FFs). Dump may be corrupted.');
        return;
      }
      
      // Check 4: Partition table
      const partBuffer = await fileToValidate.slice(0x1BE, 0x1FE).arrayBuffer();
      const partBytes = new Uint8Array(partBuffer);
      const validPart = partBytes[0] !== 0;
      setChecks(prev => ({ ...prev, partitions: validPart }));
      
      if (!validPart) {
        onError('Invalid partition table. Dump may be incomplete.');
        return;
      }
      
      // All checks passed!
      setTimeout(() => onContinue(), 1000);
    } catch (error) {
      onError(`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [onContinue, onError, onKeyExtracted]);
  
  useEffect(() => {
    if (file) validateFile(file);
  }, [file, validateFile]);
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">
          Validating Dump File
        </h2>
        <p className="text-gray-400">
          Running safety checks...
        </p>
      </div>
      
      <div className="space-y-3">
        <CheckItem
          label="File Size (4GB)"
          status={checks.fileSize ? 'pass' : 'checking'}
        />
        <CheckItem
          label="Xbox Header Magic Bytes"
          status={checks.header ? 'pass' : 'checking'}
        />
        <CheckItem
          label="Console Key Present"
          status={checks.key ? 'pass' : 'checking'}
        />
        <CheckItem
          label="Partition Table Valid"
          status={checks.partitions ? 'pass' : 'checking'}
        />
      </div>
      
      {Object.values(checks).every(Boolean) && (
        <div className="p-4 bg-green-900/20 border border-green-500/30 rounded text-center">
          <div className="text-4xl mb-2">✅</div>
          <div className="text-lg font-bold text-green-400">
            All checks passed!
          </div>
          <div className="text-sm text-gray-400">
            Dump file is valid and ready to clone
          </div>
        </div>
      )}
    </div>
  );
}

function CheckItem({ label, status }: { label: string; status: 'checking' | 'pass' | 'fail' }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-900 rounded">
      <span className="text-sm font-bold">{label}</span>
      {status === 'checking' && (
        <div className="animate-spin text-cyan-400">⟳</div>
      )}
      {status === 'pass' && (
        <span className="text-green-400">✓</span>
      )}
      {status === 'fail' && (
        <span className="text-red-400">✗</span>
      )}
    </div>
  );
}



