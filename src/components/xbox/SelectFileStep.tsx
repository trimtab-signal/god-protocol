'use client';

interface SelectFileStepProps {
  onFileSelect: (file: File) => void;
}

export function SelectFileStep({ onFileSelect }: SelectFileStepProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-cyan-400 mb-2">
          Select Source NVME Dump
        </h2>
        <p className="text-gray-400">
          This should be the dump from the broken Xbox (with working console key)
        </p>
      </div>
      
      <div className="border-2 border-dashed border-cyan-500/30 rounded-lg p-12">
        <label className="flex flex-col items-center cursor-pointer">
          <div className="text-6xl mb-4">📁</div>
          <div className="text-lg font-bold text-cyan-400 mb-2">
            Choose NVME dump file
          </div>
          <div className="text-sm text-gray-500 mb-4">
            .bin or .img file (4GB)
          </div>
          <input
            type="file"
            accept=".bin,.img"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelect(file);
            }}
            className="hidden"
          />
          <button 
            type="button"
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded font-bold transition-colors"
          >
            Browse Files
          </button>
        </label>
      </div>
      
      <div className="p-4 bg-blue-900/20 border border-blue-500/30 rounded">
        <div className="flex items-start gap-3">
          <span className="text-2xl">ℹ️</span>
          <div className="text-sm text-gray-300">
            <p className="font-bold mb-1">Where to get this file:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Extract NVME from broken Xbox</li>
              <li>Connect to PC with USB adapter</li>
              <li>Use dd command to create dump</li>
              <li>Verify file is exactly 4,294,967,296 bytes</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}





