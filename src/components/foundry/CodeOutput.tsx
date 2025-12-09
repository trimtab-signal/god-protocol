'use client';

interface CodeOutputProps {
  code: string;
}

/**
 * Code Output - Column 3
 * 
 * Displays the generated JSX code in a read-only editor.
 */
export function CodeOutput({ code }: CodeOutputProps) {
  return (
    <div className="flex-1 overflow-auto p-4">
      <pre className="
        text-xs font-mono
        text-cyan-400
        bg-black
        p-4 rounded
        border border-cyan-500/30
        overflow-x-auto
        whitespace-pre-wrap
        break-words
      ">
        <code>{code}</code>
      </pre>
    </div>
  );
}

