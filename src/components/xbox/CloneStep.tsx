'use client';

interface CloneStepProps {
  progress: number;
  status: string;
}

export function CloneStep({ progress, status }: CloneStepProps) {
  const circumference = 2 * Math.PI * 45; // radius = 45
  const offset = circumference - (progress / 100) * circumference;
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">
          Cloning in Progress
        </h2>
        <p className="text-gray-400">
          Do not disconnect or close this window
        </p>
      </div>
      
      {/* Large circular progress */}
      <div className="flex justify-center">
        <div className="relative w-64 h-64">
          <svg className="transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="rgba(107, 114, 128, 0.3)"
              strokeWidth="8"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="rgb(6, 182, 212)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-5xl font-bold text-cyan-400">
              {Math.round(progress)}%
            </div>
            <div className="text-sm text-gray-400 mt-2">
              {status}
            </div>
          </div>
        </div>
      </div>
      
      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-sm text-gray-400 mb-2">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-4 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      
      {/* Status messages */}
      <div className="p-4 bg-gray-900 rounded border border-cyan-500/20">
        <div className="text-xs font-mono text-gray-400 space-y-1">
          <div>Reading source NVME...</div>
          <div>Writing to target device...</div>
          <div>Verifying write integrity...</div>
          <div className="text-cyan-400">⟳ {status}</div>
        </div>
      </div>
      
      <div className="p-4 bg-yellow-900/20 border border-yellow-500/30 rounded text-center">
        <p className="text-sm text-yellow-400 font-bold">
          ⚠️ Do not disconnect power or close window
        </p>
      </div>
    </div>
  );
}





