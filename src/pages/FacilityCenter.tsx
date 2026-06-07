import { useMemo } from 'react';
import { useGameStore } from '@/store';
import { Facility } from '@/types';
import {
  Building2,
  Dumbbell,
  GraduationCap,
  ArrowUp,
  CheckCircle2,
  Clock,
  Users,
  Ticket,
  TrendingUp,
  Sparkles,
  Hammer,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

function StadiumIcon() {
  return (
    <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(212,160,23,0.4)]">
      <defs>
        <linearGradient id="stadiumBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a4556" />
          <stop offset="100%" stopColor="#1a2030" />
        </linearGradient>
        <linearGradient id="stadiumRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4a017" />
          <stop offset="100%" stopColor="#8b6b12" />
        </linearGradient>
        <linearGradient id="pitch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0A5C28" />
          <stop offset="100%" stopColor="#083518" />
        </linearGradient>
      </defs>
      <path d="M10 45 Q60 10 110 45 L105 55 L15 55 Z" fill="url(#stadiumRoof)" stroke="#d4a017" strokeWidth="1" />
      <path d="M15 55 L105 55 L100 95 L20 95 Z" fill="url(#stadiumBody)" stroke="#4a5568" strokeWidth="1" />
      <rect x="35" y="65" width="50" height="25" rx="2" fill="url(#pitch)" stroke="#0f7a36" strokeWidth="1" />
      <line x1="60" y1="65" x2="60" y2="90" stroke="#2ecc71" strokeWidth="1" />
      <circle cx="60" cy="77.5" r="7" fill="none" stroke="#2ecc71" strokeWidth="1" />
      {[25, 40, 55, 70, 85, 100].map((x, i) => (
        <rect key={i} x={x - 2} y={57} width="4" height="5" fill="#2a313c" rx="1" />
      ))}
    </svg>
  );
}

function TrainingIcon() {
  return (
    <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(56,189,248,0.4)]">
      <defs>
        <linearGradient id="tgBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a5f" />
          <stop offset="100%" stopColor="#0a1929" />
        </linearGradient>
        <linearGradient id="tgAccent" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <rect x="10" y="30" width="100" height="55" rx="6" fill="url(#tgBody)" stroke="#334155" strokeWidth="1.5" />
      <rect x="10" y="22" width="100" height="12" rx="4" fill="url(#tgAccent)" />
      {[25, 45, 65, 85].map((x, i) => (
        <rect key={i} x={x} y={42} width="14" height="35" rx="2" fill="#0c1a2b" stroke="#1e3a5f" strokeWidth="1" />
      ))}
      <circle cx="32" cy="59" r="5" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
      <path d="M55 54 L65 59 L55 64 Z" fill="#38bdf8" />
      <circle cx="78" cy="59" r="5" fill="#38bdf8" opacity="0.3" />
      <circle cx="92" cy="59" r="5" fill="#38bdf8" opacity="0.6" />
      <rect x="20" y="90" width="80" height="4" rx="2" fill="#0c1a2b" />
    </svg>
  );
}

function YouthIcon() {
  return (
    <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(168,85,247,0.4)]">
      <defs>
        <linearGradient id="yaBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2d1b4e" />
          <stop offset="100%" stopColor="#140a28" />
        </linearGradient>
        <linearGradient id="yaAccent" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#6b21a8" />
        </linearGradient>
      </defs>
      <path d="M60 10 L100 35 L95 85 L25 85 L20 35 Z" fill="url(#yaBody)" stroke="#4c1d95" strokeWidth="1.5" />
      <path d="M60 10 L20 35 L100 35 Z" fill="url(#yaAccent)" stroke="#a855f7" strokeWidth="1" />
      <rect x="40" y="55" width="40" height="25" rx="3" fill="#0f0820" stroke="#4c1d95" strokeWidth="1" />
      <line x1="60" y1="55" x2="60" y2="80" stroke="#2d1b4e" strokeWidth="1" />
      {[48, 68].map((x, i) => (
        <circle key={i} cx={x} cy={66} r="3" fill="#a855f7" opacity={0.4 + i * 0.3} />
      ))}
      <path d="M50 30 L55 25 L60 30 L65 25 L70 30" fill="none" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="60" cy="20" r="3" fill="#fde047" opacity="0.8" />
    </svg>
  );
}

const FACILITY_CONFIG = {
  stadium: {
    title: '球场',
    subtitle: 'Stadium',
    Icon: StadiumIcon,
    accent: 'from-amber-500 to-yellow-600',
    textAccent: 'text-amber-400',
    borderAccent: 'border-amber-500/30',
    bgAccent: 'bg-amber-500/10',
  },
  trainingGround: {
    title: '训练营',
    subtitle: 'Training Ground',
    Icon: TrainingIcon,
    accent: 'from-sky-500 to-blue-600',
    textAccent: 'text-sky-400',
    borderAccent: 'border-sky-500/30',
    bgAccent: 'bg-sky-500/10',
  },
  youthAcademy: {
    title: '青训营',
    subtitle: 'Youth Academy',
    Icon: YouthIcon,
    accent: 'from-purple-500 to-fuchsia-600',
    textAccent: 'text-purple-400',
    borderAccent: 'border-purple-500/30',
    bgAccent: 'bg-purple-500/10',
  },
} as const;

function FacilityCard({ facility }: { facility: Facility }) {
  const upgradeFacility = useGameStore((s) => s.upgradeFacility);
  const approveFacilityUpgrade = useGameStore((s) => s.approveFacilityUpgrade);
  const rejectFacilityUpgrade = useGameStore((s) => s.rejectFacilityUpgrade);
  const cfg = FACILITY_CONFIG[facility.type];

  const baseCost = facility.type === 'stadium' ? 500 : facility.type === 'trainingGround' ? 200 : 150;
  const upgradeCost = Math.floor(baseCost * Math.pow(1.6, facility.level));
  const isUpgrading = !!facility.upgradeQueue;
  const needsApproval = facility.upgradeQueue && !facility.upgradeQueue.boardApproved;

  const extraInfo = useMemo(() => {
    if (facility.type === 'stadium') {
      const cap = facility.capacity || 20000;
      const attendance = Math.round(50 + facility.level * 5 + Math.random() * 20);
      const ticketRev = Math.round(cap * (attendance / 100) * 30 / 10000);
      return [
        { icon: Users, label: '容量', value: cap.toLocaleString() + ' 人' },
        { icon: Ticket, label: '上座率', value: attendance + '%' },
        { icon: TrendingUp, label: '预计门票收入', value: ticketRev + ' 万/场' },
      ];
    }
    if (facility.type === 'trainingGround') {
      return [
        { icon: Dumbbell, label: '训练效率加成', value: '+' + (facility.level * 10) + '%' },
        { icon: Users, label: '训练中球员', value: Math.floor(3 + facility.level * 1.5) + ' 人' },
      ];
    }
    return [
      { icon: Sparkles, label: '青训产出评分', value: Math.round(40 + facility.level * 6) },
      { icon: Clock, label: '下一位新星', value: Math.max(1, 8 - facility.level) + ' 周' },
    ];
  }, [facility]);

  return (
    <div className={cn(
      'glass-card rounded-2xl p-6 card-3d border',
      cfg.borderAccent
    )}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className={cn('text-sm font-medium', cfg.textAccent)}>{cfg.subtitle}</div>
          <div className="text-xl font-display font-bold text-white">{cfg.title}</div>
          <div className="text-xs text-slate-400 mt-0.5">{facility.name}</div>
        </div>
        <div className="w-24 h-20">
          <cfg.Icon />
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">等级</span>
          <span className={cn('font-display font-bold text-lg', cfg.textAccent)}>
            Lv.{facility.level} <span className="text-slate-500 text-sm">/ 10</span>
          </span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={cn('h-full rounded-full bg-gradient-to-r', cfg.accent)}
            style={{ width: (facility.level / 10) * 100 + '%' }}
          />
        </div>
      </div>

      <div className={cn('rounded-xl p-3 mb-4 space-y-2', cfg.bgAccent)}>
        {extraInfo.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-slate-400">
              <item.icon size={14} className={cfg.textAccent} />
              {item.label}
            </div>
            <span className="font-display font-semibold text-white ticker-value">{item.value}</span>
          </div>
        ))}
      </div>

      {isUpgrading ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Hammer size={14} className="animate-pulse text-amber-400" />
              升级至 Lv.{facility.upgradeQueue!.targetLevel}
            </span>
            <span className={cn(
              'flex items-center gap-1 font-medium',
              needsApproval ? 'text-orange-400' : 'text-emerald-400'
            )}>
              {needsApproval ? <Clock size={14} /> : <CheckCircle2 size={14} />}
              {needsApproval ? '等待董事会审批' : '施工中'}
            </span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
              style={{ width: facility.constructionProgress + '%' }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>剩余 {facility.upgradeQueue!.daysRemaining} 天</span>
            <span>{facility.constructionProgress}%</span>
          </div>
          {needsApproval && (
            <div className="space-y-2">
              <div className="text-xs text-orange-300/80 text-center bg-orange-500/10 rounded-lg py-2 px-3 border border-orange-500/20">
                涉及大额资金支出，需董事会投票通过后启动
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => rejectFacilityUpgrade(facility.id)}
                  className="py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <XCircle size={15} />
                  否决
                </button>
                <button
                  onClick={() => approveFacilityUpgrade(facility.id)}
                  className="py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 size={15} />
                  通过
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => upgradeFacility(facility.id)}
          disabled={facility.level >= 10}
          className={cn(
            'w-full py-2.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
            facility.level >= 10
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : cn('bg-gradient-to-r text-white hover:opacity-90', cfg.accent)
          )}
        >
          <ArrowUp size={16} />
          {facility.level >= 10 ? '已满级' : `升级 · ${upgradeCost} 万欧元`}
        </button>
      )}
    </div>
  );
}

function AssetPieChart({ stadium, training, youth }: { stadium: number; training: number; youth: number }) {
  const total = stadium + training + youth;
  const segments = [
    { label: '球场', value: stadium, color: '#d4a017', pct: stadium / total },
    { label: '训练营', value: training, color: '#38bdf8', pct: training / total },
    { label: '青训营', value: youth, color: '#a855f7', pct: youth / total },
  ];
  let cumAngle = -Math.PI / 2;
  const r = 70;
  const cx = 100;
  const cy = 100;

  return (
    <div className="flex items-center gap-8">
      <svg width="200" height="200" viewBox="0 0 200 200">
        {segments.map((seg, i) => {
          const angle = seg.pct * 2 * Math.PI;
          const x1 = cx + r * Math.cos(cumAngle);
          const y1 = cy + r * Math.sin(cumAngle);
          const x2 = cx + r * Math.cos(cumAngle + angle);
          const y2 = cy + r * Math.sin(cumAngle + angle);
          const large = angle > Math.PI ? 1 : 0;
          const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
          cumAngle += angle;
          return (
            <path key={i} d={path} fill={seg.color} opacity={0.85} stroke="#0D1117" strokeWidth="2" />
          );
        })}
        <circle cx={cx} cy={cy} r={38} fill="#0D1117" />
        <text x={cx} y={cy - 5} textAnchor="middle" fill="#64748b" fontSize="12">总资产</text>
        <text x={cx} y={cy + 15} textAnchor="middle" fill="#e6edf3" fontSize="18" fontWeight="bold" className="font-display">
          {(total / 10000).toFixed(1)}M
        </text>
      </svg>
      <div className="space-y-3">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-sm" style={{ background: s.color }} />
            <div className="text-sm">
              <div className="text-slate-400">{s.label}</div>
              <div className="text-white font-display font-semibold">
                {(s.value / 10000).toFixed(1)}M <span className="text-slate-500 text-xs">({(s.pct * 100).toFixed(0)}%)</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FacilityCenter() {
  const currentClubId = useGameStore((s) => s.currentClubId);
  const facilitiesObj = useGameStore((s) => s.facilities);
  const getClubFacilities = useGameStore((s) => s.getClubFacilities);
  const clubs = useGameStore((s) => s.clubs);

  const facilities = useMemo(() => getClubFacilities(currentClubId), [getClubFacilities, currentClubId, facilitiesObj]);
  const club = useMemo(() => clubs[currentClubId], [clubs, currentClubId]);

  const assetValue = useMemo(() => {
    const calc = (f: Facility) => {
      const base = f.type === 'stadium' ? 5000000 : f.type === 'trainingGround' ? 2000000 : 1500000;
      return Math.floor(base * Math.pow(1.6, f.level));
    };
    const s = facilities.find((f) => f.type === 'stadium');
    const t = facilities.find((f) => f.type === 'trainingGround');
    const y = facilities.find((f) => f.type === 'youthAcademy');
    return {
      stadium: s ? calc(s) : 0,
      training: t ? calc(t) : 0,
      youth: y ? calc(y) : 0,
    };
  }, [facilities]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Building2 className="text-amber-400" size={28} />
            <h1 className="text-2xl font-display font-bold text-white">设施建设中心</h1>
          </div>
          <p className="text-slate-400 text-sm mt-1">升级设施提升球队竞争力</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400">可用资金</div>
          <div className="text-2xl font-display font-bold text-emerald-400 glow-number ticker-value">
            € {(club?.funds || 0).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {['stadium', 'trainingGround', 'youthAcademy'].map((type) => {
          const f = facilities.find((x) => x.type === type);
          return f ? <FacilityCard key={type} facility={f} /> : null;
        })}
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Building2 size={20} className="text-amber-400" />
          <h2 className="text-lg font-display font-bold text-white">设施总资产概览</h2>
        </div>
        <AssetPieChart stadium={assetValue.stadium} training={assetValue.training} youth={assetValue.youth} />
      </div>
    </div>
  );
}
