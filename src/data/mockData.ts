import type {
  GameState,
  Club,
  Player,
  Staff,
  Facility,
  League,
  Match,
  MatchEvent,
  TransferListing,
  TransferHistory,
  Notification,
  Position,
  StaffRole,
  Weather,
  MatchStatus,
  MatchEventType,
} from '@/types';
import { generateId, randomInRange, pickRandom } from '@/utils/helpers';

const SURNAMES = ['张', '王', '李', '赵', '刘', '陈', '杨', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗', '郑', '梁', '谢', '宋', '唐', '韩', '冯', '于', '董', '萧'];
const GIVEN_NAMES = ['伟', '芳', '娜', '敏', '静', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超', '秀英', '霞', '平', '刚', '桂英', '文', '华', '飞', '辉', '鑫', '浩', '宇', '俊', '博', '志远', '宇航', '家豪', '俊杰', '文博', '天佑', '子轩', '浩然', '子墨', '思远', '梓轩', '博文', '嘉豪', '子豪', '奕辰', '一鸣', '文博', '沐阳', '星辰', '雨泽', '皓轩', '志鹏', '宇航', '梓豪', '天佑', '子墨', '浩然', '子轩', '鑫鹏', '俊杰', '俊驰', '雨泽', '烨磊', '晟睿', '文昊', '修洁', '黎昕', '远航', '旭尧', '鸿涛', '伟祺', '荣轩', '越泽', '浩宇', '瑾瑜', '皓轩', '擎苍', '擎宇', '志泽', '睿渊', '楷瑞', '子轩', '弘文', '哲瀚', '雨泽', '鑫磊', '炎彬', '鹤轩', '越彬', '风华', '靖琪', '明辉', '伟诚', '明轩', '健柏', '修杰', '诚'];

const CLUB_CONFIGS = [
  { name: '雷霆FC', primary: '#1e3a8a', secondary: '#fbbf24', stadium: '雷霆球场' },
  { name: '烈焰联队', primary: '#dc2626', secondary: '#f97316', stadium: '烈焰竞技场' },
  { name: '银河竞技', primary: '#0f172a', secondary: '#38bdf8', stadium: '银河体育馆' },
  { name: '海狼FC', primary: '#0369a1', secondary: '#34d399', stadium: '海港球场' },
  { name: '铁壁FC', primary: '#374151', secondary: '#a855f7', stadium: '铁壁堡垒' },
  { name: '疾风FC', primary: '#059669', secondary: '#84cc16', stadium: '疾风球场' },
  { name: '雄狮FC', primary: '#b45309', secondary: '#fcd34d', stadium: '雄狮竞技场' },
  { name: '星耀FC', primary: '#7c3aed', secondary: '#ec4899', stadium: '星耀体育馆' },
];

function generateChineseName(): string {
  return pickRandom(SURNAMES) + pickRandom(GIVEN_NAMES);
}

function generatePlayer(clubId: string, position: Position, number: number): Player {
  const age = randomInRange(18, 34);
  const skills = {
    shooting: randomInRange(40, 90),
    passing: randomInRange(40, 90),
    defending: randomInRange(40, 90),
    stamina: randomInRange(40, 90),
  };
  const avgSkill = (skills.shooting + skills.passing + skills.defending + skills.stamina) / 4;
  const value = Math.round(avgSkill * avgSkill * age * 100);
  const wage = Math.round(avgSkill * age * 50);

  return {
    id: generateId(),
    clubId,
    name: generateChineseName(),
    age,
    nationality: '中国',
    position,
    number,
    skills,
    level: randomInRange(1, 5),
    exp: randomInRange(0, 999),
    expToNext: 1000,
    reputation: randomInRange(1, 100),
    value,
    wage,
    form: randomInRange(1, 100),
    morale: randomInRange(1, 100),
    injuryStatus: pickRandom(['fit', 'fit', 'fit', 'fit', 'minor', 'major', 'out']),
    contractYears: randomInRange(1, 5),
  };
}

function generateClubSquad(clubId: string): Player[] {
  const positions: Position[] = [
    'GK', 'GK', 'GK',
    'CB', 'CB', 'CB', 'CB',
    'LB', 'LB',
    'RB', 'RB',
    'CDM', 'CDM',
    'CM', 'CM', 'CM',
    'CAM',
    'LM',
    'RM',
    'ST', 'ST', 'ST',
  ];

  return positions.map((pos, idx) => generatePlayer(clubId, pos, idx + 1));
}

function generateStaff(clubId: string, role: StaffRole): Staff {
  return {
    id: generateId(),
    clubId,
    name: generateChineseName(),
    role,
    ability: randomInRange(40, 95),
    salary: randomInRange(5000, 50000),
  };
}

function generateClubStaff(clubId: string): Staff[] {
  const roles: StaffRole[] = ['president', 'manager', 'headCoach', 'assistantCoach', 'physio', 'scout'];
  return roles.map((role) => generateStaff(clubId, role));
}

function generateFacility(clubId: string, type: 'stadium' | 'trainingGround' | 'youthAcademy'): Facility {
  const config: Record<string, { name: string; minLevel: number; maxLevel: number; hasCapacity: boolean }> = {
    stadium: { name: '主球场', minLevel: 3, maxLevel: 5, hasCapacity: true },
    trainingGround: { name: '训练营', minLevel: 2, maxLevel: 4, hasCapacity: false },
    youthAcademy: { name: '青训营', minLevel: 1, maxLevel: 3, hasCapacity: false },
  };

  const cfg = config[type];
  const level = randomInRange(cfg.minLevel, cfg.maxLevel);

  return {
    id: generateId(),
    clubId,
    type,
    level,
    name: cfg.name,
    capacity: cfg.hasCapacity ? level * 10000 + randomInRange(0, 5000) : undefined,
    constructionProgress: 100,
  };
}

function generateClubFacilities(clubId: string): Facility[] {
  return [
    generateFacility(clubId, 'stadium'),
    generateFacility(clubId, 'trainingGround'),
    generateFacility(clubId, 'youthAcademy'),
  ];
}

function generateMatchEvent(matchId: string, minute: number, type: MatchEventType, clubId?: string, playerId?: string, playerName?: string): MatchEvent {
  const descriptions: Record<MatchEventType, string> = {
    goal: '精彩进球！',
    yellowCard: '黄牌警告',
    redCard: '红牌罚下',
    injury: '球员受伤',
    substitution: '换人调整',
    weather: '天气变化',
    controversy: '判罚争议',
    foul: '犯规',
  };

  return {
    id: generateId(),
    matchId,
    minute,
    type,
    clubId,
    playerId,
    playerName,
    description: descriptions[type],
    impact: randomInRange(-10, 10),
  };
}

function generateMatch(
  leagueId: string,
  round: number,
  homeClubId: string,
  awayClubId: string,
  status: MatchStatus,
  homePlayers: Player[],
  awayPlayers: Player[]
): Match {
  const events: MatchEvent[] = [];
  const homeScore = status === 'scheduled' ? 0 : randomInRange(0, 5);
  const awayScore = status === 'scheduled' ? 0 : randomInRange(0, 5);
  const minute = status === 'live' ? randomInRange(1, 89) : status === 'finished' ? 90 : 0;
  const weather: Weather = pickRandom(['sunny', 'cloudy', 'rainy', 'stormy', 'snowy']);

  if (status !== 'scheduled') {
    for (let i = 0; i < homeScore; i++) {
      const p = pickRandom(homePlayers.filter((pl) => pl.position !== 'GK'));
      events.push(generateMatchEvent(generateId(), randomInRange(1, minute), 'goal', homeClubId, p.id, p.name));
    }
    for (let i = 0; i < awayScore; i++) {
      const p = pickRandom(awayPlayers.filter((pl) => pl.position !== 'GK'));
      events.push(generateMatchEvent(generateId(), randomInRange(1, minute), 'goal', awayClubId, p.id, p.name));
    }
    const extraEvents = randomInRange(1, 6);
    for (let i = 0; i < extraEvents; i++) {
      const types: MatchEventType[] = ['yellowCard', 'substitution', 'foul', 'controversy'];
      const t = pickRandom(types);
      const isHome = Math.random() > 0.5;
      const players = isHome ? homePlayers : awayPlayers;
      const cid = isHome ? homeClubId : awayClubId;
      const p = pickRandom(players);
      events.push(generateMatchEvent(generateId(), randomInRange(1, minute), t, cid, p.id, p.name));
    }
  }

  return {
    id: generateId(),
    leagueId,
    round,
    homeClubId,
    awayClubId,
    homeScore,
    awayScore,
    possessionHome: status === 'scheduled' ? 50 : randomInRange(30, 70),
    possessionAway: status === 'scheduled' ? 50 : randomInRange(30, 70),
    foulsHome: status === 'scheduled' ? 0 : randomInRange(0, 15),
    foulsAway: status === 'scheduled' ? 0 : randomInRange(0, 15),
    yellowHome: status === 'scheduled' ? 0 : randomInRange(0, 4),
    yellowAway: status === 'scheduled' ? 0 : randomInRange(0, 4),
    redHome: status === 'scheduled' ? 0 : randomInRange(0, 1),
    redAway: status === 'scheduled' ? 0 : randomInRange(0, 1),
    shotsHome: status === 'scheduled' ? 0 : randomInRange(0, 20),
    shotsAway: status === 'scheduled' ? 0 : randomInRange(0, 20),
    status,
    minute,
    weather,
    events,
    createdAt: Date.now() - randomInRange(0, 7 * 24 * 3600 * 1000),
  };
}

export function generateMockData(): GameState {
  const leagueId = generateId();

  const clubs: Record<string, Club> = {};
  const clubIds: string[] = [];
  const players: Record<string, Player> = {};
  const staff: Record<string, Staff> = {};
  const facilities: Record<string, Facility> = {};

  CLUB_CONFIGS.forEach((cfg) => {
    const id = generateId();
    clubIds.push(id);
    clubs[id] = {
      id,
      name: cfg.name,
      logo: '',
      stadiumName: cfg.stadium,
      primaryColor: cfg.primary,
      secondaryColor: cfg.secondary,
      funds: randomInRange(5000000, 50000000),
      totalAssets: randomInRange(50000000, 500000000),
      reputation: randomInRange(1, 100),
      popularity: randomInRange(1, 100),
      fans: randomInRange(50000, 5000000),
      youthOutput: randomInRange(1, 100),
      boardSatisfaction: randomInRange(1, 100),
      foundedYear: randomInRange(1950, 2010),
      leagueId,
    };

    const squad = generateClubSquad(id);
    squad.forEach((p) => {
      players[p.id] = p;
    });

    const clubStaff = generateClubStaff(id);
    clubStaff.forEach((s) => {
      staff[s.id] = s;
    });

    const clubFacilities = generateClubFacilities(id);
    clubFacilities.forEach((f) => {
      facilities[f.id] = f;
    });
  });

  const standings = clubIds.map((clubId) => ({
    clubId,
    played: 5,
    won: randomInRange(0, 5),
    drawn: randomInRange(0, 5),
    lost: randomInRange(0, 5),
    goalsFor: randomInRange(0, 15),
    goalsAgainst: randomInRange(0, 15),
    points: randomInRange(0, 15),
    form: Array.from({ length: 5 }, () => pickRandom<'W' | 'D' | 'L'>(['W', 'D', 'L'])),
  }));
  standings.sort((a, b) => b.points - a.points);

  const leagues: Record<string, League> = {
    [leagueId]: {
      id: leagueId,
      name: '超级联赛',
      season: '2025-2026',
      currentRound: 6,
      totalRounds: 30,
      clubs: clubIds,
      standings,
    },
  };

  const matches: Record<string, Match> = {};
  const allPlayers = Object.values(players);
  const playerByClub: Record<string, Player[]> = {};
  clubIds.forEach((cid) => {
    playerByClub[cid] = allPlayers.filter((p) => p.clubId === cid);
  });

  const matchConfigs: Array<{ round: number; status: MatchStatus; count: number }> = [
    { round: 5, status: 'finished', count: 5 },
    { round: 6, status: 'live', count: 3 },
    { round: 7, status: 'scheduled', count: 2 },
  ];

  matchConfigs.forEach(({ round, status, count }) => {
    for (let i = 0; i < count; i++) {
      let homeIdx = randomInRange(0, clubIds.length - 1);
      let awayIdx = randomInRange(0, clubIds.length - 1);
      while (awayIdx === homeIdx) {
        awayIdx = randomInRange(0, clubIds.length - 1);
      }
      const m = generateMatch(
        leagueId,
        round,
        clubIds[homeIdx],
        clubIds[awayIdx],
        status,
        playerByClub[clubIds[homeIdx]],
        playerByClub[clubIds[awayIdx]]
      );
      matches[m.id] = m;
    }
  });

  const transferListings: Record<string, TransferListing> = {};
  const listedPlayerIds = new Set<string>();
  const playerList = Object.values(players);
  while (listedPlayerIds.size < 5) {
    const p = pickRandom(playerList);
    if (listedPlayerIds.has(p.id)) continue;
    listedPlayerIds.add(p.id);
    const askingPrice = Math.round(p.value * (1 + randomInRange(-10, 20) / 100));
    const listingId = generateId();
    transferListings[listingId] = {
      id: listingId,
      playerId: p.id,
      sellerClubId: p.clubId,
      askingPrice,
      suggestedPriceMin: Math.round(p.value * 0.8),
      suggestedPriceMax: Math.round(p.value * 1.2),
      listedAt: Date.now() - randomInRange(1, 10) * 24 * 3600 * 1000,
      status: 'listed',
      bids: Array.from({ length: randomInRange(0, 3) }, () => ({
        bidderClubId: pickRandom(clubIds.filter((cid) => cid !== p.clubId)),
        amount: Math.round(askingPrice * randomInRange(70, 120) / 100),
        timestamp: Date.now() - randomInRange(1, 5) * 24 * 3600 * 1000,
      })),
    };
  }

  const transferHistory: TransferHistory[] = Array.from({ length: 20 }, () => {
    let fromIdx = randomInRange(0, clubIds.length - 1);
    let toIdx = randomInRange(0, clubIds.length - 1);
    while (toIdx === fromIdx) {
      toIdx = randomInRange(0, clubIds.length - 1);
    }
    const p = pickRandom(playerByClub[clubIds[fromIdx]]);
    return {
      id: generateId(),
      playerId: p.id,
      playerName: p.name,
      fromClubId: clubIds[fromIdx],
      fromClubName: clubs[clubIds[fromIdx]].name,
      toClubId: clubIds[toIdx],
      toClubName: clubs[clubIds[toIdx]].name,
      price: Math.round(p.value * randomInRange(50, 150) / 100),
      timestamp: Date.now() - randomInRange(1, 180) * 24 * 3600 * 1000,
    };
  });

  const globalPlayerPrices: Array<{ position: Position; age: number; avgPrice: number; date: number }> = [];
  const allPositions: Position[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST', 'CF', 'LW', 'RW'];
  for (let i = 0; i < 50; i++) {
    const pos = pickRandom(allPositions);
    const age = randomInRange(18, 34);
    globalPlayerPrices.push({
      position: pos,
      age,
      avgPrice: age * 10000 + randomInRange(100000, 5000000),
      date: Date.now() - randomInRange(1, 90) * 24 * 3600 * 1000,
    });
  }

  const notifications: Notification[] = [
    {
      id: generateId(),
      type: 'match',
      title: '比赛战报',
      message: '您的球队刚刚完成了一场精彩的比赛！',
      timestamp: Date.now() - 3600 * 1000,
      read: false,
    },
    {
      id: generateId(),
      type: 'transfer',
      title: '转会市场',
      message: '有新的球员出现在转会市场上，快去看看吧！',
      timestamp: Date.now() - 2 * 3600 * 1000,
      read: false,
    },
    {
      id: generateId(),
      type: 'board',
      title: '董事会通知',
      message: '董事会对您的工作表现满意，继续保持！',
      timestamp: Date.now() - 24 * 3600 * 1000,
      read: true,
    },
  ];

  return {
    currentClubId: clubIds[0],
    currentWeek: 6,
    currentDate: '2026-06-07',
    clubs,
    players,
    staff,
    facilities,
    leagues,
    matches,
    transferListings,
    transferHistory,
    weeklyReports: [],
    notifications,
    globalPlayerPrices,
    transferStormActive: false,
    transferStormMultiplier: 1,
  };
}
