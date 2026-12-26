import React from 'react';
import { cn } from '../../lib/utils';

export interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  badgeText?: string;
  badgeType?: 'success' | 'warning' | 'error' | 'neutral' | 'info';
  icon?: React.ReactNode;
  trendText?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  subtitle,
  badgeText,
  badgeType = 'neutral',
  icon,
  trendText,
  trendDirection,
  className = ''
}) => {
  const badgeClasses = {
    success: 'bg-emerald-50 text-[#059669] border-emerald-200/80',
    warning: 'bg-amber-50 text-[#D97706] border-amber-200/80',
    error: 'bg-rose-50 text-[#E11D48] border-rose-200/80',
    info: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200'
  }[badgeType];

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between transition-shadow hover:shadow-md',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            {title}
          </span>
          <div className="flex items-baseline gap-1.5 mt-2 flex-wrap">
            <span className="text-2xl lg:text-3xl font-extrabold text-[#1E1B4B] font-sans tracking-tight tabular-nums">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-semibold text-slate-500">{unit}</span>
            )}
          </div>
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>

      {(subtitle || badgeText || trendText) && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
          {subtitle && <span className="text-slate-600 truncate">{subtitle}</span>}
          {trendText && (
            <span
              className={cn(
                'inline-flex items-center gap-1 font-bold shrink-0',
                trendDirection === 'down'
                  ? 'text-[#059669]'
                  : trendDirection === 'up'
                  ? 'text-[#E11D48]'
                  : 'text-slate-600'
              )}
            >
              {trendDirection === 'down' && '↓'}
              {trendDirection === 'up' && '↑'}
              {trendText}
            </span>
          )}
          {badgeText && (
            <span
              className={cn(
                'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ml-auto shrink-0',
                badgeClasses
              )}
            >
              {badgeText}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
