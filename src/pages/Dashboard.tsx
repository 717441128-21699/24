import { useMemo } from 'react';
import { useGameStore } from '@/store';
import StatCard from '@/components/StatCard';
import ClubBadge from '@/components/ClubBadge';
import RadarChart from '@/components/RadarChart';
import MatchMiniCard from '@/components/MatchMiniCard';
import {
  Wallet,
  Trophy,
  Building2,
  Heart,
  Users,
  Star,
  TrendingUp,
  Calendar,
} from 'lucide-react';

export default function Dashboard() {
  const currentClubId = useGameStore(s => s.currentClubId);
  const clubs = useGameStore(s => s.clubs);
  const leagues = useGameStore(s => s.leagues);
  const playersById = useGameStore(s => s.players);
  const matchesById = useGameStore(s => s.matches);
  const getClubPlayers = useGameStore(s => s.getClubPlayers);
  const getClubMatches = useGameStore(s => s.getClubMatches);

  const club = clubs[currentClubId];
  const league = useMemo(() => Object.values(leagues)[0], [leagues]);
  const players = useMemo(() => getClubPlayers(currentClubId), [getClubPlayers, currentClubId, playersById]);
  const matches = useMemo(() => getClubMatches(currentClubId), [getClubMatches, currentClubId, matchesById]);

  const leagueStanding = league?.standings.find(s => s.clubId === club?.id);
  const currentRank = leagueStanding
    ? league.standings.findIndex(s => s.clubId === club.id) + 1
    : '-';

  const avgSkills = {
    shooting: Math.round(players.reduce((sum, p) => sum + p.skills.shooting, 0) / (players.length || 1)),
    passing: Math.round(players.reduce((sum, p) => sum + p.skills.passing, 0) / (players.length || 1)),
    defending: Math.round(players.reduce((sum, p) => sum + p.skills.defending, 0) / (players.length || 1)),
    stamina: Math.round(players.reduce((sum, p) => sum + p.skills.stamina, 0) / (players.length || 1)),
  };

  const topPerformers = [...players]
    .sort((a, b) => {
      const avgA = (a.skills.shooting + a.skills.passing + a.skills.defending + a.skills.stamina) / 4;
      const avgB = (b.skills.shooting + b.skills.passing + b.skills.defending + b.skills.stamina) / 4;
      return avgB - avgA;
    })
    .slice(0, 5)
    .map(p => ({
      ...p,
      rating: Math.round((p.skills.shooting + p.skills.passing + p.skills.defending + p.skills.stamina) / 4 + p.level * 2),
    }));

  const recentMatches = matches.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">主控制台</h1>
          <p className="text-sm text-gray-400 mt-1">欢迎回来，查看您俱乐部的最新状态</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Wallet}
          label="可用资金"
          value={`€${(club?.funds / 10000).toFixed(0)}万`}
          subText={`总资产 €${((club?.totalAssets || 0) / 10000).toFixed(0)}万`}
          iconColor="text-green-400"
          trend="up"
          trendValue="+2.3%"
        />
        <StatCard
          icon={Trophy}
          label="联赛排名"
          value={`第${currentRank}名`}
          subText={`${leagueStanding?.points || 0} 积分 · ${league?.standings.length || 0} 支球队`}
          iconColor="text-trophy-500"
          trend="neutral"
          trendValue="持平"
        />
        <StatCard
          icon={Building2}
          label="总资产"
          value={`€${((club?.totalAssets || 0) / 1000000).toFixed(1)}M`}
          subText={`球场容量 ${players.length} 名球员`}
          iconColor="text-blue-400"
          trend="up"
          trendValue="+5.1%"
        />
        <StatCard
          icon={Heart}
          label="球队人气"
          value={club?.popularity || 0}
          subText={`球迷 ${((club?.fans || 0) / 10000).toFixed(1)}万`}
          iconColor="text-pink-400"
          trend="up"
          trendValue="+12%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Users className="w-5 h-5 text-trophy-500" />
            <h2 className="text-lg font-display font-bold text-white">俱乐部信息</h2>
          </div>

          <div className="flex gap-5">
            {club && (
              <ClubBadge
                primaryColor={club.primaryColor}
                secondaryColor={club.secondaryColor}
                name={club.name}
                size="xl"
              />
            )}
            <div className="flex-1 space-y-3">
              <div>
                <h3 className="text-xl font-bold text-white font-display">{club?.name}</h3>
                <p className="text-sm text-gray-400">成立于 {club?.foundedYear} 年</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500 text-xs">主场</p>
                  <p className="text-white">{club?.stadiumName}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">联赛</p>
                  <p className="text-white">{league?.name}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">球队声望</p>
                  <div className="flex items-center gap-1">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(i => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i <= Math.ceil((club?.reputation || 0) / 20)
                              ? 'text-trophy-500 fill-trophy-500'
                              : 'text-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">球员数量</p>
                  <p className="text-white">{players.length} 人</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-card-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">董事会满意度</span>
              <span className="text-sm font-bold text-trophy-400">{club?.boardSatisfaction}%</span>
            </div>
            <div className="h-2.5 bg-card-border rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-trophy-600 to-trophy-400 rounded-full transition-all"
                style={{ width: `${club?.boardSatisfaction || 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-trophy-500" />
            <h2 className="text-lg font-display font-bold text-white">球队平均技能</h2>
          </div>
          <div className="flex justify-center">
            <RadarChart data={avgSkills} size={260} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-trophy-500" />
              <h2 className="text-lg font-display font-bold text-white">最近比赛</h2>
            </div>
          </div>
          <div className="space-y-3">
            {recentMatches.length === 0 ? (
              <p className="text-center text-gray-500 py-8">暂无比赛记录</p>
            ) : (
              recentMatches.map(match => (
                <MatchMiniCard
                  key={match.id}
                  match={match}
                  homeClub={useGameStore.getState().clubs[match.homeClubId]}
                  awayClub={useGameStore.getState().clubs[match.awayClubId]}
                />
              ))
            )}
          </div>
        </div>

        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-5 h-5 text-trophy-500" />
            <h2 className="text-lg font-display font-bold text-white">本周焦点球员 Top5</h2>
          </div>
          <div className="space-y-2">
            {topPerformers.map((player, idx) => (
              <div
                key={player.id}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-card-hover transition-colors"
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-sm ${
                    idx === 0
                      ? 'bg-trophy-500 text-black'
                      : idx === 1
                      ? 'bg-gray-400 text-black'
                      : idx === 2
                      ? 'bg-amber-700 text-white'
                      : 'bg-card-border text-gray-400'
                  }`}
                >
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{player.name}</p>
                  <p className="text-xs text-gray-500">
                    {player.position} · {player.age}岁
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-display font-bold text-trophy-400 glow-number">
                    {player.rating}
                  </p>
                  <p className="text-[10px] text-gray-500">综合评分</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
