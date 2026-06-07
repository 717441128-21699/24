import type { Player, Staff, Position } from '@/types';
import { clamp } from '@/utils/helpers';

export function calcPlayerRating(player: Player): number {
  const { defending, stamina, passing, shooting } = player.skills;
  const pos = player.position;

  let rating: number;

  if (pos === 'GK') {
    rating = defending * 0.4 + stamina * 0.25 + passing * 0.2 + shooting * 0.15;
  } else if (pos === 'CB' || pos === 'LB' || pos === 'RB') {
    rating = defending * 0.45 + stamina * 0.25 + passing * 0.2 + shooting * 0.1;
  } else if (pos === 'CDM') {
    rating = defending * 0.35 + passing * 0.3 + stamina * 0.25 + shooting * 0.1;
  } else if (pos === 'CM' || pos === 'CAM') {
    rating = passing * 0.35 + shooting * 0.25 + stamina * 0.25 + defending * 0.15;
  } else if (pos === 'LM' || pos === 'RM' || pos === 'LW' || pos === 'RW') {
    rating = shooting * 0.3 + passing * 0.3 + stamina * 0.25 + defending * 0.15;
  } else {
    rating = shooting * 0.45 + passing * 0.2 + stamina * 0.25 + defending * 0.1;
  }

  return clamp(Math.round(rating), 0, 100);
}

export function calcTeamStrength(
  clubId: string,
  players: Record<string, Player>,
  staff: Record<string, Staff>
): { overall: number; attack: number; midfield: number; defense: number; goalkeeper: number } {
  const clubPlayers = Object.values(players).filter((p) => p.clubId === clubId);
  const headCoach = Object.values(staff).find(
    (s) => s.clubId === clubId && s.role === 'headCoach'
  );
  const coachBonus = headCoach ? headCoach.ability / 200 : 0;

  const positions: Record<string, Position[]> = {
    goalkeeper: ['GK'],
    defense: ['CB', 'LB', 'RB'],
    midfield: ['CDM', 'CM', 'CAM', 'LM', 'RM'],
    attack: ['ST', 'CF', 'LW', 'RW'],
  };

  const getMaxRating = (posList: Position[]): number => {
    let max = 0;
    for (const player of clubPlayers) {
      if (posList.includes(player.position)) {
        const r = calcPlayerRating(player);
        if (r > max) max = r;
      }
    }
    return max;
  };

  const getAvgTopN = (posList: Position[], n: number): number => {
    const ratings: number[] = [];
    for (const player of clubPlayers) {
      if (posList.includes(player.position)) {
        ratings.push(calcPlayerRating(player));
      }
    }
    ratings.sort((a, b) => b - a);
    const top = ratings.slice(0, Math.min(n, ratings.length));
    if (top.length === 0) return 0;
    return top.reduce((sum, r) => sum + r, 0) / top.length;
  };

  const goalkeeper = getMaxRating(positions.goalkeeper);
  const defense = getAvgTopN(positions.defense, 4);
  const midfield = getAvgTopN(positions.midfield, 4);
  const attack = getAvgTopN(positions.attack, 2);

  const overall = (goalkeeper + defense + midfield + attack) / 4;

  return {
    overall: clamp(Math.round(overall * (1 + coachBonus)), 0, 100),
    attack: clamp(Math.round(attack * (1 + coachBonus)), 0, 100),
    midfield: clamp(Math.round(midfield * (1 + coachBonus)), 0, 100),
    defense: clamp(Math.round(defense * (1 + coachBonus)), 0, 100),
    goalkeeper: clamp(Math.round(goalkeeper * (1 + coachBonus)), 0, 100),
  };
}
