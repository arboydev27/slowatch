import React from 'react';
import { LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon?: LucideIcon;
  status?: 'healthy' | 'breaching' | 'breached' | 'unknown';
  className?: string;
}

export function MetricCard({ title, value, subtext, icon: Icon, status = 'unknown', className }: MetricCardProps) {
  const statusStyles = {
    healthy: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    breaching: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    breached: 'bg-red-500/10 border-red-500/20 text-red-400',
    unknown: 'bg-slate-800/50 border-slate-700/50 text-slate-400',
  };

  const statusColor = statusStyles[status];

  return (
    <div className={twMerge(
      "relative overflow-hidden rounded-xl border p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
      statusColor,
      className
    )}>
      <div className="flex items-center justify-between">
        <div>
           <p className="text-sm font-medium opacity-80 mb-1 tracking-wide uppercase">{title}</p>
           <h3 className="text-3xl font-bold tracking-tight text-white">{value}</h3>
           {subtext && <p className="text-xs mt-2 opacity-60">{subtext}</p>}
        </div>
        {Icon && (
          <div className={clsx("p-3 rounded-full bg-white/5")}>
             <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  );
}
