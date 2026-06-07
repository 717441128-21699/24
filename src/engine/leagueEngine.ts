import type { Match, Club, League } from '@/types';
import { createMatch, simulateMatchMinute, finishMatch, distributeExp } from './matchEngine';
import type { Player, Staff, MatchEvent } from '@/types';

export function generateRoundRobinFixtures(
  leagueId: string,
  clubIds: string[],
  startRound: number,
  totalRounds: number,
  clubs: Record<string, Club>
): Match[] {
  const matches: Match[] = [];
  const n = clubIds.length;
  if (n < 2) return matches;

  const teams = [...clubIds];
  if (n % 2 === 1) teams.push('__BYE__');

  const numRounds = teams.length - 1;
  const matchesPerRound = teams.length / 2;

  for (let round = 0; round < Math.min(numRounds, totalRounds - startRound + 1); round++) {
    const actualRound = startRound + round;
    for (let m = 0; m < matchesPerRound; m++) {
      const homeIdx = m;
      const awayIdx = teams.length - 1 - m;
      const home = teams[homeIdx];
      const away = teams[awayIdx];
      if (home !== '__BYE__' && away !== '__BYE__') {
        const isHomeFirst = (round + m) % 2 === 0;
        matches.push(
          createMatch(
            leagueId,
            actualRound,
            isHomeFirst ? home : away,
            isHomeFirst ? away : home,
            clubs
          )
        );
      }
    }
    const first = teams[0];
    teams.splice(0, 1);
    teams.splice(teams.length - 1, 0, first);
  }
  return matches;
}

export function generateMissingFixtures(
  league: League,
  clubs: Record<string, Club>,
  existingMatches: Record<string, Match>
): Match[] {
  const existingForLeague = Object.values(existingMatches).filter(
    (m) => m.leagueId === league.id
  );
  const maxExistingRound = existingForLeague.reduce(
    (m, x) => Math.max(m, x.round),
    0
  );
  if (maxExistingRound >= league.totalRounds) return [];
  const nextRound = Math.max(league.currentRound, maxExistingRound + 1);
  const remaining = league.totalRounds - nextRound + 1;
  return generateRoundRobinFixtures(
    league.id,
    league.clubs,
    nextRound,
    remaining,
    clubs
  );
}

export interface SimulateRoundResult {
  completed: number;
  matches: Match[];
  updatedPlayers: Record<string, Player>;
  allEvents: MatchEvent[];
  standingsDelta: Array<{
    clubId: string;
    won: number;
    drawn: number;
    lost: number;
    gf: number;
    ga: number;
    points: number;
    form: 'W' | 'D' | 'L';
  }>;
}

export function simulateEntireRound(
  leagueId: string,
  round: number,
  existingMatches: Record<string, Match>,
  players: Record<string, Player>,
  clubs: Record<string, Club>,
  staff: Record<string, Staff>
): SimulateRoundResult {
  const roundMatches = Object.values(existingMatches).filter(
    (m) => m.leagueId === leagueId && m.round === round
  );
  let currentPlayers = { ...players };
  const allEvents: MatchEvent[] = [];
  const finalMatches: Match[] = [];
  const standingsDelta: SimulateRoundResult['standingsDelta'] = [];

  for (const baseMatch of roundMatches) {
    let match = { ...baseMatch };
    if (match.status === 'scheduled') match.status = 'live';
    let safetyCounter = 0;
    while (match.status !== 'finished' && safetyCounter < 200) {
      const res = simulateMatchMinute(match, currentPlayers, clubs, staff);
      match = res.match;
      allEvents.push(...res.events);
      safetyCounter++;
    }
    if (match.minute >= 90) {
      Object.assign(match, finishMatch(match));
    }
    currentPlayers = distributeExp(match, currentPlayers, clubs);
    finalMatches.push(match);

    const homeResult: 'W' | 'D' | 'L' =
      match.homeScore > match.awayScore
        ? 'W'
        : match.homeScore === match.awayScore
        ? 'D'
        : 'L';
    const awayResult: 'W' | 'D' | 'L' =
      match.awayScore > match.homeScore
        ? 'W'
        : match.awayScore === match.homeScore
        ? 'D'
        : 'L';

    standingsDelta.push({
      clubId: match.homeClubId,
      won: homeResult === 'W' ? 1 : 0,
      drawn: homeResult === 'D' ? 1 : 0,
      lost: homeResult === 'L' ? 1 : 0,
      gf: match.homeScore,
      ga: match.awayScore,
      points: homeResult === 'W' ? 3 : homeResult === 'D' ? 1 : 0,
      form: homeResult,
    });
    standingsDelta.push({
      clubId: match.awayClubId,
      won: awayResult === 'W' ? 1 : 0,
      drawn: awayResult === 'D' ? 1 : 0,
      lost: awayResult === 'L' ? 1 : 0,
      gf: match.awayScore,
      ga: match.homeScore,
      points: awayResult === 'W' ? 3 : awayResult === 'D' ? 1 : 0,
      form: awayResult,
    });
  }

  return {
    completed: finalMatches.length,
    matches: finalMatches,
    updatedPlayers: currentPlayers,
    allEvents,
    standingsDelta,
  };
}
