'use client';

interface ProgressStepsProps {
  currentStep: string;
}

export function ProgressSteps({ currentStep }: ProgressStepsProps) {
  const steps = [
    { id: 'select', label: '1. Select File', icon: '📁' },
    { id: 'validate', label: '2. Validate', icon: '✓' },
    { id: 'ready', label: '3. Ready', icon: '⚡' },
    { id: 'cloning', label: '4. Clone', icon: '🔄' },
    { id: 'verify', label: '5. Verify', icon: '🔍' },
    { id: 'complete', label: '6. Complete', icon: '🎉' },
  ];
  
  const currentIndex = steps.findIndex(s => s.id === currentStep);
  
  return (
    <div className="flex items-center justify-between overflow-x-auto pb-4">
      {steps.map((s, i) => {
        const isActive = s.id === currentStep;
        const isComplete = currentIndex > i;
        
        return (
          <div key={s.id} className="flex items-center shrink-0">
            <div className={`
              flex flex-col items-center
              ${isActive ? 'text-cyan-400' : isComplete ? 'text-green-400' : 'text-gray-600'}
            `}>
              <div className={`
                w-12 h-12 rounded-full
                flex items-center justify-center
                text-2xl
                ${isActive ? 'bg-cyan-500/20 border-2 border-cyan-400' : ''}
                ${isComplete ? 'bg-green-500/20' : ''}
                ${!isActive && !isComplete ? 'bg-gray-800' : ''}
              `}>
                {isComplete ? '✓' : s.icon}
              </div>
              <div className="mt-2 text-xs font-bold whitespace-nowrap">
                {s.label}
              </div>
            </div>
            
            {i < steps.length - 1 && (
              <div className={`
                flex-1 h-0.5 mx-2 min-w-[40px]
                ${isComplete ? 'bg-green-400' : 'bg-gray-700'}
              `} />
            )}
          </div>
        );
      })}
    </div>
  );
}





