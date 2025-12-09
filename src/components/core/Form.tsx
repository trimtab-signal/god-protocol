'use client';

import { ReactNode } from 'react';

/**
 * FORM COMPONENTS
 * 
 * Reusable form elements for module pages.
 * High contrast, accessible design.
 */

interface ButtonProps {
  variant?: 'primary' | 'secondary';
  fullWidth?: boolean;
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export function Button({ 
  variant = 'primary', 
  fullWidth = false,
  children,
  onClick,
  type = 'button',
  disabled = false
}: ButtonProps) {
  const baseClasses = `
    px-4 py-2
    rounded
    text-sm font-bold
    transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-cyan-500
    disabled:opacity-50 disabled:cursor-not-allowed
    hover:scale-105
    hover:shadow-lg
    active:scale-95
    ${fullWidth ? 'w-full' : ''}
  `;
  
  const variantClasses = variant === 'primary'
    ? 'bg-cyan-500 text-black hover:bg-cyan-400 hover:shadow-cyan-500/50'
    : 'bg-transparent border border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 hover:shadow-cyan-500/50';
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses}`}
    >
      {children}
    </button>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
  mono?: boolean;
  valueColor?: string;
}

export function InfoRow({ 
  label, 
  value, 
  mono = false,
  valueColor = 'text-cyan-400'
}: InfoRowProps) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-cyan-500/10">
      <span className="text-cyan-500 text-sm uppercase tracking-wider">
        {label}
      </span>
      <span className={`${mono ? 'font-mono' : ''} ${valueColor}`}>
        {value}
      </span>
    </div>
  );
}

