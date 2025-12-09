'use client';

import { useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { CheckCircle, XCircle, Copy, ExternalLink, Sparkles } from 'lucide-react';
import { validateModuleCode, generateModuleRoute } from '@/lib/utils/codeValidator';
import { useGossip } from '@/lib/hooks/useGossip';
import { ModuleCard } from '@/components/core/ModuleCard';
import { FractalPage } from '@/components/layout/FractalPage';

export default function ForgePage() {
  const [code, setCode] = useState('');
  const [validation, setValidation] = useState<ReturnType<typeof validateModuleCode> | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'ANALYZING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');
  const { broadcast } = useGossip();

  const debounceRef = useRef<NodeJS.Timeout>();

  const validateCode = useCallback((newCode: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    setIsValidating(true);

    debounceRef.current = setTimeout(() => {
      const result = validateModuleCode(newCode);
      setValidation(result);
      setIsValidating(false);
      setStatus(result.valid ? 'SUCCESS' : 'ERROR');
      setErrorMessage(result.valid ? '' : result.violations.join('\n'));
    }, 500);
  }, []);

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    if (newCode.trim()) {
      setStatus('ANALYZING');
      validateCode(newCode);
    } else {
      setValidation(null);
      setStatus('IDLE');
      setErrorMessage('');
    }
  };

  const handleInstall = () => {
    if (!validation || !validation.valid || !validation.moduleName) return;

    const moduleRoute = generateModuleRoute(validation.moduleName);
    const storageKey = `god-forged-module-${validation.moduleName.toLowerCase()}`;
    localStorage.setItem(storageKey, JSON.stringify({
      code,
      moduleName: validation.moduleName,
      route: moduleRoute,
      createdAt: Date.now(),
      validated: true,
    }));

    broadcast('module-forged', {
      moduleName: validation.moduleName,
      route: moduleRoute,
    }, 'MEDIUM');

    alert(`Module "${validation.moduleName}" installed!\nRoute: ${moduleRoute}`);
    setCode('');
    setValidation(null);
    setStatus('IDLE');
    setErrorMessage('');
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleCopyMasterPrompt = async () => {
    try {
      const response = await fetch('/docs/MASTER_PROMPT.md');
      if (!response.ok) throw new Error('Failed to fetch prompt');
      const promptText = await response.text();
      await navigator.clipboard.writeText(promptText);
      
      const button = document.querySelector('[data-copy-prompt]') as HTMLElement;
      if (button) {
        const originalText = button.textContent;
        button.textContent = '✓ Copied!';
        button.classList.add('bg-green-600');
        setTimeout(() => {
          button.textContent = originalText;
          button.classList.remove('bg-green-600');
        }, 2000);
      }
    } catch (err) {
      console.error('Failed to copy master prompt:', err);
      alert('Failed to copy master prompt. Please check the file exists.');
    }
  };

  return (
    <FractalPage title="NOMAD'S FORGE" subtitle="DECENTRALIZED INTELLIGENCE GENERATOR">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Main forge (2/3) */}
        <div className="lg:col-span-2 flex flex-col space-y-6 min-h-0">
          <ModuleCard title="Blueprint Validator" subtitle="Paste Code Below" icon="🧠">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-primary">Paste Code:</label>
                {code && (
                  <button
                    onClick={handleCopyCode}
                    className="text-[10px] text-text-muted hover:text-primary flex items-center gap-1"
                  >
                    <Copy size={10} /> Copy
                  </button>
                )}
              </div>
              <textarea
                rows={12}
                placeholder="// Paste the LLM-generated React/TypeScript code here..."
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                className="w-full p-3 bg-surface/50 border border-border-base rounded text-text-main font-mono text-sm focus:border-primary focus:outline-none min-h-[260px] resize-none"
              />

              <div className="p-2 bg-secondary/10 border border-secondary/30 rounded flex items-start gap-2">
                <Sparkles className="text-secondary shrink-0" size={14} />
                <div className="text-[11px] text-text-muted leading-tight flex-1">
                  <span className="font-bold text-secondary">Steps: </span>
                  Copy Prompt → LLM → Paste → Validate → Install
                </div>
                <button
                  onClick={handleCopyMasterPrompt}
                  data-copy-prompt
                  className="px-2 py-1 bg-secondary hover:bg-secondary/dim rounded text-[11px] font-bold text-text-main flex items-center gap-1 transition-colors"
                >
                  <Copy size={10} />
                  Copy Prompt
                </button>
              </div>

              {isValidating && (
                <div className="p-2 bg-black/50 border border-primary/30 rounded text-xs text-primary flex items-center gap-2">
                  <div className="animate-spin">⟳</div>
                  <span>Analyzing blueprint…</span>
                </div>
              )}

              {validation && !isValidating && (
                <div className="space-y-2">
                  <div
                    className={`p-2 rounded border flex items-center gap-2 ${
                      validation.valid
                        ? 'bg-success/10 border-success/40 text-success'
                        : 'bg-alert/10 border-alert/40 text-alert'
                    }`}
                  >
                    {validation.valid ? (
                      <>
                        <CheckCircle className="shrink-0" size={16} />
                        <span className="text-xs font-bold">Valid: {validation.moduleName}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="shrink-0" size={16} />
                        <span className="text-xs font-bold">
                          {validation.violations.length} violation(s)
                        </span>
                      </>
                    )}
                  </div>

                  {validation.violations.length > 0 && (
                    <div className="p-2 bg-alert/10 border border-alert/30 rounded max-h-24 overflow-y-auto">
                      <ul className="text-[11px] text-alert space-y-1">
                        {validation.violations.map((v, i) => (
                          <li key={i}>• {v}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {validation.valid && (
                    <button
                      onClick={handleInstall}
                      className="w-full px-3 py-2 bg-primary hover:bg-primary/dim rounded text-xs font-bold text-black flex items-center justify-center gap-1 transition-colors"
                    >
                      <CheckCircle size={14} /> Install Module
                    </button>
                  )}
                </div>
              )}

              {!code && !validation && !isValidating && (
                <div className="p-3 bg-black/40 rounded border border-border-base text-center">
                  <p className="text-xs text-text-muted">Paste code above to validate.</p>
                  <Link
                    href="/docs/master-prompt"
                    className="text-primary hover:underline text-xs inline-flex items-center gap-1 mt-1"
                  >
                    Get Master Prompt <ExternalLink size={10} />
                  </Link>
                </div>
              )}
            </div>
          </ModuleCard>

          <button
            onClick={() => {
              if (status === 'ANALYZING') return;
              if (validation?.valid) {
                handleInstall();
              } else if (code) {
                setStatus('ANALYZING');
                validateCode(code);
              }
            }}
            disabled={status === 'ANALYZING'}
            className={`
              w-full p-4 font-bold rounded-lg transition-all
              ${status === 'ANALYZING' ? 'bg-gray-600 cursor-not-allowed' :
                status === 'SUCCESS' ? 'bg-success shadow-glow-primary' :
                status === 'ERROR' ? 'bg-alert shadow-glow-alert' :
                'bg-primary hover:bg-primary/dim shadow-glow-primary'}
            `}
          >
            {status === 'IDLE' && "⚙️ ASSEMBLE & VERIFY"}
            {status === 'ANALYZING' && "🔍 ANALYZING FOR CONSTITUTIONALITY..."}
            {status === 'SUCCESS' && "✅ BLUEPRINT ACCEPTED! LAUNCHING..."}
            {status === 'ERROR' && "❌ VIOLATION DETECTED! (See Report)"}
          </button>

          {errorMessage && status === 'ERROR' && (
            <div className="p-3 bg-alert/10 border border-alert rounded text-text-main font-mono text-xs">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Guidance (1/3) */}
        <div className="lg:col-span-1 flex flex-col space-y-6 min-h-0">
          <ModuleCard title="Nomad Guidance" subtitle="Master Prompt Retrieval" icon="📖">
            <p className="text-text-muted mb-4">
              Copy the Master Prompt into your LLM. This enforces P2P-only code and synergetic constraints.
            </p>
            <button
              onClick={handleCopyMasterPrompt}
              data-copy-prompt
              className="w-full p-3 bg-secondary hover:bg-secondary/dim rounded-lg font-bold text-text-main shadow-glow-primary transition-colors"
            >
              Copy Master Prompt
            </button>
          </ModuleCard>

          <ModuleCard title="Validation Status" subtitle="Runtime Report" icon="📜">
            <p className="text-text-muted">
              Last check:{' '}
              <span className={status === 'SUCCESS' ? 'text-success' : status === 'ERROR' ? 'text-alert' : 'text-warning'}>
                {status}
              </span>
            </p>
            {validation?.moduleName && (
              <p className="text-xs text-text-muted mt-2">
                Module: <span className="text-text-main font-semibold">{validation.moduleName}</span>
              </p>
            )}
          </ModuleCard>
        </div>
      </div>
    </FractalPage>
  );
}



