'use client';

import React, { ReactNode } from 'react';

interface ModuleCardProps {
  title: string;
  subtitle: string;
  icon: string;
  children: ReactNode;
  className?: string; // Allow custom classes
}

export function ModuleCard({ title, subtitle, icon, children, className = '' }: ModuleCardProps) {
  return (
    <div className={`
      h-fit w-full p-6 
      bg-surface backdrop-blur-md 
      border border-border-base 
      rounded-xl shadow-lg 
      transition-all duration-300 
      group
      hover:border-primary/50 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]
      pointer-events-auto
      ${className}
    `}>
      
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-border-base/50 pb-4 mb-4 shrink-0">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-lg bg-black/20 border border-white/5 group-hover:border-primary/30 transition-colors">
            <span className="text-2xl text-primary drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]">
              {icon}
            </span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-text-main tracking-tight group-hover:text-primary transition-colors">
              {title}
            </h2>
            <p className="text-[10px] text-text-muted font-mono uppercase tracking-wider">
              {subtitle}
            </p>
          </div>
        </div>
      </div>
      
      {/* CONTENT */}
      <div className="text-text-muted">
        {children}
      </div>
    </div>
  );
}

