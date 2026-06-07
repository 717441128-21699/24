import type { Position, StaffRole, Weather, MatchEventType } from '@/types';

export function formatCurrency(n: number): string {
  const wan = n / 10000;
  return wan.toLocaleString('zh-CN', { maximumFractionDigits: 2 }) + '万欧元';
}

export function formatNumber(n: number): string {
  return n.toLocaleString('zh-CN');
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getPositionLabel(p: Position): string {
  const map: Record<Position, string> = {
    GK: '门将',
    CB: '中后卫',
    LB: '左后卫',
    RB: '右后卫',
    CDM: '后腰',
    CM: '中场',
    CAM: '前腰',
    LM: '左边前卫',
    RM: '右边前卫',
    ST: '中锋',
    CF: '影锋',
    LW: '左边锋',
    RW: '右边锋',
  };
  return map[p];
}

export function getStaffRoleLabel(r: StaffRole): string {
  const map: Record<StaffRole, string> = {
    president: '主席',
    manager: '经理',
    headCoach: '主教练',
    assistantCoach: '助理教练',
    physio: '队医',
    scout: '球探',
  };
  return map[r];
}

export function getWeatherLabel(w: Weather): string {
  const map: Record<Weather, string> = {
    sunny: '晴朗',
    cloudy: '多云',
    rainy: '下雨',
    stormy: '暴风雨',
    snowy: '下雪',
  };
  return map[w];
}

export function getMatchEventTypeLabel(t: MatchEventType): string {
  const map: Record<MatchEventType, string> = {
    goal: '进球',
    yellowCard: '黄牌',
    redCard: '红牌',
    injury: '受伤',
    substitution: '换人',
    weather: '天气',
    controversy: '争议',
    foul: '犯规',
  };
  return map[t];
}
