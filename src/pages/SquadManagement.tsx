import { useState, useMemo } from 'react';
import { useGameStore } from '@/store';
import { Player, PlayerSkills } from '@/types';
import { getPositionLabel, formatCurrency } from '@/utils/helpers';
import { cn } from '@/lib/utils';
import PlayerCard from '@/components/PlayerCard';
import RadarChart from '@/components/RadarChart';
import ClubBadge from '@/components/ClubBadge';
import {
  Search,
  Filter,
  X,
  User,
  Crosshair,
  Target,
  Shield,
  Activity,
  Tag,
  DollarSign,
  Star,
  Flame,
  TrendingUp,
  Zap,
} from 'lucide-react';

type SortKey = 'position' | 'value' | 'skill' | 'age';

const skillLabels: Record<keyof PlayerSkills, { label: string; icon: typeof Crosshair }> = {
  shooting: { label: '射门', icon: Target },
  passing: { label: '传球', icon: Crosshair },
  defending: { label: '防守', icon: Shield },
  stamina: { label: '体能', icon: Activity },
};

export default function SquadManagement() {
  const currentClubId = useGameStore(s => s.currentClubId);
  const clubs = useGameStore(s => s.clubs);
  const playersObj = useGameStore(s => s.players);
  const getClubPlayers = useGameStore(s => s.getClubPlayers);
  const trainPlayer = useGameStore(s => s.trainPlayer);
  const listPlayer = useGameStore(s => s.listPlayer);

  const club = useMemo(() => clubs[currentClubId], [clubs, currentClubId]);
  const players = useMemo(() => getClubPlayers(currentClubId), [getClubPlayers, currentClubId, playersObj]);

  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('skill');
  const [searchQuery, setSearchQuery] = useState('');
  const [listPrice, setListPrice] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredAndSortedPlayers = useMemo(() => {
    let list = [...players];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.position.toLowerCase().includes(q) ||
          p.nationality.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      switch (sortKey) {
        case 'position':
          return a.position.localeCompare(b.position);
        case 'value':
          return b.value - a.value;
        case 'age':
          return a.age - b.age;
        case 'skill':
        default: {
          const avgA = (a.skills.shooting + a.skills.passing + a.skills.defending + a.skills.stamina) / 4;
          const avgB = (b.skills.shooting + b.skills.passing + b.skills.defending + b.skills.stamina) / 4;
          return avgB - avgA;
        }
      }
    });

    return list;
  }, [players, searchQuery, sortKey]);

  const openPlayer = (player: Player) => {
    setSelectedPlayer(player);
    setDrawerOpen(true);
    setListPrice('');
    setMessage(null);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => setSelectedPlayer(null), 300);
  };

  const handleTrain = (skill: keyof PlayerSkills) => {
    if (!selectedPlayer) return;
    const result = trainPlayer(selectedPlayer.id, skill);
    setMessage({ type: result.success ? 'success' : 'error', text: result.message });
    if (result.success) {
      const updated = useGameStore.getState().players[selectedPlayer.id];
      setSelectedPlayer({ ...updated });
    }
    setTimeout(() => setMessage(null), 3000);
  };

  const handleListPlayer = () => {
    if (!selectedPlayer || !listPrice) return;
    const price = parseFloat(listPrice);
    if (isNaN(price) || price <= 0) {
      setMessage({ type: 'error', text: '请输入有效价格' });
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    listPlayer(selectedPlayer.id, price);
    setMessage({ type: 'success', text: `${selectedPlayer.name} 已挂牌出售` });
    setTimeout(() => setMessage(null), 3000);
  };

  const expPercent = selectedPlayer
    ? (selectedPlayer.exp / selectedPlayer.expToNext) * 100
    : 0;

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">球员与阵容</h1>
        <p className="text-sm text-gray-400 mt-1">管理您的球队阵容，查看球员详情并进行训练</p>
      </div>

      <div className="glass-card rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索球员姓名、位置、国籍..."
            className="w-full pl-10 pr-4 py-2 bg-bg-secondary rounded-lg text-sm text-white placeholder-gray-500 border border-card-border focus:border-trophy-500/50 focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={sortKey}
            onChange={e => setSortKey(e.target.value as SortKey)}
            className="flex-1 sm:flex-none px-3 py-2 bg-bg-secondary border border-card-border rounded-lg text-sm text-white focus:border-trophy-500/50 focus:outline-none"
          >
            <option value="skill">按综合能力</option>
            <option value="value">按身价</option>
            <option value="position">按位置</option>
            <option value="age">按年龄</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-4">
          {filteredAndSortedPlayers.map(player => (
            <PlayerCard key={player.id} player={player} onClick={() => openPlayer(player)} />
          ))}
          {filteredAndSortedPlayers.length === 0 && (
            <div className="col-span-full text-center py-16 text-gray-500">
              没有找到匹配的球员
            </div>
          )}
        </div>
      </div>

      <div
        className={cn(
          'fixed inset-0 z-50 transition-opacity duration-300',
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
      >
        <div className="absolute inset-0 bg-black/60" onClick={closeDrawer} />

        <div
          className={cn(
            'absolute right-0 top-0 h-full w-full max-w-lg glass-card border-l border-card-border transform transition-transform duration-300 overflow-y-auto',
            drawerOpen ? 'translate-x-0' : 'translate-x-full'
          )}
        >
          {selectedPlayer && (
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-display font-bold text-white">球员详情</h2>
                <button
                  onClick={closeDrawer}
                  className="text-gray-400 hover:text-white p-1 rounded hover:bg-card-hover"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative -mx-6 -mt-6 h-48 bg-gradient-to-br from-trophy-700 to-card overflow-hidden">
                <div className="absolute inset-0 bg-pitch-pattern opacity-30" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
                  <div className="w-28 h-28 rounded-full bg-card border-4 border-trophy-500 flex items-center justify-center overflow-hidden shadow-2xl">
                    <User className="w-14 h-14 text-gray-400" />
                  </div>
                </div>
                <div className="absolute top-4 right-4 px-3 py-1.5 bg-black/50 backdrop-blur rounded-lg">
                  <span className="text-trophy-400 font-display font-bold text-lg">#{selectedPlayer.number}</span>
                  <span className="text-white ml-2">{getPositionLabel(selectedPlayer.position)}</span>
                </div>
                {club && (
                  <div className="absolute top-4 left-4">
                    <ClubBadge
                      primaryColor={club.primaryColor}
                      secondaryColor={club.secondaryColor}
                      name={club.name}
                      size="sm"
                    />
                  </div>
                )}
              </div>

              <div className="pt-12 text-center">
                <h3 className="text-2xl font-display font-bold text-white">{selectedPlayer.name}</h3>
                <p className="text-sm text-gray-400 mt-1">{selectedPlayer.nationality} · {selectedPlayer.age}岁</p>
              </div>

              <div className="flex justify-center">
                <RadarChart data={selectedPlayer.skills} size={260} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-card-hover/50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">等级</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-4 h-4 text-trophy-500 fill-trophy-500" />
                    <span className="text-lg font-bold font-display text-trophy-400">Lv.{selectedPlayer.level}</span>
                  </div>
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] text-gray-500 mb-0.5">
                      <span>经验</span>
                      <span>{selectedPlayer.exp}/{selectedPlayer.expToNext}</span>
                    </div>
                    <div className="h-1.5 bg-card-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-trophy-600 to-trophy-400"
                        style={{ width: `${expPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="bg-card-hover/50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">身价</p>
                  <p className="text-lg font-bold font-display text-white mt-1">
                    {formatCurrency(selectedPlayer.value)}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-2">周薪 {formatCurrency(selectedPlayer.wage)}</p>
                </div>
                <div className="bg-card-hover/50 rounded-lg p-3">
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-trophy-500" />
                    <p className="text-xs text-gray-500">声望</p>
                  </div>
                  <p className="text-lg font-bold font-display text-white mt-1">{selectedPlayer.reputation}</p>
                </div>
                <div className="bg-card-hover/50 rounded-lg p-3">
                  <div className="flex items-center gap-1">
                    <Flame className="w-3 h-3 text-red-400" />
                    <p className="text-xs text-gray-500">士气</p>
                  </div>
                  <p className="text-lg font-bold font-display text-white mt-1">{selectedPlayer.morale}</p>
                </div>
                <div className="bg-card-hover/50 rounded-lg p-3 col-span-2">
                  <div className="flex items-center gap-1 mb-1">
                    <Zap className="w-3 h-3 text-yellow-400" />
                    <p className="text-xs text-gray-500">状态（近期表现）</p>
                  </div>
                  <div className="h-2 bg-card-border rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        selectedPlayer.form >= 70
                          ? 'bg-green-500'
                          : selectedPlayer.form >= 40
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      )}
                      style={{ width: `${selectedPlayer.form}%` }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-trophy-500" />
                  训练面板
                  <span className="text-xs text-gray-500 font-normal">（每次训练消耗 €20万）</span>
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(skillLabels) as Array<keyof PlayerSkills>).map(skill => {
                    const { label, icon: Icon } = skillLabels[skill];
                    return (
                      <button
                        key={skill}
                        onClick={() => handleTrain(skill)}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-card-hover/80 border border-card-border rounded-lg text-sm text-white hover:bg-trophy-500/20 hover:border-trophy-500/40 hover:text-trophy-400 transition-all"
                      >
                        <Icon className="w-4 h-4" />
                        {label} +
                        <span className="text-trophy-400 text-xs">
                          ({selectedPlayer.skills[skill]})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-trophy-500" />
                  挂牌出售
                </h4>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="number"
                      value={listPrice}
                      onChange={e => setListPrice(e.target.value)}
                      placeholder="请输入标价（万欧元）"
                      className="w-full pl-9 pr-3 py-2.5 bg-bg-secondary border border-card-border rounded-lg text-sm text-white placeholder-gray-500 focus:border-trophy-500/50 focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={handleListPlayer}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    挂牌
                  </button>
                </div>
              </div>

              {message && (
                <div
                  className={cn(
                    'rounded-lg p-3 text-sm',
                    message.type === 'success'
                      ? 'bg-green-900/30 text-green-400 border border-green-500/30'
                      : 'bg-red-900/30 text-red-400 border border-red-500/30'
                  )}
                >
                  {message.text}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
