import { useMemo, useState } from 'react';
import { Trophy, X, Calendar, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/store';
import type { Club, LeagueStanding } from '@/types';
import ClubBadge from '@/components/ClubBadge';
import MatchMiniCard from '@/components/MatchMiniCard';

interface ClubDetailModalProps {
  club: Club;
  standing: LeagueStanding;
  onClose: () => void;
}

function ClubDetailModal({ club, standing, onClose }: ClubDetailModalProps) {
  const playersObj = useGameStore((s) => s.players);
  const matchesObj = useGameStore((s) => s.matches);
  const getClubPlayers = useGameStore((s) => s.getClubPlayers);
  const getClubMatches = useGameStore((s) => s.getClubMatches);

  const players = useMemo(() => getClubPlayers(club.id), [getClubPlayers, club.id, playersObj]);
  const matches = useMemo(() => getClubMatches(club.id), [getClubMatches, club.id, matchesObj]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative glass-card rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-card-border">
          <div className="flex items-center gap-3">
            <ClubBadge club={club} size="lg" />
            <div>
              <h3 className="font-display text-xl font-bold text-white">{club.name}</h3>
              <p className="text-sm text-gray-400">成立于 {club.foundedYear} · {club.stadiumName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-card text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="glass-card rounded-lg p-3 text-center">
              <div className="font-display text-2xl font-bold text-trophy-400">{standing.points}</div>
              <div className="text-xs text-gray-400">积分</div>
            </div>
            <div className="glass-card rounded-lg p-3 text-center">
              <div className="font-display text-2xl font-bold text-white">{standing.played}</div>
              <div className="text-xs text-gray-400">场次</div>
            </div>
            <div className="glass-card rounded-lg p-3 text-center">
              <div className="font-display text-2xl font-bold text-green-400">{standing.won}</div>
              <div className="text-xs text-gray-400">胜</div>
            </div>
            <div className="glass-card rounded-lg p-3 text-center">
              <div className="font-display text-2xl font-bold text-blue-400">{standing.goalsFor}-{standing.goalsAgainst}</div>
              <div className="text-xs text-gray-400">进/失球</div>
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-white mb-2">球队阵容 ({players.length})</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {players.slice(0, 9).map((p) => (
                <div key={p.id} className="flex items-center gap-2 p-2 rounded-lg bg-card/50">
                  <span className="w-6 h-6 rounded-full bg-trophy-500/20 text-trophy-400 text-xs font-bold flex items-center justify-center">
                    {p.number}
                  </span>
                  <span className="text-sm text-gray-200 truncate">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-white mb-2">近期比赛</h4>
            <div className="space-y-2">
              {matches.slice(0, 3).map((m) => (
                <MatchMiniCard key={m.id} match={m} className="!p-3" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const FormBadge = ({ result }: { result: 'W' | 'D' | 'L' }) => {
  const styles = {
    W: 'bg-green-500/20 text-green-400 border-green-500/40',
    D: 'bg-gray-500/20 text-gray-300 border-gray-500/40',
    L: 'bg-red-500/20 text-red-400 border-red-500/40',
  }[result];
  const icon = result === 'W' ? <TrendingUp className="w-3 h-3" /> : result === 'L' ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />;
  return (
    <span className={cn('w-6 h-6 rounded flex items-center justify-center border text-xs font-bold', styles)}>
      {icon}
    </span>
  );
};

export default function LeagueTable() {
  const leagues = useGameStore((s) => s.leagues);
  const clubs = useGameStore((s) => s.clubs);
  const matches = useGameStore((s) => s.matches);
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);

  const league = useMemo(() => Object.values(leagues)[0], [leagues]);

  const currentRoundMatches = useMemo(
    () => Object.values(matches).filter((m) => m.round === league?.currentRound),
    [matches, league]
  );

  const nextRoundMatches = useMemo(
    () => Object.values(matches).filter((m) => m.round === (league?.currentRound || 0) + 1),
    [matches, league]
  );

  if (!league) return null;

  const selectedClub = selectedClubId ? clubs[selectedClubId] : null;
  const selectedStanding = selectedClubId ? league.standings.find((s) => s.clubId === selectedClubId) : null;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="w-7 h-7 text-trophy-400" />
              <h1 className="font-display text-3xl font-bold text-white">{league.name}</h1>
            </div>
            <p className="text-gray-400 text-sm">
              {league.season} 赛季 · 第 {league.currentRound} / {league.totalRounds} 轮
            </p>
          </div>
        </div>

        <div className="glass-card rounded-xl overflow-hidden mb-8">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-card-border bg-card/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider w-12">#</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">俱乐部</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">场</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">胜</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">平</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">负</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">进</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">失</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">净</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">分</th>
                  <th className="text-center px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">近5场</th>
                </tr>
              </thead>
              <tbody>
                {league.standings.map((standing, idx) => {
                  const club = clubs[standing.clubId];
                  const gd = standing.goalsFor - standing.goalsAgainst;
                  const isTop4 = idx < 4;
                  const isBottom2 = idx >= league.standings.length - 2;
                  return (
                    <tr
                      key={standing.clubId}
                      onClick={() => setSelectedClubId(standing.clubId)}
                      className={cn(
                        'border-b border-white/5 cursor-pointer transition-colors hover:bg-trophy-500/5',
                        isTop4 && 'bg-trophy-500/5',
                        isBottom2 && 'bg-red-500/5'
                      )}
                    >
                      <td className="px-4 py-3">
                        <span className={cn(
                          'w-7 h-7 rounded-full flex items-center justify-center font-display font-bold text-sm',
                          isTop4 && 'bg-trophy-500/20 text-trophy-400',
                          isBottom2 && 'bg-red-500/20 text-red-400',
                          !isTop4 && !isBottom2 && 'bg-card text-gray-300'
                        )}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ClubBadge club={club} size="sm" />
                          <span className="font-medium text-white">{club?.name}</span>
                        </div>
                      </td>
                      <td className="text-center px-3 py-3 text-sm text-gray-300 tabular-nums">{standing.played}</td>
                      <td className="text-center px-3 py-3 text-sm text-green-400 tabular-nums">{standing.won}</td>
                      <td className="text-center px-3 py-3 text-sm text-gray-400 tabular-nums">{standing.drawn}</td>
                      <td className="text-center px-3 py-3 text-sm text-red-400 tabular-nums">{standing.lost}</td>
                      <td className="text-center px-3 py-3 text-sm text-gray-300 tabular-nums">{standing.goalsFor}</td>
                      <td className="text-center px-3 py-3 text-sm text-gray-300 tabular-nums">{standing.goalsAgainst}</td>
                      <td className={cn(
                        'text-center px-3 py-3 text-sm tabular-nums font-semibold',
                        gd > 0 ? 'text-green-400' : gd < 0 ? 'text-red-400' : 'text-gray-400'
                      )}>
                        {gd > 0 ? `+${gd}` : gd}
                      </td>
                      <td className="text-center px-3 py-3">
                        <span className="font-display font-bold text-lg text-trophy-400 tabular-nums">{standing.points}</span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-center gap-1">
                          {standing.form.map((r, i) => (
                            <FormBadge key={i} result={r} />
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-4 px-5 py-3 border-t border-card-border bg-card/30 text-xs text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-trophy-500/30" /> 欧冠区
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-red-500/30" /> 降级区
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-trophy-400" />
              <h2 className="font-display text-xl font-bold text-white">第 {league.currentRound} 轮（当前）</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentRoundMatches.length === 0 ? (
                <p className="text-gray-500 col-span-full">暂无比赛</p>
              ) : (
                currentRoundMatches.map((m) => <MatchMiniCard key={m.id} match={m} />)
              )}
            </div>
          </div>

          {nextRoundMatches.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <h2 className="font-display text-xl font-bold text-white">第 {league.currentRound + 1} 轮（下一轮）</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {nextRoundMatches.map((m) => <MatchMiniCard key={m.id} match={m} />)}
              </div>
            </div>
          )}
        </div>

        {selectedClub && selectedStanding && (
          <ClubDetailModal
            club={selectedClub}
            standing={selectedStanding}
            onClose={() => setSelectedClubId(null)}
          />
        )}
      </div>
    </div>
  );
}
