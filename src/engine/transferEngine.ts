import type {
  Player,
  Position,
  TransferListing,
  TransferHistory,
  Club,
} from '@/types';

function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function calcPlayerValue(
  player: Player,
  _globalPrices: Array<{ position: Position; age: number; avgPrice: number; date: number }>,
  stormMultiplier = 1
): number {
  const { shooting, passing, defending, stamina } = player.skills;
  const skillSum = shooting + passing + defending + stamina;
  const base = (skillSum / 4) * 10 * (1 + player.level * 0.1);

  let ageMultiplier = 1;
  if (player.age >= 22 && player.age <= 27) {
    ageMultiplier = 1.2;
  } else if (player.age >= 28 && player.age <= 30) {
    ageMultiplier = 1.0;
  } else if (player.age < 22) {
    ageMultiplier = 0.9;
  } else {
    ageMultiplier = 0.8;
  }

  let positionMultiplier = 1;
  if (player.position === 'ST' || player.position === 'CF') {
    positionMultiplier = 1.2;
  } else if (player.position === 'CAM') {
    positionMultiplier = 1.1;
  }

  const formMultiplier = 1 + player.form / 30;

  return Math.floor(
    base * ageMultiplier * positionMultiplier * formMultiplier * stormMultiplier
  );
}

export function getSuggestedPriceRange(
  player: Player,
  globalPrices: Array<{ position: Position; age: number; avgPrice: number; date: number }>,
  stormMultiplier: number,
  transferHistory: Array<{ playerId?: string; price: number; timestamp: number }> = [],
  allPlayers?: Record<string, Player>
): { min: number; max: number; avg: number; sampleCount: number } {
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

  const historyPrices: number[] = [];
  if (transferHistory.length > 0 && allPlayers) {
    for (const h of transferHistory) {
      if (h.timestamp < sevenDaysAgo) continue;
      const hp = allPlayers[h.playerId || ''];
      if (hp && hp.position === player.position && Math.abs(hp.age - player.age) <= 2) {
        historyPrices.push(h.price);
      }
    }
  }

  const relevantGlobal = globalPrices.filter(
    (p) =>
      p.position === player.position &&
      Math.abs(p.age - player.age) <= 2 &&
      p.date >= sevenDaysAgo
  );

  const allPrices = [
    ...historyPrices,
    ...relevantGlobal.map((p) => p.avgPrice),
  ];

  let avgPrice: number;
  let sampleCount = allPrices.length;
  if (allPrices.length > 0) {
    avgPrice = allPrices.reduce((a, b) => a + b, 0) / allPrices.length;
  } else {
    avgPrice = calcPlayerValue(player, globalPrices, stormMultiplier);
    sampleCount = 1;
  }

  const min = Math.floor(avgPrice * 0.85);
  const max = Math.floor(avgPrice * 1.15);

  return { min, max, avg: Math.floor(avgPrice), sampleCount };
}

export function listPlayerForTransfer(
  playerId: string,
  askingPrice: number,
  sellerClubId: string,
  players: Record<string, Player>,
  globalPrices: any[],
  stormMultiplier: number,
  transferHistory: any[] = []
): TransferListing {
  const player = players[playerId];
  const range = getSuggestedPriceRange(player, globalPrices, stormMultiplier, transferHistory, players);

  return {
    id: generateId(),
    playerId,
    sellerClubId,
    askingPrice,
    suggestedPriceMin: range.min,
    suggestedPriceMax: range.max,
    listedAt: Date.now(),
    status: 'listed',
    bids: [],
  };
}

export function completeTransfer(
  listing: TransferListing,
  bidderClubId: string,
  bidAmount: number,
  players: Record<string, Player>,
  clubs: Record<string, Club>
): {
  success: boolean;
  updatedPlayers: Record<string, Player>;
  updatedClubs: Record<string, Club>;
  history?: TransferHistory;
  triggeredStorm?: boolean;
  stormClubFundShocks?: Record<string, number>;
} {
  const player = players[listing.playerId];
  const sellerClub = clubs[listing.sellerClubId];
  const bidderClub = clubs[bidderClubId];

  if (!player || !sellerClub || !bidderClub) {
    return {
      success: false,
      updatedPlayers: players,
      updatedClubs: clubs,
    };
  }

  if (bidderClub.funds < bidAmount) {
    return {
      success: false,
      updatedPlayers: players,
      updatedClubs: clubs,
    };
  }

  if (bidAmount < listing.askingPrice) {
    return {
      success: false,
      updatedPlayers: players,
      updatedClubs: clubs,
    };
  }

  const playerValue = calcPlayerValue(player, [], 1);
  const triggeredStorm = bidAmount > playerValue * 2;

  const updatedPlayers: Record<string, Player> = {
    ...players,
    [listing.playerId]: {
      ...player,
      clubId: bidderClubId,
    },
  };

  const updatedClubs: Record<string, Club> = {
    ...clubs,
    [listing.sellerClubId]: {
      ...sellerClub,
      funds: sellerClub.funds + bidAmount,
    },
    [bidderClubId]: {
      ...bidderClub,
      funds: bidderClub.funds - bidAmount,
    },
  };

  let stormClubFundShocks: Record<string, number> | undefined;
  if (triggeredStorm) {
    stormClubFundShocks = {};
    for (const cid of Object.keys(clubs)) {
      if (cid === listing.sellerClubId || cid === bidderClubId) continue;
      const pct = (Math.random() * 0.2 - 0.05);
      stormClubFundShocks[cid] = pct;
      const delta = Math.floor(updatedClubs[cid].funds * pct);
      updatedClubs[cid] = {
        ...updatedClubs[cid],
        funds: Math.max(0, updatedClubs[cid].funds + delta),
      };
    }
  }

  const history: TransferHistory = {
    id: generateId(),
    playerId: player.id,
    playerName: player.name,
    fromClubId: listing.sellerClubId,
    fromClubName: sellerClub.name,
    toClubId: bidderClubId,
    toClubName: bidderClub.name,
    price: bidAmount,
    timestamp: Date.now(),
  };

  return {
    success: true,
    updatedPlayers,
    updatedClubs,
    history,
    triggeredStorm,
    stormClubFundShocks,
  };
}
