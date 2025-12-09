'use client';

import Link from 'next/link';
import { useState } from 'react';
import { HelpCircle } from 'lucide-react';

export function HelpTooltip({ content, learnMoreUrl }: { content: string; learnMoreUrl?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="inline-flex items-center justify-center w-4 h-4 text-text-muted hover:text-text-main"
        aria-label="Help"
      >
        <HelpCircle className="w-4 h-4" />
      </button>
      {open && (
        <div className="absolute z-50 mt-2 min-w-[200px] max-w-xs px-3 py-2 rounded-lg bg-surface/90 border border-border-base shadow-lg text-xs text-text-main">
          <p className="leading-snug">{content}</p>
          {learnMoreUrl && (
            <Link href={learnMoreUrl} className="text-primary text-[11px] font-bold mt-1 inline-block">
              Learn more →
            </Link>
          )}
        </div>
      )}
    </span>
  );
}


