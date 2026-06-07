import { useMemo, useState } from 'react';
import {
  AlertTriangle, ShoppingCart, History, Euro, Filter, X,
  Zap, TrendingUp, TrendingDown, Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/store';
import { formatCurrency, getPositionLabel } from '@/utils/helpers';
import type { Position, TransferListing } from '@/types';
import PlayerCard from '@/components/PlayerCard';
import RadarChart from '@/components/RadarChart';
import ClubBadge from '@/components/ClubBadge';

const ALL_POSITIONS: Position[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST', 'CF', 'LW', 'RW'];

export default function TransferMarket() {
  const transferListings = useGameStore((s) => s.transferListings);
  const players = useGameStore((s) => s.players);
  const clubs = useGameStore((s) => s.clubs);
  const transferHistory = useGameStore((s) => s.transferHistory);
  const transferStormActive = useGameStore((s) => s.transferStormActive);
  const transferStormMultiplier = useGameStore((s) => s.transferStormMultiplier);
  const currentClub = useGameStore((s) => s.clubs[s.currentClubId]);
  const buyPlayer = useGameStore((s) => s.buyPlayer);

  const [selectedPositions, setSelectedPositions] = useState<Set<Position>>(new Set());
  const [ageRange, setAgeRange] = useState<[number, number]>([18, 34]);
  const [valueRange, setValueRange] = useState<[number, number]>([0, 50000000]);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [message, setMessage] = useState<string>('');

  const listings = useMemo(() => Object.values(transferListings), [transferListings]);

  const filteredListings = useMemo(() => {
    return listings.filter((listing) => {
      const player = players[listing.playerId];
      if (!player) return false;
      if (selectedPositions.size > 0 && !selectedPositions.has(player.position)) return false;
      if (player.age < ageRange[0] || player.age > ageRange[1]) return false;
      if (listing.askingPrice < valueRange[0] || listing.askingPrice > valueRange[1]) return false;
      return true;
    });
  }, [listings, players, selectedPositions, ageRange, valueRange]);

  const selectedListing = selectedListingId ? transferListings[selectedListingId] : null;
  const selectedPlayer = selectedListing ? players[selectedListing.playerId] : null;
  const sellerClub = selectedListing ? clubs[selectedListing.sellerClubId] : null;

  const togglePosition = (pos: Position) => {
    setSelectedPositions((prev) => {
      const next = new Set(prev);
      if (next.has(pos)) next.delete(pos);
      else next.add(pos);
      return next;
    });
  };

  const handleBuy = () => {
    if (!selectedListingId) return;
    const result = buyPlayer(selectedListingId, bidAmount);
    setMessage(result.message);
    if (result.success) {
      setSelectedListingId(null);
      setBidAmount(0);
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const marqueeText = useMemo(() => {
    return transferHistory.slice(0, 8).map((h) =>
      `📢 全服公告：${h.toClubName} 以 ${formatCurrency(h.price)} 签下 ${h.playerName}`
    ).join('　　　');
  }, [transferHistory]);

  return (
    <div className="min-h-screen">
      {transferStormActive && (
        <div className="bg-red-500/15 border-b border-red-500/40 px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 animate-pulse" />
            <div className="flex-1">
              <span className="text-red-400 font-semibold">转会风暴进行中！</span>
              <span className="text-gray-300 text-sm ml-3">
                身价波动系数：
                <span className={cn(
                  'font-display font-bold ml-1',
                  transferStormMultiplier >= 1 ? 'text-red-400' : 'text-green-400'
                )}>
                  {transferStormMultiplier >= 1 ? '+' : ''}
                  {((transferStormMultiplier - 1) * 100).toFixed(1)}%
                </span>
                {transferStormMultiplier >= 1
                  ? <TrendingUp className="w-4 h-4 inline ml-1 text-red-400" />
                  : <TrendingDown className="w-4 h-4 inline ml-1 text-green-400" />
                }
              </span>
            </div>
            <Zap className="w-5 h-5 text-red-400 animate-pulse" />
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-trophy-500/10 via-transparent to-trophy-500/10 border-b border-white/5 py-2 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap text-sm text-trophy-300 font-medium">
          {marqueeText}
        </div>
      </div>

      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-white mb-1 flex items-center gap-2">
                <ShoppingCart className="w-7 h-7 text-trophy-400" />
                转会市场
              </h1>
              <p className="text-gray-400 text-sm">
                当前可用资金：<span className="text-trophy-400 font-semibold">{currentClub ? formatCurrency(currentClub.funds) : '-'}</span>
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Filter className="w-4 h-4" />
              <span>{filteredListings.length} 名球员挂牌中</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <aside className="lg:col-span-3">
              <div className="glass-card rounded-xl p-4 sticky top-6">
                <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-trophy-400" />
                  筛选条件
                </h3>

                <div className="mb-5">
                  <p className="text-xs text-gray-400 mb-2 font-medium">位置</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {ALL_POSITIONS.map((pos) => (
                      <button
                        key={pos}
                        onClick={() => togglePosition(pos)}
                        className={cn(
                          'px-2 py-1.5 rounded text-xs font-medium transition-all',
                          selectedPositions.has(pos)
                            ? 'bg-trophy-500/30 text-trophy-300 border border-trophy-500/50'
                            : 'bg-card/50 text-gray-400 border border-white/5 hover:border-white/20'
                        )}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-5">
                  <p className="text-xs text-gray-400 mb-2 font-medium">
                    年龄：{ageRange[0]} - {ageRange[1]} 岁
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="range"
                      min={16}
                      max={40}
                      value={ageRange[0]}
                      onChange={(e) => setAgeRange([Math.min(+e.target.value, ageRange[1]), ageRange[1]])}
                      className="flex-1 accent-trophy-500"
                    />
                    <input
                      type="range"
                      min={16}
                      max={40}
                      value={ageRange[1]}
                      onChange={(e) => setAgeRange([ageRange[0], Math.max(+e.target.value, ageRange[0])])}
                      className="flex-1 accent-trophy-500"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-400 mb-2 font-medium">
                    身价范围：{formatCurrency(valueRange[0])} - {formatCurrency(valueRange[1])}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100000000}
                      step={500000}
                      value={valueRange[0]}
                      onChange={(e) => setValueRange([Math.min(+e.target.value, valueRange[1]), valueRange[1]])}
                      className="flex-1 accent-trophy-500"
                    />
                    <input
                      type="range"
                      min={0}
                      max={100000000}
                      step={500000}
                      value={valueRange[1]}
                      onChange={(e) => setValueRange([valueRange[0], Math.max(+e.target.value, valueRange[0])])}
                      className="flex-1 accent-trophy-500"
                    />
                  </div>
                </div>

                {(selectedPositions.size > 0 || ageRange[0] > 18 || ageRange[1] < 34 || valueRange[0] > 0 || valueRange[1] < 50000000) && (
                  <button
                    onClick={() => {
                      setSelectedPositions(new Set());
                      setAgeRange([18, 34]);
                      setValueRange([0, 50000000]);
                    }}
                    className="mt-5 w-full py-2 rounded-lg bg-card hover:bg-card-hover text-gray-400 hover:text-white text-sm transition-colors"
                  >
                    重置筛选
                  </button>
                )}
              </div>
            </aside>

            <section className="lg:col-span-5 space-y-4">
              {filteredListings.length === 0 ? (
                <div className="glass-card rounded-xl p-12 text-center">
                  <ShoppingCart className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">没有符合条件的挂牌球员</p>
                </div>
              ) : (
                filteredListings.map((listing) => {
                  const player = players[listing.playerId];
                  if (!player) return null;
                  return (
                    <PlayerCard
                      key={listing.id}
                      player={player}
                      listing={listing}
                      variant="transfer"
                      onClick={() => {
                        setSelectedListingId(listing.id);
                        setBidAmount(listing.askingPrice);
                      }}
                    />
                  );
                })
              )}
            </section>

            <aside className="lg:col-span-4">
              <div className="glass-card rounded-xl p-5 sticky top-6">
                {!selectedListing || !selectedPlayer ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">点击左侧球员查看详情并出价</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-semibold text-white">购买球员</h3>
                      <button
                        onClick={() => setSelectedListingId(null)}
                        className="p-1 rounded hover:bg-card text-gray-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3 pb-4 border-b border-white/5">
                      <ClubBadge club={sellerClub} size="md" showName />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xl font-bold text-white">{selectedPlayer.name}</span>
                        <span className="text-xs bg-trophy-500/20 text-trophy-400 px-2 py-0.5 rounded font-medium">
                          {getPositionLabel(selectedPlayer.position)}
                        </span>
                      </div>
                      <div className="flex gap-3 text-xs text-gray-400">
                        <span>{selectedPlayer.age}岁</span>
                        <span>#{selectedPlayer.number}</span>
                        <span>Lv.{selectedPlayer.level}</span>
                      </div>
                    </div>

                    <div className="flex justify-center py-2">
                      <RadarChart data={selectedPlayer.skills} size={180} />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-400">建议价格区间</span>
                        <span className="text-xs text-green-400">
                          {formatCurrency(selectedListing.suggestedPriceMin)} - {formatCurrency(selectedListing.suggestedPriceMax)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        基于近7天 {getPositionLabel(selectedPlayer.position)} · {selectedPlayer.age - 2}-{selectedPlayer.age + 2}岁成交数据
                      </div>
                      <div className="relative h-2 bg-card-border rounded-full overflow-hidden">
                        <div
                          className="absolute h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full"
                          style={{
                            left: '10%',
                            width: '80%',
                          }}
                        />
                        <div
                          className="absolute -top-1 w-1 h-4 bg-trophy-400 rounded-sm"
                          style={{
                            left: `${10 + 80 * ((selectedListing.askingPrice - selectedListing.suggestedPriceMin) / (selectedListing.suggestedPriceMax - selectedListing.suggestedPriceMin || 1))}%`,
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{formatCurrency(selectedListing.suggestedPriceMin)}</span>
                        <span className="text-trophy-400 font-medium">要价: {formatCurrency(selectedListing.askingPrice)}</span>
                        <span>{formatCurrency(selectedListing.suggestedPriceMax)}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">出价金额（万欧元）</label>
                      <div className="relative">
                        <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                          type="number"
                          value={Math.round(bidAmount / 10000)}
                          onChange={(e) => setBidAmount(+e.target.value * 10000)}
                          min={Math.round(selectedListing.askingPrice / 10000)}
                          className="w-full pl-10 pr-3 py-2.5 bg-card border border-card-border rounded-lg text-white focus:outline-none focus:border-trophy-500 transition-colors font-display"
                        />
                      </div>
                    </div>

                    {message && (
                      <div className={cn(
                        'text-sm px-3 py-2 rounded-lg flex items-center gap-2',
                        message.includes('成功') ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      )}>
                        {message.includes('成功') ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                        {message}
                      </div>
                    )}

                    <button
                      onClick={handleBuy}
                      className="w-full py-3 bg-gradient-to-r from-trophy-500 to-trophy-600 hover:from-trophy-400 hover:to-trophy-500 text-black font-bold rounded-lg transition-all shadow-lg shadow-trophy-500/30 flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      确认购买 {formatCurrency(bidAmount)}
                    </button>
                  </div>
                )}
              </div>
            </aside>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-trophy-400" />
              最近成交记录
            </h2>
            <div className="glass-card rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-card-border bg-card/50">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase">球员</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase">转出</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-gray-400 uppercase">转会费</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase">转入</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transferHistory.slice(0, 10).map((h) => (
                      <tr key={h.id} className="border-b border-white/5 hover:bg-white/5">
                        <td className="px-4 py-3">
                          <span className="text-white font-medium">{h.playerName}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-gray-400 text-sm">{h.fromClubName}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="font-display font-bold text-trophy-400">{formatCurrency(h.price)}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-green-400 text-sm">{h.toClubName}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
