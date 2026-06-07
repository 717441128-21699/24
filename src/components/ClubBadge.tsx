import { cn } from '@/lib/utils';
import type { Club } from '@/types';

interface ClubBadgeProps {
  club?: Club;
  primaryColor?: string;
  secondaryColor?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'w-10 h-10 text-xs',
  md: 'w-14 h-14 text-sm',
  lg: 'w-20 h-20 text-base',
  xl: 'w-28 h-28 text-lg',
};

export default function ClubBadge({
  club,
  primaryColor,
  secondaryColor,
  name,
  size = 'md',
  showName = false,
  className,
}: ClubBadgeProps) {
  const primary = primaryColor || club?.primaryColor || '#1e3a8a';
  const secondary = secondaryColor || club?.secondaryColor || '#fbbf24';
  const displayName = name || club?.name || 'FC';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'rounded-full flex items-center justify-center font-display font-bold border-4 relative overflow-hidden shadow-lg shrink-0',
          sizeMap[size]
        )}
        style={{
          background: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
          borderColor: secondary,
          boxShadow: `0 0 20px ${primary}40`,
        }}
      >
        <div className="absolute inset-0 rounded-full" style={{
          background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2) 0%, transparent 50%)`
        }} />
        <span className="relative text-white drop-shadow-md">{initials}</span>
      </div>
      {showName && (
        <span className="font-medium text-sm text-gray-200 truncate max-w-[120px]">{displayName}</span>
      )}
    </div>
  );
}
