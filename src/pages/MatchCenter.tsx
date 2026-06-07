import { useEffect, useMemo, useState } from 'react';
import {
  Play, X, Trophy, Clock, Cloud, CloudRain, CloudLightning, Snowflake, Sun,
  CircleDot, Square, AlertTriangle, UserPlus, Target, Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/store';
import { getMatchEventTypeLabel, getWeatherLabel } from '@/utils/helpers';
import type { Match, MatchEventType, Weather } from '@/types';
import MatchMiniCard from '@/components/MatchMiniCard';
import ClubBadge from '@/components/ClubBadge';

type TabType = 'live' | 'finished' | 'scheduled';

const WeatherIcon = ({ weather, className }: { weather: Weather; className?: string }) => {
  const cls = cn('w-5 h-5', className);
  switch (weather) {
    case 'sunny': return <Sun className={cn(cls, 'text-yellow-400')} />;
    case 'cloudy': return <Cloud className={cn(cls, 'text-gray-400')} />;
    case 'rainy': return <CloudRain className={cn(cls, 'text-blue-400')} />;
    case 'stormy': return <CloudLightning className={cn(cls, 'text-purple-400')} />;
    case 'snowy': return <Snowflake className={cn(cls, 'text-cyan-300')} />;
  }
};

const EventIcon = ({ type }: { type: MatchEventType }) => {
  switch (type) {
    case 'goal': return <Target className="w-4 h-4 text-trophy-400" />;
    case 'yellowCard': return <Square className="w-4 h-4 text-yellow-400 fill-yellow-400" />;
    case 'redCard': return <Square className="w-4 h-4 text-red-500 fill-red-500" />;
    case 'injury': return <AlertTriangle className="w-4 h-4 text-orange-400" />;
    case 'substitution': return <UserPlus className="w-4 h-4 text-blue-400" />;
    case 'foul': return <CircleDot className="w-4 h-4 text-gray-400" />;
    default: return <Zap className="w-4 h-4 text-purple-400" />;
  }
};

function FootballPitch() {
  return (
    <div className="pitch-stripes rounded-lg relative w-full h-48 overflow-hidden border border-green-900/50">
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
        <line x1="200" y1="0" x2="200" y2="200" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <circle cx="200" cy="100" r="30" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <circle cx="200" cy="100" r="3" fill="rgba(255,255,255,0.6)" />
        <rect x="0" y="60" width="50" height="80" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <rect x="0" y="80" width="20" height="40" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <circle cx="50" cy="100" r="3" fill="rgba(255,255,255,0.6)" />
        <rect x="350" y="60" width="50" height="80" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <rect x="380" y="80" width="20" height="40" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
        <circle cx="350" cy="100" r="3" fill="rgba(255,255,255,0.6)" />
        <rect x="0" y="0" width="400" height="200" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
      </svg>
    </div>
  );
}

function LiveMatchPanel({ match, onClose }: { match: Match; onClose: () => void }) {
  const homeClub = useGameStore((s) => s.clubs[match.homeClubId]);
  const awayClub = useGameStore((s) => s.clubs[match.awayClubId]);

  const sortedEvents = useMemo(
    () => [...match.events].sort((a, b) => a.minute - b.minute),
    [match.events]
  );

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-md z-50 flex flex-col bg-bg border-l border-card-border shadow-2xl animate-[slideIn_0.3s_ease-out]">
      <div className="flex items-center justify-between p-4 border-b border-card-border">
        <h3 className="font-display text-lg font-bold text-white">实时观战</h3>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-card text-gray-400 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <WeatherIcon weather={match.weather} />
              <span>{getWeatherLabel(match.weather)}</span>
            </div>
            <span className={cn(
              'text-sm px-3 py-1 rounded-full font-display font-bold',
              match.status === 'live' ? 'bg-red-500/20 text-red-400 animate-pulse' :
              match.status === 'finished' ? 'bg-gray-500/20 text-gray-400' :
              'bg-trophy-500/20 text-trophy-400'
            )}>
              {match.status === 'live' ? `${match.minute}'` : match.status === 'finished' ? 'FT' : '即将开始'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col items-center gap-2 flex-1">
              <ClubBadge club={homeClub} size="lg" />
              <span className="font-semibold text-white text-sm">{homeClub?.name}</span>
            </div>
            <div className="px-4">
              <span className="font-display text-4xl font-bold text-white glow-number">
                {match.homeScore} - {match.awayScore}
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 flex-1">
              <ClubBadge club={awayClub} size="lg" />
              <span className="font-semibold text-white text-sm">{awayClub?.name}</span>
            </div>
          </div>
        </div>

        <FootballPitch />

        <div className="glass-card rounded-xl p-4">
          <h4 className="font-display font-semibold text-white mb-3">实时数据</h4>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>{match.possessionHome}%</span>
                <span>控球率</span>
                <span>{match.possessionAway}%</span>
              </div>
              <div className="h-2 bg-card-border rounded-full overflow-hidden flex">
                <div className="bg-blue-500 h-full" style={{ width: `${match.possessionHome}%` }} />
                <div className="bg-red-500 h-full flex-1" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="font-display text-xl font-bold text-white">{match.shotsHome}</div>
                <div className="text-xs text-gray-400">射门</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-white">{match.shotsAway}</div>
                <div className="text-xs text-gray-400">射门</div>
              </div>
              <div />
              <div>
                <div className="font-display text-xl font-bold text-white">{match.foulsHome}</div>
                <div className="text-xs text-gray-400">犯规</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-white">{match.foulsAway}</div>
                <div className="text-xs text-gray-400">犯规</div>
              </div>
              <div />
              <div className="flex items-center justify-center gap-1">
                <span className="text-yellow-400">{match.yellowHome}</span>
                <Square className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span className="text-red-500 ml-1">{match.redHome}</span>
                <Square className="w-3 h-3 fill-red-500 text-red-500" />
              </div>
              <div className="text-xs text-gray-400">红黄牌</div>
              <div className="flex items-center justify-center gap-1">
                <span className="text-yellow-400">{match.yellowAway}</span>
                <Square className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span className="text-red-500 ml-1">{match.redAway}</span>
                <Square className="w-3 h-3 fill-red-500 text-red-500" />
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4">
          <h4 className="font-display font-semibold text-white mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-trophy-400" />
            事件时间线
          </h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {sortedEvents.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">暂无事件</p>
            ) : (
              sortedEvents.map((e) => {
                const isHome = e.clubId === match.homeClubId;
                const club = e.clubId ? useGameStore.getState().clubs[e.clubId] : null;
                return (
                  <div
                    key={e.id}
                    className={cn(
                      'flex items-center gap-3 p-2 rounded-lg text-sm',
                      e.type === 'goal' && 'bg-trophy-500/10 border border-trophy-500/30',
                      e.type === 'redCard' && 'bg-red-500/10 border border-red-500/30',
                      e.type === 'yellowCard' && 'bg-yellow-500/10 border border-yellow-500/20'
                    )}
                  >
                    <span className="font-display font-bold text-trophy-400 w-10 shrink-0">{e.minute}'</span>
                    <EventIcon type={e.type} />
                    <div className="flex-1 min-w-0">
                      <div className="text-white truncate">
                        {e.type === 'goal' && <Trophy className="w-3.5 h-3.5 inline mr-1 text-trophy-400" />}
                        {e.playerName || getMatchEventTypeLabel(e.type)}
                      </div>
                      {club && (
                        <div className="text-xs text-gray-500">{club.name}</div>
                      )}
                    </div>
                    {!isHome && e.clubId && <div className="w-2 h-2 rounded-full bg-red-500 shrink-0" />}
                    {isHome && e.clubId && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MatchCenter() {
  const [activeTab, setActiveTab] = useState<TabType>('live');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const matches = useGameStore((s) => s.matches);
  const startAllLiveMatches = useGameStore((s) => s.startAllLiveMatches);
  const tickLiveMatches = useGameStore((s) => s.tickLiveMatches);

  useEffect(() => {
    const timer = setInterval(() => {
      tickLiveMatches();
    }, 500);
    return () => clearInterval(timer);
  }, [tickLiveMatches]);

  const matchesArray = useMemo(() => Object.values(matches), [matches]);

  const filteredMatches = useMemo(() => {
    return matchesArray.filter((m) => m.status === activeTab);
  }, [matchesArray, activeTab]);

  const selectedMatch = selectedMatchId ? matches[selectedMatchId] : null;

  const tabs: Array<{ key: TabType; label: string; count: number }> = useMemo(() => [
    { key: 'live', label: '进行中', count: matchesArray.filter(m => m.status === 'live').length },
    { key: 'finished', label: '已结束', count: matchesArray.filter(m => m.status === 'finished').length },
    { key: 'scheduled', label: '即将开始', count: matchesArray.filter(m => m.status === 'scheduled').length },
  ], [matchesArray]);

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-1">比赛中心</h1>
            <p className="text-gray-400 text-sm">实时关注所有比赛动态</p>
          </div>
          <button
            onClick={startAllLiveMatches}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-trophy-500 to-trophy-600 hover:from-trophy-400 hover:to-trophy-500 text-black font-semibold rounded-lg transition-all shadow-lg shadow-trophy-500/30"
          >
            <Play className="w-4 h-4" />
            开始所有比赛
          </button>
        </div>

        <div className="glass-card rounded-xl p-1.5 inline-flex mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-5 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2',
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-trophy-500/20 to-trophy-600/20 text-trophy-400 border border-trophy-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )}
            >
              {tab.label}
              <span className={cn(
                'px-1.5 py-0.5 rounded text-xs font-bold',
                activeTab === tab.key ? 'bg-trophy-500/30 text-trophy-300' : 'bg-white/5 text-gray-500'
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {filteredMatches.length === 0 ? (
          <div className="glass-card rounded-xl p-12 text-center">
            <p className="text-gray-400">暂无{tabs.find(t => t.key === activeTab)?.label}的比赛</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMatches.map((match) => (
              <MatchMiniCard
                key={match.id}
                match={match}
                onClick={() => setSelectedMatchId(match.id)}
              />
            ))}
          </div>
        )}

        {selectedMatch && (
          <>
            <div
              className="fixed inset-0 bg-black/60 z-40"
              onClick={() => setSelectedMatchId(null)}
            />
            <LiveMatchPanel match={selectedMatch} onClose={() => setSelectedMatchId(null)} />
          </>
        )}
      </div>
    </div>
  );
}
