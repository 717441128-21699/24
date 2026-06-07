import { useState, useMemo, useRef } from 'react';
import { useGameStore } from '@/store';
import { WeeklyReport, PlayerSkills } from '@/types';
import {
  FileBarChart,
  Trophy,
  TrendingUp,
  Wallet,
  Users,
  Download,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Target,
  Footprints,
  Shield,
  Zap,
  Ticket,
  Handshake,
  ShoppingBag,
  Repeat,
  Banknote,
  Wrench,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'team', label: '球队能力', icon: Trophy, color: 'text-amber-400' },
  { id: 'league', label: '联赛走势', icon: TrendingUp, color: 'text-sky-400' },
  { id: 'finance', label: '财务收支', icon: Wallet, color: 'text-emerald-400' },
] as const;
type TabId = (typeof TABS)[number]['id'];

function RadarChart({ data }: { data: PlayerSkills }) {
  const skills = [
    { key: 'shooting', label: '射门', angle: -90 },
    { key: 'passing', label: '传球', angle: -18 },
    { key: 'defending', label: '防守', angle: 54 },
    { key: 'stamina', label: '体能', angle: 126 },
    { key: 'pace', label: '速度', angle: 198 },
  ] as const;
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const r = 85;
  const avgVal = Math.round((data.shooting + data.passing + data.defending + data.stamina) / 4);
  const values = { shooting: data.shooting, passing: data.passing, defending: data.defending, stamina: data.stamina, pace: Math.round((data.shooting + data.stamina) / 2) };

  const pt = (angle: number, val: number) => {
    const rad = (angle * Math.PI) / 180;
    const rr = (r * val) / 100;
    return [cx + rr * Math.cos(rad), cy + rr * Math.sin(rad)];
  };
  const pathPoints = skills.map((s) => pt(s.angle, values[s.key])).join(' L ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.25, 0.5, 0.75, 1].map((f, i) => (
        <polygon
          key={i}
          points={skills.map((s) => pt(s.angle, 100 * f).join(',')).join(' ')}
          fill="none"
          stroke="#2a313c"
          strokeWidth="1"
        />
      ))}
      {skills.map((s, i) => {
        const [x, y] = pt(s.angle, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#2a313c" strokeWidth="1" />;
      })}
      <polygon
        points={pathPoints}
        fill="rgba(212, 160, 23, 0.25)"
        stroke="#d4a017"
        strokeWidth="2"
      />
      {skills.map((s, i) => {
        const [x, y] = pt(s.angle, values[s.key]);
        return <circle key={i} cx={x} cy={y} r="4" fill="#d4a017" />;
      })}
      {skills.map((s, i) => {
        const [lx, ly] = pt(s.angle, 118);
        const [vx, vy] = pt(s.angle, values[s.key] + 8);
        return (
          <g key={i}>
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#94a3b8" fontSize="11">
              {s.label}
            </text>
            <text x={vx} y={vy} textAnchor="middle" dominantBaseline="middle" fill="#d4a017" fontSize="10" fontWeight="bold">
              {values[s.key]}
            </text>
          </g>
        );
      })}
      <text x={cx} y={cy - 6} textAnchor="middle" fill="#64748b" fontSize="11">综合</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fill="#d4a017" fontSize="22" fontWeight="bold" className="font-display glow-number">
        {avgVal}
      </text>
    </svg>
  );
}

function TopPlayersBar({ report }: { report: WeeklyReport }) {
  const max = Math.max(...report.topPerformers.map((p) => p.rating), 1);
  const colors = ['from-amber-500 to-yellow-600', 'from-slate-300 to-slate-500', 'from-orange-600 to-orange-800', 'from-sky-500 to-blue-600', 'from-purple-500 to-fuchsia-600'];
  const medals = ['🥇', '🥈', '🥉', '', ''];

  return (
    <div className="space-y-2.5">
      {report.topPerformers.map((p, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-7 text-center text-sm">{medals[i] || `#${i + 1}`}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-white font-medium truncate">{p.playerName}</span>
              <span className="text-amber-400 font-display font-bold ml-2 ticker-value">{p.rating}</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={cn('h-full rounded-full bg-gradient-to-r', colors[i])}
                style={{ width: (p.rating / max) * 100 + '%' }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function LineChart({ points }: { points: number[] }) {
  const w = 400;
  const h = 180;
  const pad = { l: 32, r: 16, t: 16, b: 24 };
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = Math.max(max - min, 1);
  const xs = (i: number) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(points.length - 1, 1);
  const ys = (v: number) => pad.t + (h - pad.t - pad.b) * (1 - (v - min) / range);

  const path = points.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xs(i)} ${ys(v)}`).join(' ');
  const area = `${path} L ${xs(points.length - 1)} ${h - pad.b} L ${xs(0)} ${h - pad.b} Z`;

  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
        const y = pad.t + (h - pad.t - pad.b) * f;
        const val = Math.round(max - range * f);
        return (
          <g key={i}>
            <line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="#1e293b" strokeDasharray="4 4" />
            <text x={pad.l - 6} y={y + 3} textAnchor="end" fill="#64748b" fontSize="10">{val}</text>
          </g>
        );
      })}
      {points.map((_, i) => (
        <text key={i} x={xs(i)} y={h - 8} textAnchor="middle" fill="#64748b" fontSize="10">W{i + 1}</text>
      ))}
      <path d={area} fill="url(#lineFill)" />
      <path d={path} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
      {points.map((v, i) => (
        <g key={i}>
          <circle cx={xs(i)} cy={ys(v)} r="4" fill="#0D1117" stroke="#38bdf8" strokeWidth="2" />
          <text x={xs(i)} y={ys(v) - 8} textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="bold">{v}</text>
        </g>
      ))}
    </svg>
  );
}

function TeamTab({ report }: { report: WeeklyReport }) {
  const skillDetails = [
    { icon: Target, label: '射门', val: report.radarData.shooting, color: 'text-red-400' },
    { icon: Footprints, label: '传球', val: report.radarData.passing, color: 'text-sky-400' },
    { icon: Shield, label: '防守', val: report.radarData.defending, color: 'text-emerald-400' },
    { icon: Zap, label: '体能', val: report.radarData.stamina, color: 'text-amber-400' },
  ];
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
          <Trophy size={18} className="text-amber-400" /> 球队四维能力
        </h3>
        <div className="flex justify-center">
          <RadarChart data={report.radarData} />
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {skillDetails.map((s) => (
            <div key={s.label} className="bg-slate-800/50 rounded-lg p-3 flex items-center gap-3">
              <s.icon size={18} className={s.color} />
              <div>
                <div className="text-xs text-slate-400">{s.label}</div>
                <div className={cn('font-display font-bold text-lg', s.color)}>{s.val}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
          <Users size={18} className="text-purple-400" /> Top 5 球员评分
        </h3>
        <TopPlayersBar report={report} />
      </div>
    </div>
  );
}

function LeagueTab({ report }: { report: WeeklyReport }) {
  const currentClubId = useGameStore((s) => s.currentClubId);
  const clubs = useGameStore((s) => s.clubs);
  const matchesObj = useGameStore((s) => s.matches);
  const getClubMatches = useGameStore((s) => s.getClubMatches);

  const clubMatches = useMemo(() => {
    return getClubMatches(currentClubId)
      .filter((m) => m.status === 'finished')
      .slice(0, 5);
  }, [getClubMatches, currentClubId, matchesObj]);
  const latest = report.pointsHistory[report.pointsHistory.length - 1] || 0;
  const prev = report.pointsHistory[report.pointsHistory.length - 2] || latest;
  const diff = latest - prev;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <TrendingUp size={18} className="text-sky-400" /> 积分走势
          </h3>
          <div className="text-right">
            <div className="text-xs text-slate-400">当前积分</div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-display font-bold text-sky-400 glow-number ticker-value">{latest}</span>
              {diff !== 0 && (
                <span className={cn('text-sm font-semibold', diff > 0 ? 'text-emerald-400' : 'text-red-400')}>
                  {diff > 0 ? '▲' : '▼'} {Math.abs(diff)}
                </span>
              )}
            </div>
          </div>
        </div>
        <LineChart points={report.pointsHistory} />
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
          <Calendar size={18} className="text-purple-400" /> 最近比赛
        </h3>
        <div className="space-y-2">
          {clubMatches.length === 0 && (
            <div className="text-center text-slate-500 py-8 text-sm">暂无比赛记录</div>
          )}
          {clubMatches.map((m) => {
            const isHome = m.homeClubId === currentClubId;
            const home = clubs[m.homeClubId];
            const away = clubs[m.awayClubId];
            const won = isHome ? m.homeScore > m.awayScore : m.awayScore > m.homeScore;
            const drawn = m.homeScore === m.awayScore;
            return (
              <div key={m.id} className="flex items-center justify-between bg-slate-800/50 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3 flex-1">
                  <span className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                    won ? 'bg-emerald-500/20 text-emerald-400' : drawn ? 'bg-slate-500/20 text-slate-400' : 'bg-red-500/20 text-red-400'
                  )}>
                    {won ? 'W' : drawn ? 'D' : 'L'}
                  </span>
                  <span className="text-sm text-slate-300 truncate">第 {m.round} 轮</span>
                </div>
                <div className="flex items-center gap-3 flex-1 justify-end">
                  <span className="text-sm text-white text-right">{home?.name}</span>
                  <span className="font-display font-bold text-amber-400 px-3">
                    {m.homeScore} - {m.awayScore}
                  </span>
                  <span className="text-sm text-white">{away?.name}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FinanceTab({ report }: { report: WeeklyReport }) {
  const f = report.finances;
  const incomes = [
    { icon: Ticket, label: '门票收入', val: f.breakdown.ticketSales, color: 'text-amber-400', bar: 'from-amber-500 to-yellow-600' },
    { icon: Handshake, label: '赞助收入', val: f.breakdown.sponsorship, color: 'text-sky-400', bar: 'from-sky-500 to-blue-600' },
    { icon: ShoppingBag, label: '周边商品', val: f.breakdown.merchandise, color: 'text-purple-400', bar: 'from-purple-500 to-fuchsia-600' },
    { icon: Repeat, label: '转会收入', val: f.breakdown.transferIncome, color: 'text-emerald-400', bar: 'from-emerald-500 to-green-600' },
  ];
  const expenses = [
    { icon: Users, label: '球员工资', val: f.breakdown.playerWages, color: 'text-red-400' },
    { icon: Wrench, label: '设施维护', val: f.breakdown.facilityCosts, color: 'text-orange-400' },
    { icon: Repeat, label: '转会支出', val: f.breakdown.transferExpense, color: 'text-pink-400' },
  ];
  const maxIncome = Math.max(...incomes.map((i) => i.val), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 text-center">
          <div className="text-xs text-slate-400 mb-1">总收入</div>
          <div className="text-2xl font-display font-bold text-emerald-400 glow-number ticker-value">€ {f.income.toLocaleString()}</div>
        </div>
        <div className="glass-card rounded-2xl p-5 text-center">
          <div className="text-xs text-slate-400 mb-1">总支出</div>
          <div className="text-2xl font-display font-bold text-red-400 glow-number ticker-value">€ {f.expenses.toLocaleString()}</div>
        </div>
        <div className="glass-card rounded-2xl p-5 text-center">
          <div className="text-xs text-slate-400 mb-1">净利润</div>
          <div className={cn(
            'text-2xl font-display font-bold glow-number ticker-value',
            f.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
          )}>
            {f.netProfit >= 0 ? '+' : ''}€ {f.netProfit.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
            <Wallet size={18} className="text-emerald-400" /> 收入构成
          </h3>
          <div className="space-y-3">
            {incomes.map((it) => (
              <div key={it.label}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="flex items-center gap-2 text-slate-300">
                    <it.icon size={14} className={it.color} />
                    {it.label}
                  </span>
                  <span className={cn('font-display font-semibold', it.color)}>€ {it.val.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full bg-gradient-to-r', it.bar)}
                    style={{ width: (it.val / maxIncome) * 100 + '%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
            <Banknote size={18} className="text-red-400" /> 支出明细
          </h3>
          <div className="space-y-2">
            {expenses.map((it) => (
              <div key={it.label} className="flex items-center justify-between bg-slate-800/50 rounded-lg px-4 py-3">
                <span className="flex items-center gap-2 text-slate-300">
                  <it.icon size={16} className={it.color} />
                  {it.label}
                </span>
                <span className={cn('font-display font-semibold', it.color)}>-€ {it.val.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReportCenter() {
  const [tab, setTab] = useState<TabId>('team');
  const reports = useGameStore((s) => s.weeklyReports);
  const generateWeeklyReport = useGameStore((s) => s.generateWeeklyReport);
  const currentWeek = useGameStore((s) => s.currentWeek);
  const reportRef = useRef<HTMLDivElement>(null);

  const safeReports = useMemo(() => {
    if (reports.length > 0) return reports;
    const r = generateWeeklyReport();
    return [r];
  }, [reports, generateWeeklyReport]);

  const [weekIdx, setWeekIdx] = useState(0);
  const currentReport = safeReports[weekIdx] || safeReports[0];

  const exportPDF = async () => {
    if (!reportRef.current) return;
    try {
      const jsPDFMod = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default as unknown as (
        element: HTMLElement,
        options?: { scale?: number; backgroundColor?: string; useCORS?: boolean; logging?: boolean }
      ) => Promise<HTMLCanvasElement>;
      const jsPDF = jsPDFMod.default || jsPDFMod.jsPDF;
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: '#0D1117',
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`俱乐部周报-第${currentReport.week}周.pdf`);
    } catch (err) {
      console.warn('PDF导出失败，降级为打印模式:', err);
      window.print();
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <FileBarChart className="text-amber-400" size={28} />
          <div>
            <h1 className="text-2xl font-display font-bold text-white">报告中心</h1>
            <p className="text-slate-400 text-sm">球队周报 · 数据分析</p>
          </div>
        </div>
        <button
          onClick={exportPDF}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:opacity-90 transition-opacity"
        >
          <Download size={16} />
          导出 PDF
        </button>
      </div>

      <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
        <button
          onClick={() => setWeekIdx(Math.min(weekIdx + 1, safeReports.length - 1))}
          disabled={weekIdx >= safeReports.length - 1}
          className="p-2 rounded-lg hover:bg-slate-700/50 disabled:opacity-30"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <div className="text-xs text-slate-400">第 {currentWeek} 周 · 周报</div>
          <div className="text-xl font-display font-bold text-amber-400">Week #{currentReport.week}</div>
        </div>
        <div className="flex gap-1">
          {safeReports.slice(0, Math.min(8, safeReports.length)).map((_, i) => (
            <button
              key={i}
              onClick={() => setWeekIdx(safeReports.length - 1 - i)}
              className={cn(
                'w-2.5 h-2.5 rounded-full transition-all',
                safeReports.length - 1 - i === weekIdx ? 'bg-amber-400 w-6' : 'bg-slate-600 hover:bg-slate-500'
              )}
            />
          ))}
        </div>
        <button
          onClick={() => setWeekIdx(Math.max(weekIdx - 1, 0))}
          disabled={weekIdx <= 0}
          className="p-2 rounded-lg hover:bg-slate-700/50 disabled:opacity-30"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="flex gap-2 bg-slate-800/40 p-1.5 rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all',
              tab === t.id
                ? 'bg-slate-700 text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            )}
          >
            <t.icon size={16} className={tab === t.id ? t.color : ''} />
            {t.label}
          </button>
        ))}
      </div>

      <div ref={reportRef}>
        {tab === 'team' && <TeamTab report={currentReport} />}
        {tab === 'league' && <LeagueTab report={currentReport} />}
        {tab === 'finance' && <FinanceTab report={currentReport} />}
      </div>
    </div>
  );
}
