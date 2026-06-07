import type {
  Match,
  MatchEvent,
  Player,
  Club,
  Staff,
  Weather,
  MatchEventType,
  Position,
} from '@/types';
import { calcTeamStrength } from './playerRating';
import { generateId, pickRandom } from '@/utils/helpers';

const WEATHERS: Weather[] = ['sunny', 'cloudy', 'rainy', 'stormy', 'snowy'];

const WEATHER_PENALTY: Record<Weather, number> = {
  sunny: 0,
  cloudy: -0.005,
  rainy: -0.015,
  stormy: -0.03,
  snowy: -0.025,
};

function getClubPlayers(
  clubId: string,
  players: Record<string, Player>
): Player[] {
  return Object.values(players).filter(
    (p) => p.clubId === clubId && p.injuryStatus !== 'out'
  );
}

function pickPlayerByPosition(
  clubId: string,
  players: Record<string, Player>,
  positions: Position[]
): Player | null {
  const clubPlayers = getClubPlayers(clubId, players).filter((p) =>
    positions.includes(p.position)
  );
  if (clubPlayers.length === 0) {
    const fallback = getClubPlayers(clubId, players);
    return fallback.length > 0 ? pickRandom(fallback) : null;
  }
  return pickRandom(clubPlayers);
}

function pickAttacker(clubId: string, players: Record<string, Player>): Player | null {
  return pickPlayerByPosition(clubId, players, ['ST', 'CF', 'LW', 'RW', 'CAM']);
}

function pickMidfielder(clubId: string, players: Record<string, Player>): Player | null {
  return pickPlayerByPosition(clubId, players, ['CM', 'CDM', 'LM', 'RM', 'CAM']);
}

function pickDefender(clubId: string, players: Record<string, Player>): Player | null {
  return pickPlayerByPosition(clubId, players, ['CB', 'LB', 'RB', 'CDM', 'GK']);
}

function pickAnyPlayer(clubId: string, players: Record<string, Player>): Player | null {
  const list = getClubPlayers(clubId, players);
  return list.length > 0 ? pickRandom(list) : null;
}

export function createMatch(
  leagueId: string,
  round: number,
  homeClubId: string,
  awayClubId: string,
  _clubs: Record<string, Club>
): Match {
  return {
    id: generateId(),
    leagueId,
    round,
    homeClubId,
    awayClubId,
    homeScore: 0,
    awayScore: 0,
    possessionHome: 50,
    possessionAway: 50,
    foulsHome: 0,
    foulsAway: 0,
    yellowHome: 0,
    yellowAway: 0,
    redHome: 0,
    redAway: 0,
    shotsHome: 0,
    shotsAway: 0,
    status: 'scheduled',
    minute: 0,
    weather: pickRandom(WEATHERS),
    events: [],
    createdAt: Date.now(),
  };
}

function createEvent(
  matchId: string,
  minute: number,
  type: MatchEventType,
  description: string,
  clubId?: string,
  playerId?: string,
  playerName?: string,
  impact?: number
): MatchEvent {
  return {
    id: generateId(),
    matchId,
    minute,
    type,
    clubId,
    playerId,
    playerName,
    description,
    impact,
  };
}

export function simulateMatchMinute(
  match: Match,
  players: Record<string, Player>,
  _clubs: Record<string, Club>,
  staff: Record<string, Staff>
): { match: Match; events: MatchEvent[] } {
  const newEvents: MatchEvent[] = [];
  const updatedMatch: Match = { ...match, events: [...match.events] };

  if (updatedMatch.status !== 'live' && updatedMatch.status !== 'scheduled') {
    return { match: updatedMatch, events: newEvents };
  }

  updatedMatch.status = 'live';
  updatedMatch.minute = Math.min(updatedMatch.minute + 1, 90);

  const homeStrength = calcTeamStrength(updatedMatch.homeClubId, players, staff);
  const awayStrength = calcTeamStrength(updatedMatch.awayClubId, players, staff);

  const possessionHome =
    50 + (homeStrength.midfield - awayStrength.midfield) * 0.5;
  updatedMatch.possessionHome = Math.max(20, Math.min(80, possessionHome));
  updatedMatch.possessionAway = 100 - updatedMatch.possessionHome;

  const weatherPenalty = WEATHER_PENALTY[updatedMatch.weather];

  const homeShotProb =
    (homeStrength.attack / (homeStrength.attack + awayStrength.defense)) * 0.12 +
    weatherPenalty;
  const awayShotProb =
    (awayStrength.attack / (awayStrength.attack + homeStrength.defense)) * 0.12 +
    weatherPenalty;

  const homeHitRate = 0.3 + (Math.random() - 0.5) * 0.1 - awayStrength.defense * 0.003;
  const awayHitRate = 0.3 + (Math.random() - 0.5) * 0.1 - homeStrength.defense * 0.003;

  const defenseDiff = Math.abs(homeStrength.defense - awayStrength.defense);
  const foulProb = 0.04 * (1 + defenseDiff / 100);

  if (Math.random() < homeShotProb) {
    updatedMatch.shotsHome++;
    const attacker = pickAttacker(updatedMatch.homeClubId, players);
    const assister = pickMidfielder(updatedMatch.homeClubId, players);
    if (Math.random() < Math.max(0.05, homeHitRate)) {
      updatedMatch.homeScore++;
      if (attacker) {
        newEvents.push(
          createEvent(
            updatedMatch.id,
            updatedMatch.minute,
            'goal',
            `进球！${attacker.name} 得分！`,
            updatedMatch.homeClubId,
            attacker.id,
            attacker.name,
            1
          )
        );
      }
      if (assister && assister.id !== attacker?.id && Math.random() < 0.6) {
        newEvents.push(
          createEvent(
            updatedMatch.id,
            updatedMatch.minute,
            'goal',
            `助攻来自 ${assister.name}`,
            updatedMatch.homeClubId,
            assister.id,
            assister.name,
            0.5
          )
        );
      }
    }
  }

  if (Math.random() < awayShotProb) {
    updatedMatch.shotsAway++;
    const attacker = pickAttacker(updatedMatch.awayClubId, players);
    const assister = pickMidfielder(updatedMatch.awayClubId, players);
    if (Math.random() < Math.max(0.05, awayHitRate)) {
      updatedMatch.awayScore++;
      if (attacker) {
        newEvents.push(
          createEvent(
            updatedMatch.id,
            updatedMatch.minute,
            'goal',
            `进球！${attacker.name} 得分！`,
            updatedMatch.awayClubId,
            attacker.id,
            attacker.name,
            1
          )
        );
      }
      if (assister && assister.id !== attacker?.id && Math.random() < 0.6) {
        newEvents.push(
          createEvent(
            updatedMatch.id,
            updatedMatch.minute,
            'goal',
            `助攻来自 ${assister.name}`,
            updatedMatch.awayClubId,
            assister.id,
            assister.name,
            0.5
          )
        );
      }
    }
  }

  if (Math.random() < foulProb) {
    const homeFoul = Math.random() < 0.5;
    const clubId = homeFoul ? updatedMatch.homeClubId : updatedMatch.awayClubId;
    const defender = pickDefender(clubId, players) || pickAnyPlayer(clubId, players);

    if (homeFoul) {
      updatedMatch.foulsHome++;
    } else {
      updatedMatch.foulsAway++;
    }

    if (defender) {
      newEvents.push(
        createEvent(
          updatedMatch.id,
          updatedMatch.minute,
          'foul',
          `${defender.name} 犯规`,
          clubId,
          defender.id,
          defender.name
        )
      );
    }

    if (Math.random() < 0.35) {
      if (homeFoul) {
        updatedMatch.yellowHome++;
      } else {
        updatedMatch.yellowAway++;
      }
      if (defender) {
        newEvents.push(
          createEvent(
            updatedMatch.id,
            updatedMatch.minute,
            'yellowCard',
            `${defender.name} 吃到黄牌`,
            clubId,
            defender.id,
            defender.name
          )
        );
      }

      if (Math.random() < 0.08) {
        if (homeFoul) {
          updatedMatch.redHome++;
        } else {
          updatedMatch.redAway++;
        }
        if (defender) {
          newEvents.push(
            createEvent(
              updatedMatch.id,
              updatedMatch.minute,
              'redCard',
              `${defender.name} 累计两黄被罚下！`,
              clubId,
              defender.id,
              defender.name,
              -1
            )
          );
        }
      }
    }
  }

  if (Math.random() < 0.01) {
    const clubId = Math.random() < 0.5 ? updatedMatch.homeClubId : updatedMatch.awayClubId;
    const victim = pickAnyPlayer(clubId, players);
    if (victim) {
      newEvents.push(
        createEvent(
          updatedMatch.id,
          updatedMatch.minute,
          'injury',
          `${victim.name} 受伤了！`,
          clubId,
          victim.id,
          victim.name,
          -1
        )
      );
    }
  }

  if (Math.random() < 0.005) {
    const newWeather = pickRandom(WEATHERS);
    if (newWeather !== updatedMatch.weather) {
      updatedMatch.weather = newWeather;
      newEvents.push(
        createEvent(
          updatedMatch.id,
          updatedMatch.minute,
          'weather',
          `天气变化：${newWeather}`
        )
      );
    }
  }

  if (Math.random() < 0.008) {
    newEvents.push(
      createEvent(
        updatedMatch.id,
        updatedMatch.minute,
        'controversy',
        '裁判出现争议判罚！'
      )
    );
  }

  updatedMatch.events.push(...newEvents);

  if (updatedMatch.minute >= 90) {
    updatedMatch.status = 'finished';
  }

  return { match: updatedMatch, events: newEvents };
}

export function finishMatch(match: Match): Match {
  return {
    ...match,
    status: 'finished',
    minute: 90,
  };
}

function levelUpPlayer(player: Player): Player {
  const updated = { ...player };
  updated.level++;
  updated.exp -= updated.expToNext;
  updated.expToNext = Math.floor(updated.expToNext * 1.5);
  const skillKeys: (keyof typeof updated.skills)[] = ['shooting', 'passing', 'defending', 'stamina'];
  const boosts = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < boosts; i++) {
    const key = pickRandom(skillKeys);
    updated.skills = { ...updated.skills, [key]: updated.skills[key] + 1 };
  }
  return updated;
}

export function distributeExp(
  match: Match,
  players: Record<string, Player>,
  _clubs: Record<string, Club>
): Record<string, Player> {
  if (!match) return players;

  const updatedPlayers: Record<string, Player> = { ...players };
  const homeClubId = match.homeClubId;
  const awayClubId = match.awayClubId;

  let homeExp = 15;
  let awayExp = 15;
  if (match.homeScore > match.awayScore) {
    homeExp = 30;
    awayExp = 5;
  } else if (match.awayScore > match.homeScore) {
    homeExp = 5;
    awayExp = 30;
  }

  const goalEvents = match.events.filter((e) => e.type === 'goal');

  function addExpToPlayer(playerId: string, amount: number) {
    if (!updatedPlayers[playerId]) return;
    let p = { ...updatedPlayers[playerId], exp: updatedPlayers[playerId].exp + amount };
    while (p.exp >= p.expToNext) {
      p = levelUpPlayer(p);
    }
    updatedPlayers[playerId] = p;
  }

  for (const pid of Object.keys(updatedPlayers)) {
    const p = updatedPlayers[pid];
    if (p.clubId === homeClubId) {
      addExpToPlayer(pid, homeExp);
    } else if (p.clubId === awayClubId) {
      addExpToPlayer(pid, awayExp);
    }
  }

  for (const event of goalEvents) {
    if (event.playerId) {
      if (event.impact === 1) {
        addExpToPlayer(event.playerId, 10);
      } else if (event.impact === 0.5) {
        addExpToPlayer(event.playerId, 5);
      }
    }
  }

  return updatedPlayers;
}
