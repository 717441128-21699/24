import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Shield,
  Users,
  Trophy,
  Table,
  ArrowLeftRight,
  Building2,
  BarChart3,
  Award,
  Coins,
} from 'lucide-react';
import { useGameStore } from '@/store';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/utils/helpers';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: '主控制台' },
  { path: '/club', icon: Shield, label: '俱乐部' },
  { path: '/squad', icon: Users, label: '阵容' },
  { path: '/matches', icon: Trophy, label: '比赛中心' },
  { path: '/league', icon: Table, label: '联赛' },
  { path: '/transfers', icon: ArrowLeftRight, label: '转会市场' },
  { path: '/facilities', icon: Building2, label: '设施' },
  { path: '/reports', icon: BarChart3, label: '报告' },
  { path: '/rankings', icon: Award, label: '排行榜' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const clubs = useGameStore(s => s.clubs);
  const currentClubId = useGameStore(s => s.currentClubId);
  const club = useMemo(() => clubs[currentClubId], [clubs, currentClubId]);

  return (
    <aside className="flex h-screen w-64 flex-col bg-pitch-800/50 backdrop-blur-xl border-r border-trophy-500/20">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-trophy-500/10">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-trophy-500 to-trophy-700 shadow-lg shadow-trophy-500/30">
          <Trophy className="h-5 w-5 text-black" />
        </div>
        <div>
          <h1 className="font-display text-lg font-bold text-white">FC Manager</h1>
          <p className="text-xs text-pitch-200/60">足球经理 2026</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                'group flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-trophy-500/20 text-trophy-400 shadow-[0_0_15px_rgba(212,160,23,0.15)]'
                  : 'text-pitch-100/70 hover:bg-trophy-500/10 hover:text-trophy-400 hover:shadow-[0_0_15px_rgba(212,160,23,0.1)]'
              )}
            >
              <Icon
                className={cn(
                  'h-5 w-5 transition-colors',
                  isActive ? 'text-trophy-400' : 'text-pitch-100/50 group-hover:text-trophy-400'
                )}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {club && (
        <div className="mx-3 mb-4 rounded-xl border border-trophy-500/20 bg-pitch-900/60 p-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-lg shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${club.primaryColor} 0%, ${club.secondaryColor} 100%)`,
              }}
            >
              <span className="font-display text-sm font-bold text-white">
                {club.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-semibold text-white">
                {club.name}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <Coins className="h-3.5 w-3.5 text-trophy-400" />
                <span className="text-xs text-trophy-400 font-medium">
                  {formatCurrency(club.funds)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
