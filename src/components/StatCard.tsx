import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';

interface StatCardProps {
  icon: LucideIcon | ComponentType<any>;
  label: string;
  value: string | number;
  subText?: string;
  iconColor?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  className?: string;
}

export default function StatCard({
  icon: Icon,
  label,
  value,
  subText,
  iconColor = 'text-trophy-500',
  trend,
  trendValue,
  className,
}: StatCardProps) {
  return (
    <div className={cn('glass-card rounded-xl p-5 card-3d', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-400 mb-1">{label}</p>
          <p className={cn('text-2xl font-bold font-display text-white glow-number')}>
            {value}
          </p>
          {subText && <p className="text-xs text-gray-500 mt-1">{subText}</p>}
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center bg-card-border/50', iconColor)}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {trend && trendValue && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          <span
            className={cn(
              trend === 'up' && 'text-green-400',
              trend === 'down' && 'text-red-400',
              trend === 'neutral' && 'text-gray-400'
            )}
          >
            {trendValue}
          </span>
          <span className="text-gray-500">较上周</span>
        </div>
      )}
    </div>
  );
}
