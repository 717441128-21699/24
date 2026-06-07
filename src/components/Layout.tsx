import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useGameStore } from '@/store';
import ClubBadge from './ClubBadge';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Building2,
  Trophy,
  Bell,
  Calendar,
  Radio,
  ShoppingCart,
  BarChart3,
  FileText,
  Building,
  Settings,
  Search,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { path: '/', label: '主控制台', icon: LayoutDashboard },
  { path: '/squad', label: '球员与阵容', icon: Users },
  { path: '/match', label: '比赛中心', icon: Radio },
  { path: '/league', label: '联赛积分榜', icon: Trophy },
  { path: '/transfer', label: '转会市场', icon: ShoppingCart },
  { path: '/club', label: '俱乐部管理', icon: Building2 },
  { path: '/facility', label: '设施中心', icon: Building },
  { path: '/rankings', label: '世界排名', icon: BarChart3 },
  { path: '/report', label: '报告中心', icon: FileText },
];

export default function Layout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const currentClub = useGameStore(s => s.clubs[s.currentClubId]);
  const unreadCount = useGameStore(s => s.notifications.filter(n => !n.read).length);
  const currentWeek = useGameStore(s => s.currentWeek);
  const currentDate = useGameStore(s => s.currentDate);

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <aside
        className={cn(
          'flex flex-col glass-card border-r border-card-border transition-all duration-300',
          sidebarOpen ? 'w-64' : 'w-20'
        )}
      >
        <div className="p-4 border-b border-card-border flex items-center justify-between">
          <div className={cn('flex items-center gap-3', !sidebarOpen && 'justify-center w-full')}>
            {currentClub && (
              <ClubBadge
                primaryColor={currentClub.primaryColor}
                secondaryColor={currentClub.secondaryColor}
                name={currentClub.name}
                size="md"
              />
            )}
            {sidebarOpen && (
              <div>
                <h1 className="font-display font-bold text-white text-lg">{currentClub?.name}</h1>
                <p className="text-xs text-gray-400">足球经理</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={cn('text-gray-400 hover:text-white p-1 rounded', !sidebarOpen && 'hidden')}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <NavLink
                key={path}
                to={path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all',
                  isActive
                    ? 'bg-trophy-500/20 text-trophy-400 border border-trophy-500/30'
                    : 'text-gray-400 hover:bg-card-hover hover:text-white',
                  !sidebarOpen && 'justify-center px-0'
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="text-sm font-medium">{label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-card-border">
          <NavLink
            to="/settings"
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:bg-card-hover hover:text-white transition-all',
              !sidebarOpen && 'justify-center px-0'
            )}
          >
            <Settings className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="text-sm">设置</span>}
          </NavLink>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="h-16 glass-card border-b border-card-border flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="搜索球员、赛事..."
                className="w-64 pl-10 pr-4 py-2 bg-bg-secondary rounded-lg text-sm text-white placeholder-gray-500 border border-card-border focus:border-trophy-500/50 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right hidden md:block">
              <p className="text-xs text-gray-400">赛季第 <span className="text-trophy-400 font-bold">{currentWeek}</span> 周</p>
              <p className="text-xs text-gray-500">{currentDate}</p>
            </div>

            <button className="relative text-gray-400 hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                  {unreadCount}
                </span>
              )}
            </button>

            {currentClub && (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm text-white font-medium">可用资金</p>
                  <p className="text-sm font-display font-bold text-trophy-400 glow-number">
                    €{(currentClub.funds / 10000).toFixed(0)}万
                  </p>
                </div>
                <ClubBadge
                  primaryColor={currentClub.primaryColor}
                  secondaryColor={currentClub.secondaryColor}
                  name={currentClub.name}
                  size="sm"
                />
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto bg-pitch-pattern">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
