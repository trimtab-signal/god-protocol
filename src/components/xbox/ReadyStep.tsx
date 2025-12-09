'use client';

interface ReadyStepProps {
  consoleKey: string;
  onStart: () => void;
  onCancel: () => void;
}

export function ReadyStep({ consoleKey, onStart, onCancel }: ReadyStepProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">
          Ready to Clone
        </h2>
        <p className="text-gray-400">
          All checks passed. Ready to write to target NVME.
        </p>
      </div>
      
      <div className="p-6 bg-gray-900 rounded-lg border border-cyan-500/30">
        <div className="text-sm text-gray-400 mb-2">Console Key Detected:</div>
        <div className="font-mono text-xs text-cyan-400 break-all">
          {consoleKey || 'Extracting...'}
        </div>
      </div>
      
      <div className="p-6 bg-red-900/20 border border-red-500/30 rounded-lg">
        <div className="flex items-start gap-4">
          <span className="text-4xl">⚠️</span>
          <div>
            <h3 className="text-lg font-bold text-red-400 mb-2">
              CRITICAL WARNING
            </h3>
            <div className="text-sm text-gray-300 space-y-2">
              <p>This will OVERWRITE the target NVME completely.</p>
              <p className="font-bold">Before proceeding:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Verify target NVME is connected</li>
                <li>Create backup if desired (optional)</li>
                <li>Ensure stable power (UPS recommended)</li>
                <li>Do NOT disconnect during write</li>
                <li>Process takes 15-30 minutes</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={onCancel}
          className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded font-bold transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onStart}
          className="px-6 py-3 bg-red-600 hover:bg-red-500 rounded font-bold text-white transition-colors"
        >
          Start Clone
        </button>
      </div>
    </div>
  );
}





