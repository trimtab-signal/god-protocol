'use client';

import { useState } from 'react';
import { TrimtabButton } from '@/components/core/TrimtabButton';
import { useGossip } from '@/lib/hooks/useGossip';
import { ProgressSteps } from '@/components/xbox/ProgressSteps';
import { SelectFileStep } from '@/components/xbox/SelectFileStep';
import { ValidateStep } from '@/components/xbox/ValidateStep';
import { ReadyStep } from '@/components/xbox/ReadyStep';
import { CloneStep } from '@/components/xbox/CloneStep';
import { VerifyStep } from '@/components/xbox/VerifyStep';
import { CompleteStep } from '@/components/xbox/CompleteStep';
import { ErrorStep } from '@/components/xbox/ErrorStep';
import { SafetyWarning } from '@/components/xbox/SafetyWarning';

type Step = 'select' | 'validate' | 'ready' | 'cloning' | 'verify' | 'complete' | 'error';
type Status = 'idle' | 'validating' | 'cloning' | 'verifying' | 'complete' | 'error';

export default function XboxClonePage() {
  const [step, setStep] = useState<Step>('select');
  const [status, setStatus] = useState<Status>('idle');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [consoleKey, setConsoleKey] = useState('');
  const { broadcast } = useGossip();

  const validateFile = async (file: File) => {
    setStatus('validating');
    // Validation logic will be handled in ValidateStep component
  };

  const startClone = () => {
    setStatus('cloning');
    setProgress(0);
    
    // Simulate cloning progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setStatus('verifying');
          setStep('verify');
          return 100;
        }
        return prev + 1;
      });
    }, 200); // Update every 200ms for smooth progress
  };

  return (
    <div className="h-screen bg-black text-cyan-400 flex flex-col overflow-hidden p-3 sm:p-4">
      {/* Navigation */}
      <TrimtabButton target="back" className="fixed top-3 left-3 z-navigation" />
      
      {/* Main Content - Fixed height, no scroll */}
      <div className="flex-1 flex flex-col min-h-0 pt-10 sm:pt-12 max-w-4xl mx-auto w-full">
        
        {/* Card Container */}
        <div className="flex-1 flex flex-col min-h-0 bg-black/80 border border-cyan-500/30 rounded-lg p-3 sm:p-4">
          
          {/* Header - Fixed */}
          <div className="flex items-center gap-2 mb-2 shrink-0">
            <span className="text-xl">🎮</span>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl font-bold text-cyan-400">Xbox NVME Clone Tool</h1>
              <p className="text-[10px] sm:text-xs text-cyan-500 uppercase tracking-wider">Fix broken HDMI by cloning console key</p>
            </div>
          </div>

          {/* Progress Steps - Fixed */}
          <div className="mb-2 shrink-0">
            <ProgressSteps currentStep={step} />
          </div>
          
          {/* Main Content - Fills remaining space, scrolls internally */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            {step === 'select' && (
              <SelectFileStep
                onFileSelect={(file) => {
                  setSourceFile(file);
                  setStep('validate');
                  validateFile(file);
                }}
              />
            )}
            
            {step === 'validate' && (
              <ValidateStep
                file={sourceFile}
                status={status}
                consoleKey={consoleKey}
                onKeyExtracted={setConsoleKey}
                onContinue={() => setStep('ready')}
                onError={(msg) => {
                  setErrorMessage(msg);
                  setStep('error');
                }}
              />
            )}
            
            {step === 'ready' && (
              <ReadyStep
                consoleKey={consoleKey}
                onStart={() => {
                  setStep('cloning');
                  startClone();
                }}
                onCancel={() => setStep('select')}
              />
            )}
            
            {step === 'cloning' && (
              <CloneStep
                progress={progress}
                status={status}
              />
            )}
            
            {step === 'verify' && (
              <VerifyStep
                onComplete={() => {
                  setStep('complete');
                  broadcast('xbox-clone-success', { timestamp: Date.now() }, 'MEDIUM');
                }}
              />
            )}
            
            {step === 'complete' && (
              <CompleteStep onReset={() => {
                setStep('select');
                setProgress(0);
                setSourceFile(null);
                setConsoleKey('');
                setStatus('idle');
              }} />
            )}
            
            {step === 'error' && (
              <ErrorStep
                message={errorMessage}
                onRetry={() => setStep('select')}
              />
            )}
          </div>
          
          {/* Safety Warning - Fixed at bottom */}
          <div className="mt-2 shrink-0">
            <SafetyWarning />
          </div>
        </div>
      </div>
    </div>
  );
}





