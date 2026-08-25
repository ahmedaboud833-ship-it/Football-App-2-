export type Position = 'GK' | 'DEF' | 'CB' | 'LB' | 'RB' | 'MID' | 'CDM' | 'CM' | 'CAM' | 'LM' | 'RM' | 'FWD' | 'ST' | 'LW' | 'RW';

export type CardType = 'gold' | 'special' | 'icon' | 'toty' | 'mystery';

export interface PlayerStats {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export interface Player {
  id: string;
  name: string;
  arabicName: string;
  position: Position;
  simplifiedPosition: 'GK' | 'DEF' | 'MID' | 'FWD';
  rating: number;
  stats: PlayerStats;
  club: string;
  clubLogo?: string;
  nation: string;
  nationFlag: string;
  image: string;
  cardType: CardType;
  basePrice: number;
  currentBid?: number;
  isMystery?: boolean;
  counterpartFreePlayer?: Player;
}

export interface Coach {
  id: string;
  name: string;
  arabicName: string;
  image: string;
  attackBonus: number;
  midfieldBonus: number;
  defenseBonus: number;
  specialAbility: string;
  description: string;
}

export interface TacticalCard {
  id: string;
  title: string;
  arabicTitle: string;
  description: string;
  boostType: 'attack' | 'defense' | 'midfield' | 'counter' | 'press' | 'luck';
  attackBoost: number;
  midfieldBoost: number;
  defenseBoost: number;
  icon: string;
  color: string;
}

export type GameMode = 'classic' | 'promax' | 'tournament';

export interface RoomPlayer {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
  isReady: boolean;
  budget: number;
  squad: Player[];
  coach?: Coach;
  selectedTacticalCard?: TacticalCard;
  isBot?: boolean;
  wins: number;
  losses: number;
  points: number;
  color?: string;
}

export interface Room {
  id: string;
  code: string;
  name: string;
  mode: GameMode;
  type: 'public' | 'private';
  defaultBudget: number;
  auctionTime: number;
  players: RoomPlayer[];
  status: 'lobby' | 'auction' | 'squad' | 'match' | 'summary';
  currentRound: number;
  totalRounds: number;
  auctionPool: Player[];
  activePlayerIndex: number;
  currentBid?: number;
  highestBidder?: { id: string; name: string; avatar: string } | null;
  bidHistory?: BidRecord[];
  chatMessages?: ChatMessage[];
  roundEnded?: boolean;
  roundOutcome?: any;
}

export interface BidRecord {
  id: string;
  round: number;
  playerId: string;
  playerName: string;
  bidderId: string;
  bidderName: string;
  amount: number;
  timestamp: string;
  isWinningBid?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
  isBot?: boolean;
  badge?: string;
}

export interface MatchEvent {
  minute: number;
  type: 'goal' | 'save' | 'chance' | 'yellow_card' | 'red_card' | 'post' | 'commentary' | 'whistle';
  text: string;
  team: 'user' | 'opponent';
  player?: string;
  score: { user: number; opponent: number };
}

export interface MatchResult {
  userTeamName: string;
  oppTeamName: string;
  userScore: number;
  oppScore: number;
  userStats: { attack: number; midfield: number; defense: number; overall: number };
  oppStats: { attack: number; midfield: number; defense: number; overall: number };
  events: MatchEvent[];
  winner: 'user' | 'opponent' | 'draw';
  pointsEarned: number;
  coinsEarned: number;
  xpEarned: number;
}

export interface UserProfile {
  username: string;
  email: string;
  avatar: string;
  isGuest: boolean;
  level: number;
  xp: number;
  coins: number;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  trophies: number;
  achievements: string[];
}

export interface GoogleSheetConfig {
  sheetUrl: string;
  sheetId: string;
  appsScriptUrl: string;
  isConnected: boolean;
  lastSynced?: string;
  autoSync: boolean;
}

export interface SheetSyncLog {
  id: string;
  action: string;
  status: 'success' | 'error' | 'pending';
  timestamp: string;
  details?: string;
}

