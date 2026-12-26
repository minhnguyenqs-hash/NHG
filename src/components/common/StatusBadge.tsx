import React from 'react';
import { cn } from '../../lib/utils';

export interface StatusBadgeProps {
  status: string;
  variant?: 'success' | 'warning' | 'error' | 'neutral' | 'indigo';
  pulse?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  variant = 'neutral',
  pulse = false,
  className = ''
}) => {
  const styles = {
    success: 'bg-emerald-50 text-[#059669] border-emerald-200/80',
    warning: 'bg-amber-50 text-[#D97706] border-amber-200/80',
    error: 'bg-rose-50 text-[#E11D48] border-rose-200/80',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/80'
  }[variant];

  const dotColors = {
    success: 'bg-[#059669]',
    warning: 'bg-[#D97706]',
    error: 'bg-[#E11D48]',
    neutral: 'bg-slate-400',
    indigo: 'bg-indigo-600'
  }[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        styles,
        className
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          dotColors,
          pulse && 'animate-pulse'
        )}
      />
      <span>{status}</span>
    </span>
  );
};
