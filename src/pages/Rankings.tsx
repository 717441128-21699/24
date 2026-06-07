import { useState, useMemo } from 'react';
import { useGameStore } from '@/store';
import { Club, RankingCategory, Player, Facility } from '@/types';
import {
  Trophy,
  Wallet,
  Users,
  Sparkles,
  X,
  Building2,
  Dumbbell,
  GraduationCap,
  Calendar,
  MapPin,
  Star,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const CATEGORIES: Array<{ id: RankingCategory; label: string; icon: typeof Trophy; color: string; accent: string }> = [
  { id: 'points', label: '联赛积分', icon: Trophy, color: 'text-amber-400', accent: 'from-amber-500 to-yellow-600' },
  { id: 'assets', label: '总资产', icon: Wallet, color: 'text-emerald-400', accent: 'from-emerald-500 to-green-600' },
  { id: 'popularity', label: '球队人气', icon: Users, color: 'text-sky-400', accent: 'from-sky-500 to-blue-600' },
  { id: 'youth', label: '青训产出', icon: Sparkles, color: 'text-purple-400', accent: 'from-purple-500 to-fuchsia-600' },
];

function ClubBadge({ club, size = 40 }: { club: Club; size?: number }) {
  const initial = club.name.charAt(0);
  return (
    <div
      className="rounded-xl flex items-center justify-center font-display font-bold text-white shadow-lg"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${club.primaryColor} 0%, ${club.secondaryColor} 100%)`,
        fontSize: size * 0.45,
        boxShadow: `0 0 12px ${club.primaryColor}66`,
      }}
    >
      {initial}
    </div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  const styles: Record<number, string> = {
    1: 'bg-gradient-to-br from-yellow-300 to-amber-500 text-amber-900 shadow-[0_0_16px_rgba(251,191,36,0.6)]',
    2: 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800 shadow-[0_0_12px_rgba(148,163,184,0.5)]',
    3: 'bg-gradient-to-br from-orange-400 to-orange-700 text-orange-50 shadow-[0_0_12px_rgba(251,146,60,0.5)]',
  };
  const style = styles[rank] || 'bg-slate-700 text-slate-300';
  return (
    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-lg', style)}>
      #{rank}
    </div>
  );
}

function PlayerAvatar({ player }: { player: Player }) {
  const colors = ['#1e3a8a', '#dc2626', '#0f172a', '#0369a1', '#374151', '#059669'];
  const color = colors[parseInt(player.id.slice(-2), 36) % colors.length];
  const initial = player.name.charAt(0);
  return (
    <div
      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-display font-bold text-sm border-2 border-slate-700"
      style={{ background: color }}
    >
      {initial}
    </div>
  );
}

function FacilityLevels({ facilities }: { facilities: Facility[] }) {
  const items = [
    { type: 'stadium' as const, icon: Building2, color: 'text-amber-400', label: '球场' },
    { type: 'trainingGround' as const, icon: Dumbbell, color: 'text-sky-400', label: '训练营' },
    { type: 'youthAcademy' as const, icon: GraduationCap, color: 'text-purple-400', label: '青训营' },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((it) => {
        const f = facilities.find((x) => x.type === it.type);
        return (
          <div key={it.type} className="bg-slate-800/50 rounded-lg p-3 text-center">
            <it.icon size={18} className={cn(it.color, 'mx-auto mb-1')} />
            <div className="text-xs text-slate-400">{it.label}</div>
            <div className={cn('font-display font-bold', it.color)}>Lv.{f?.level || 0}</div>
          </div>
        );
      })}
    </div>
  );
}

function ClubDetailPanel({ club, onClose }: { club: Club; onClose: () => void }) {
  const playersObj = useGameStore((s) => s.players);
  const facilitiesObj = useGameStore((s) => s.facilities);
  const getClubPlayers = useGameStore((s) => s.getClubPlayers);
  const getClubFacilities = useGameStore((s) => s.getClubFacilities);

  const players = useMemo(() => getClubPlayers(club.id).slice(0, 6), [getClubPlayers, club.id, playersObj]);
  const facilities = useMemo(() => getClubFacilities(club.id), [getClubFacilities, club.id, facilitiesObj]);

  return (
    <div className="fixed inset-y-0 right-0 w-[420px] bg-slate-900/95 backdrop-blur-xl border-l border-slate-700 z-50 flex flex-col shadow-2xl animate-in slide-in-from-right">
      <div className="p-5 border-b border-slate-700 flex items-start justify-between">
        <div className="flex items-center gap-4">
          <ClubBadge club={club} size={64} />
          <div>
            <h2 className="text-xl font-display font-bold text-white">{club.name}</h2>
            <div className="text-sm text-slate-400">{club.stadiumName}</div>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
            <Building2 size={14} /> 俱乐部信息
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-800/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <Calendar size={12} /> 成立年份
              </div>
              <div className="text-white font-display font-bold text-lg">{club.foundedYear}</div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <MapPin size={12} /> 主场
              </div>
              <div className="text-white font-semibold text-sm truncate">{club.stadiumName}</div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <Star size={12} /> 声望
              </div>
              <div className="text-amber-400 font-display font-bold text-lg">{club.reputation}</div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <Users size={12} /> 球迷数
              </div>
              <div className="text-sky-400 font-display font-bold text-lg">{club.fans.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
            <Users size={14} /> 球队阵容
          </h3>
          <div className="flex flex-wrap gap-3">
            {players.map((p) => (
              <div key={p.id} className="text-center group cursor-pointer">
                <PlayerAvatar player={p} />
                <div className="text-xs text-slate-400 mt-1.5 max-w-[48px] truncate group-hover:text-white transition-colors">
                  {p.name}
                </div>
                <div className="text-[10px] text-slate-500">{p.position}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
            <Building2 size={14} /> 设施概览
          </h3>
          <FacilityLevels facilities={facilities} />
        </div>
      </div>
    </div>
  );
}

export default function Rankings() {
  const [category, setCategory] = useState<RankingCategory>('points');
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);

  const clubs = useGameStore((s) => s.clubs);
  const leagues = useGameStore((s) => s.leagues);

  const rankedList = useMemo(() => {
    const league = Object.values(leagues)[0];
    const list = Object.values(clubs).map((club) => {
      let value = 0;
      switch (category) {
        case 'points':
          value = league?.standings.find((s) => s.clubId === club.id)?.points || 0;
          break;
        case 'assets':
          value = club.totalAssets;
          break;
        case 'popularity':
          value = club.popularity;
          break;
        case 'youth':
          value = club.youthOutput;
          break;
      }
      return { club, value };
    });
    list.sort((a, b) => b.value - a.value);
    return list;
  }, [clubs, leagues, category]);

  const maxValue = rankedList[0]?.value || 1;
  const catCfg = CATEGORIES.find((c) => c.id === category)!;

  const formatValue = (v: number) => {
    if (category === 'assets') return `€ ${(v / 1000000).toFixed(1)}M`;
    if (category === 'popularity' || category === 'youth') return v.toString();
    return `${v} 分`;
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3">
            <Trophy className="text-amber-400" size={28} />
            <h1 className="text-2xl font-display font-bold text-white">全服排行榜</h1>
          </div>
          <p className="text-slate-400 text-sm mt-1">各维度俱乐部实力排名</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 bg-slate-800/40 p-1.5 rounded-xl">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={cn(
              'flex flex-col items-center gap-1 px-3 py-3 rounded-lg font-medium text-sm transition-all',
              category === c.id
                ? 'bg-slate-700 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            )}
          >
            <c.icon size={18} className={category === c.id ? c.color : ''} />
            {c.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {rankedList.map((item, idx) => {
          const rank = idx + 1;
          const pct = (item.value / maxValue) * 100;
          return (
            <button
              key={item.club.id}
              onClick={() => setSelectedClub(item.club)}
              className={cn(
                'w-full glass-card rounded-2xl p-4 flex items-center gap-4 text-left card-3d',
                rank === 1 && 'border-amber-500/40',
                rank === 2 && 'border-slate-400/30',
                rank === 3 && 'border-orange-500/30'
              )}
            >
              <RankBadge rank={rank} />
              <ClubBadge club={item.club} size={48} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="text-white font-display font-bold text-lg truncate">{item.club.name}</div>
                  <div className="flex items-center gap-2 pl-3">
                    <span className={cn('text-2xl font-display font-bold glow-number ticker-value', catCfg.color)}>
                      {formatValue(item.value)}
                    </span>
                    <ChevronRight size={18} className="text-slate-500" />
                  </div>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full bg-gradient-to-r', catCfg.accent)}
                    style={{ width: pct + '%' }}
                  />
                </div>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Star size={10} className="text-amber-400" />
                    声望 {item.club.reputation}
                  </span>
                  <span>·</span>
                  <span>球迷 {item.club.fans.toLocaleString()}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selectedClub && (
        <>
          <div
            className="fixed inset-0 bg-black/60 z-40"
            onClick={() => setSelectedClub(null)}
          />
          <ClubDetailPanel club={selectedClub} onClose={() => setSelectedClub(null)} />
        </>
      )}
    </div>
  );
}
