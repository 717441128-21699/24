import { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Bell,
  Calendar,
  ChevronRight,
  FastForward,
  ArrowLeftRight,
  Trophy,
  AlertTriangle,
  Heart,
  Zap,
  X,
} from 'lucide-react';
import { useGameStore } from '@/store';
import { cn } from '@/lib/utils';
import type { Notification } from '@/types';

const breadcrumbMap: Record<string, string> = {
  '/': '主控制台',
  '/club': '俱乐部',
  '/squad': '阵容',
  '/matches': '比赛中心',
  '/league': '联赛',
  '/transfers': '转会市场',
  '/facilities': '设施',
  '/reports': '报告',
  '/rankings': '排行榜',
};

const notificationIcons: Record<Notification['type'], typeof Trophy> = {
  transfer: ArrowLeftRight,
  match: Trophy,
  board: AlertTriangle,
  injury: Heart,
  storm: Zap,
};

export default function TopBar() {
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifications = useGameStore(s => s.notifications);
  const currentWeek = useGameStore(s => s.currentWeek);
  const advanceWeek = useGameStore(s => s.advanceWeek);
  const markNotificationRead = useGameStore(s => s.markNotificationRead);
  const markAllNotificationsRead = useGameStore(s => s.markAllNotificationsRead);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const currentPath =
    Object.keys(breadcrumbMap).find((p) =>
      p === '/' ? location.pathname === '/' : location.pathname.startsWith(p)
    ) || '/';

  const formatTime = (ts: number) => {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return '刚刚';
    if (mins < 60) return `${mins}分钟前`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}小时前`;
    return `${Math.floor(hours / 24)}天前`;
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-trophy-500/20 bg-pitch-900/40 backdrop-blur-xl px-6">
      <nav className="flex items-center gap-2 text-sm">
        <span className="text-pitch-200/50">当前位置</span>
        <ChevronRight className="h-4 w-4 text-pitch-200/30" />
        <span className="font-display text-trophy-400 font-semibold">
          {breadcrumbMap[currentPath]}
        </span>
      </nav>

      <div className="flex-1 mx-8 max-w-2xl overflow-hidden">
        <div className="relative h-8 flex items-center">
          <div className="absolute inset-0 flex items-center overflow-hidden">
            <div className="flex whitespace-nowrap animate-marquee gap-12">
              {[...notifications, ...notifications].map((n, i) => {
                const Icon = notificationIcons[n.type];
                return (
                  <div key={`${n.id}-${i}`} className="flex items-center gap-2 text-sm">
                    <Icon className="h-4 w-4 text-trophy-400" />
                    <span className="text-pitch-100/80 font-medium">{n.title}：</span>
                    <span className="text-pitch-200/60">{n.message}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              'relative flex h-10 w-10 items-center justify-center rounded-lg transition-all',
              showNotifications
                ? 'bg-trophy-500/20 text-trophy-400'
                : 'text-pitch-100/70 hover:bg-trophy-500/10 hover:text-trophy-400'
            )}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-trophy-500/20 bg-card shadow-2xl shadow-black/50 overflow-hidden">
              <div className="flex items-center justify-between border-b border-trophy-500/10 px-4 py-3">
                <h3 className="font-display font-semibold text-white">通知中心</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-xs text-trophy-400 hover:text-trophy-300 transition-colors"
                  >
                    全部已读
                  </button>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-pitch-200/50 hover:text-pitch-100 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-pitch-200/50">
                    暂无通知
                  </div>
                ) : (
                  notifications.map((n) => {
                    const Icon = notificationIcons[n.type];
                    return (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={cn(
                          'flex gap-3 border-b border-trophy-500/5 px-4 py-3 cursor-pointer transition-colors hover:bg-card-hover',
                          !n.read && 'bg-trophy-500/5'
                        )}
                      >
                        <div
                          className={cn(
                            'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                            n.read
                              ? 'bg-pitch-800/50 text-pitch-200/50'
                              : 'bg-trophy-500/20 text-trophy-400'
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={cn(
                              'text-sm font-medium',
                              n.read ? 'text-pitch-100/70' : 'text-white'
                            )}
                          >
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-xs text-pitch-200/50 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="mt-1 text-[10px] text-pitch-200/30">
                            {formatTime(n.timestamp)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-trophy-500/20 bg-pitch-800/30 px-4 py-2">
          <Calendar className="h-4 w-4 text-trophy-400" />
          <span className="font-display text-sm font-semibold text-white">
            第 {currentWeek} 周
          </span>
        </div>

        <button
          onClick={advanceWeek}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-trophy-500 to-trophy-600 px-4 py-2 font-display text-sm font-semibold text-black shadow-lg shadow-trophy-500/20 transition-all hover:shadow-trophy-500/40 hover:brightness-110 active:scale-95"
        >
          <FastForward className="h-4 w-4" />
          下一周
        </button>
      </div>
    </header>
  );
}
