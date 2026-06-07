import {
  Zap,
  Star,
  Heart,
  AlertCircle,
  TrendingUp,
  Coins,
  ShoppingCart,
  Tag,
} from 'lucide-react';
import type { Player, TransferListing } from '@/types';
import { cn } from '@/lib/utils';
import { getPositionLabel, formatCurrency } from '@/utils/helpers';

interface PlayerCardProps {
  player: Player;
  compact?: boolean;
  onClick?: () => void;
  listing?: TransferListing;
  variant?: string;
}

const skillLabels = [
  { key: 'shooting' as const, label: '射门', color: 'from-red-500 to-orange-500' },
  { key: 'passing' as const, label: '传球', color: 'from-blue-500 to-cyan-500' },
  { key: 'defending' as const, label: '防守', color: 'from-emerald-500 to-green-500' },
  { key: 'stamina' as const, label: '体能', color: 'from-yellow-500 to-amber-500' },
];

const positionColors: Record<string, string> = {
  GK: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  CB: 'bg-red-500/20 text-red-400 border-red-500/30',
  LB: 'bg-red-500/20 text-red-400 border-red-500/30',
  RB: 'bg-red-500/20 text-red-400 border-red-500/30',
  CDM: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  CM: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  CAM: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  LM: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  RM: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  ST: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  CF: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  LW: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  RW: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
};

export default function PlayerCard({
  player,
  compact = false,
  onClick,
  listing,
  variant,
}: PlayerCardProps) {
  const isTransfer = variant === 'transfer';
  const avgRating = Math.round(
    (player.skills.shooting + player.skills.passing + player.skills.defending + player.skills.stamina) / 4
  );

  const statusIcon =
    player.injuryStatus === 'out' ? (
      <AlertCircle className="h-4 w-4 text-red-500" />
    ) : player.injuryStatus === 'major' ? (
      <AlertCircle className="h-4 w-4 text-orange-500" />
    ) : player.injuryStatus === 'minor' ? (
      <Heart className="h-4 w-4 text-yellow-500" />
    ) : (
      <Zap className="h-4 w-4 text-emerald-500" />
    );

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={cn(
          'glass-card rounded-lg p-3 cursor-pointer card-3d flex items-center gap-3'
        )}
      >
        <span
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg border text-xs font-bold font-display',
            positionColors[player.position]
          )}
        >
          {player.position}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-display font-semibold text-white text-sm truncate">
            {player.name}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-pitch-200/50">{player.age}岁</span>
            <span className="text-xs text-pitch-200/50">·</span>
            <span className="text-xs text-pitch-200/50">{player.nationality}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {statusIcon}
          <div className="flex items-center gap-0.5">
            <Star className="h-3.5 w-3.5 text-trophy-400 fill-trophy-400" />
            <span className="font-display text-sm font-bold text-trophy-400">
              {player.level}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'glass-card rounded-xl p-4 cursor-pointer card-3d'
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-xl border text-sm font-bold font-display',
              positionColors[player.position]
            )}
          >
            {player.position}
          </span>
          <div>
            <p className="font-display font-bold text-white">{player.name}</p>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-pitch-200/50">
              <span>{getPositionLabel(player.position)}</span>
              <span>·</span>
              <span>{player.age}岁</span>
              <span>·</span>
              <span>{player.nationality}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {statusIcon}
          <div className="flex items-center gap-1 bg-trophy-500/10 rounded-lg px-2 py-1">
            <Star className="h-3.5 w-3.5 text-trophy-400 fill-trophy-400" />
            <span className="font-display text-sm font-bold text-trophy-400">
              Lv.{player.level}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="h-4 w-4 text-emerald-400" />
          <span className="text-sm font-semibold text-emerald-400 font-display">
            {avgRating}
          </span>
          <span className="text-xs text-pitch-200/40">综合评分</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Coins className="h-4 w-4 text-trophy-400" />
          <span className="text-sm font-semibold text-trophy-400 font-display">
            {formatCurrency(player.value)}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {skillLabels.map(({ key, label, color }) => (
          <div key={key} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-pitch-200/60">{label}</span>
              <span className="font-display font-semibold text-white">
                {player.skills[key]}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-pitch-800/80 overflow-hidden">
              <div
                className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-500', color)}
                style={{ width: `${player.skills[key]}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-trophy-500/10">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-pitch-200/40">状态</span>
            <div className="flex items-center gap-1">
              <Heart className="h-3 w-3 text-emerald-400 fill-emerald-400" />
              <span className="text-pitch-100/70">{player.form}/100</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-pitch-200/40">士气</span>
            <span className="text-pitch-100/70">{player.morale}/100</span>
          </div>
        </div>
      </div>

      {isTransfer && listing && (
        <div className="mt-3 pt-3 border-t border-trophy-500/10 bg-gradient-to-r from-trophy-500/5 to-transparent -mx-4 -mb-4 px-4 py-3 rounded-b-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-trophy-400" />
              <span className="text-xs text-pitch-200/60">挂牌价</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShoppingCart className="h-4 w-4 text-trophy-400" />
              <span className="font-display font-bold text-trophy-400 glow-number">
                {formatCurrency(listing.askingPrice)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
