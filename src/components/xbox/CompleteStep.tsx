'use client';

interface CompleteStepProps {
  onReset: () => void;
}

export function CompleteStep({ onReset }: CompleteStepProps) {
  return (
    <div className="space-y-6 text-center">
      <div className="text-8xl mb-4">🎉</div>
      
      <h2 className="text-3xl font-bold text-green-400">
        Clone Complete!
      </h2>
      
      <p className="text-gray-400 max-w-md mx-auto">
        The NVME has been successfully cloned with the console key from your broken Xbox.
      </p>
      
      <div className="p-6 bg-green-900/20 border border-green-500/30 rounded-lg max-w-md mx-auto">
        <h3 className="font-bold text-green-400 mb-3">Next Steps:</h3>
        <ol className="text-sm text-left space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-green-400 font-bold">1.</span>
            <span>Install cloned NVME in new Xbox</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-400 font-bold">2.</span>
            <span>Reassemble console carefully</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-400 font-bold">3.</span>
            <span>Connect HDMI and power</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-400 font-bold">4.</span>
            <span>Power on and test boot</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-400 font-bold">5.</span>
            <span>Verify games and Xbox Live work</span>
          </li>
        </ol>
      </div>
      
      <button
        onClick={onReset}
        className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded font-bold transition-colors"
      >
        Clone Another
      </button>
    </div>
  );
}





