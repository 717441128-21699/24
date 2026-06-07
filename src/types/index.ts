export type Position = 'GK' | 'CB' | 'LB' | 'RB' | 'CDM' | 'CM' | 'CAM' | 'LM' | 'RM' | 'ST' | 'CF' | 'LW' | 'RW';

export interface PlayerSkills {
  shooting: number;
  passing: number;
  defending: number;
  stamina: number;
}

export interface Player {
  id: string;
  clubId: string;
  name: string;
  age: number;
  nationality: string;
  position: Position;
  number: number;
  skills: PlayerSkills;
  level: number;
  exp: number;
  expToNext: number;
  reputation: number;
  value: number;
  wage: number;
  form: number;
  morale: number;
  injuryStatus: 'fit' | 'minor' | 'major' | 'out';
  contractYears: number;
  avatar?: string;
}

export type StaffRole = 'president' | 'manager' | 'headCoach' | 'assistantCoach' | 'physio' | 'scout';

export interface Staff {
  id: string;
  clubId: string;
  name: string;
  role: StaffRole;
  ability: number;
  salary: number;
  avatar?: string;
}

export type FacilityType = 'stadium' | 'trainingGround' | 'youthAcademy';

export interface Facility {
  id: string;
  clubId: string;
  type: FacilityType;
  level: number;
  name: string;
  capacity?: number;
  constructionProgress: number;
  upgradeQueue?: {
    targetLevel: number;
    cost: number;
    boardApproved: boolean;
    daysRemaining: number;
  };
}

export interface Club {
  id: string;
  name: string;
  logo: string;
  stadiumName: string;
  primaryColor: string;
  secondaryColor: string;
  funds: number;
  totalAssets: number;
  reputation: number;
  popularity: number;
  fans: number;
  youthOutput: number;
  boardSatisfaction: number;
  foundedYear: number;
  leagueId: string;
}

export type MatchEventType = 'goal' | 'yellowCard' | 'redCard' | 'injury' | 'substitution' | 'weather' | 'controversy' | 'foul';

export interface MatchEvent {
  id: string;
  matchId: string;
  minute: number;
  type: MatchEventType;
  clubId?: string;
  playerId?: string;
  playerName?: string;
  description: string;
  impact?: number;
}

export type MatchStatus = 'scheduled' | 'live' | 'finished';
export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy';

export interface Match {
  id: string;
  leagueId: string;
  round: number;
  homeClubId: string;
  awayClubId: string;
  homeScore: number;
  awayScore: number;
  possessionHome: number;
  possessionAway: number;
  foulsHome: number;
  foulsAway: number;
  yellowHome: number;
  yellowAway: number;
  redHome: number;
  redAway: number;
  shotsHome: number;
  shotsAway: number;
  status: MatchStatus;
  minute: number;
  weather: Weather;
  events: MatchEvent[];
  createdAt: number;
}

export interface LeagueStanding {
  clubId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  form: ('W' | 'D' | 'L')[];
}

export interface League {
  id: string;
  name: string;
  season: string;
  currentRound: number;
  totalRounds: number;
  clubs: string[];
  standings: LeagueStanding[];
}

export type TransferStatus = 'listed' | 'negotiating' | 'completed' | 'cancelled';

export interface TransferListing {
  id: string;
  playerId: string;
  sellerClubId: string;
  askingPrice: number;
  suggestedPriceMin: number;
  suggestedPriceMax: number;
  listedAt: number;
  status: TransferStatus;
  bids: Array<{
    bidderClubId: string;
    amount: number;
    timestamp: number;
  }>;
}

export interface TransferHistory {
  id: string;
  playerId: string;
  playerName: string;
  fromClubId: string;
  fromClubName: string;
  toClubId: string;
  toClubName: string;
  price: number;
  timestamp: number;
}

export interface WeeklyReport {
  week: number;
  clubId: string;
  radarData: PlayerSkills;
  pointsHistory: number[];
  finances: {
    income: number;
    expenses: number;
    netProfit: number;
    breakdown: {
      ticketSales: number;
      sponsorship: number;
      merchandise: number;
      transferIncome: number;
      playerWages: number;
      facilityCosts: number;
      transferExpense: number;
    };
  };
  topPerformers: Array<{
    playerId: string;
    playerName: string;
    rating: number;
  }>;
  generatedAt: number;
}

export interface Notification {
  id: string;
  type: 'transfer' | 'match' | 'board' | 'injury' | 'storm';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

export type RankingCategory = 'points' | 'assets' | 'popularity' | 'youth';

export interface GameState {
  currentClubId: string;
  currentWeek: number;
  currentDate: string;
  clubs: Record<string, Club>;
  players: Record<string, Player>;
  staff: Record<string, Staff>;
  facilities: Record<string, Facility>;
  leagues: Record<string, League>;
  matches: Record<string, Match>;
  transferListings: Record<string, TransferListing>;
  transferHistory: TransferHistory[];
  weeklyReports: WeeklyReport[];
  notifications: Notification[];
  globalPlayerPrices: Array<{ position: Position; age: number; avgPrice: number; date: number }>;
  transferStormActive: boolean;
  transferStormMultiplier: number;
}
