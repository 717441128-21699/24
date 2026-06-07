import { Match, Club } from '@/types';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/store';
import ClubBadge from './ClubBadge';
import { Sun, Cloud, CloudRain, CloudLightning, Snowflake, Radio, Clock } from 'lucide-react';
import { getWeatherLabel } from '@/utils/helpers';

interface MatchMiniCardProps {
  match: Match;
  clubs?: Record<string, Club>;
  homeClub?: Club;
  awayClub?: Club;
  className?: string;
  onClick?: () => void;
}

const WeatherIcon: Record<string, typeof Sun> = {
  sunny: Sun,
  cloudy: Cloud,
  rainy: CloudRain,
  stormy: CloudLightning,
  snowy: Snowflake,
};

const statusColor = {
  scheduled: 'text-trophy-400 border-trophy-500/30 bg-trophy-500/10',
  live: 'text-red-400 border-red-500/50 bg-red-500/10',
  finished: 'text-gray-400 border-gray-500/30 bg-gray-500/10',
};

const statusLabel = {
  scheduled: '即将开始',
  live: '直播中',
  finished: '已结束',
};

export default function MatchMiniCard({
  match,
  clubs,
  homeClub: homeClubProp,
  awayClub: awayClubProp,
  className,
  onClick,
}: MatchMiniCardProps) {
  const storeClubs = useGameStore((s) => s.clubs);
  const effectiveClubs = clubs || storeClubs;
  const hClub = homeClubProp || effectiveClubs[match.homeClubId];
  const aClub = awayClubProp || effectiveClubs[match.awayClubId];
  const WeatherI = WeatherIcon[match.weather];

  return (
    <div
      onClick={onClick}
      className={cn(
        'glass-card rounded-xl p-4 card-3d select-none',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={cn(
          'text-xs px-2 py-0.5 rounded-full border font-medium flex items-center gap-1',
          statusColor[match.status]
        )}>
          {match.status === 'live' && <Radio className="w-3 h-3 animate-pulse" />}
          {match.status === 'scheduled' && <Clock className="w-3 h-3" />}
          {statusLabel[match.status]}
        </span>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          {WeatherI && <WeatherI className="w-4 h-4" />}
          <span>{getWeatherLabel(match.weather)}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
          <ClubBadge club={hClub} size="md" />
          <span className="text-sm font-medium text-gray-200 truncate max-w-full">{hClub?.name}</span>
        </div>

        <div className="flex flex-col items-center px-3">
          {match.status === 'scheduled' ? (
            <span className="font-display text-lg font-bold text-gray-400">VS</span>
          ) : (
            <span className="font-display text-2xl font-bold text-white glow-number">
              <span className={cn(match.status === 'live' && 'text-red-400')}>{match.homeScore}</span>
              <span className="text-gray-500 mx-1">-</span>
              <span className={cn(match.status === 'live' && 'text-red-400')}>{match.awayScore}</span>
            </span>
          )}
          {match.status === 'live' && (
            <span className="text-xs text-red-400 font-medium flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {match.minute}'
            </span>
          )}
        </div>

        <div className="flex-1 flex flex-col items-center gap-1 min-w-0">
          <ClubBadge club={aClub} size="md" />
          <span className="text-sm font-medium text-gray-200 truncate max-w-full">{aClub?.name}</span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/5 text-center">
        <span className="text-xs text-gray-500">第 {match.round} 轮</span>
      </div>
    </div>
  );
}
