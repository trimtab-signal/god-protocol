'use client';

interface ErrorStepProps {
  message: string;
  onRetry: () => void;
}

export function ErrorStep({ message, onRetry }: ErrorStepProps) {
  return (
    <div className="space-y-6 text-center">
      <div className="text-6xl mb-4">❌</div>
      
      <h2 className="text-2xl font-bold text-red-400">
        Validation Failed
      </h2>
      
      <div className="p-6 bg-red-900/20 border border-red-500/30 rounded-lg max-w-md mx-auto">
        <p className="text-sm text-red-400 font-mono break-words">
          {message}
        </p>
      </div>
      
      <div className="p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-lg max-w-md mx-auto">
        <h3 className="font-bold text-yellow-400 mb-2">Troubleshooting:</h3>
        <ul className="text-sm text-left space-y-1 list-disc list-inside text-gray-300">
          <li>Verify file size is exactly 4GB (4,294,967,296 bytes)</li>
          <li>Check that dump was created correctly</li>
          <li>Ensure file is not corrupted</li>
          <li>Try re-dumping the NVME</li>
        </ul>
      </div>
      
      <button
        onClick={onRetry}
        className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded font-bold transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}





