export type Role = 'civil' | 'undercover' | 'mrwhite';

/** Fin de manche à deux : une réponse commune, ou une réponse secrète par joueur. */
export type DuoVote = 'common' | 'separate';

export type PairDisplayMode = 'both' | 'icon' | 'text';

export type GamePhase =
  | 'home'
  | 'setup'
  | 'reveal'
  | 'discussion'
  | 'result';

export type Winner = 'civil' | 'intrus';

export interface Player {
  id: string;
  name: string;
  role: Role;
  emoji: string | null;
  emojiLabel: string | null;
  avatarEmoji: string;
  avatarColor: string;
  eliminated: boolean;
}

export interface EmojiPair {
  id: string;
  category: string;
  civil: string;
  undercover: string;
  civilLabel: string;
  undercoverLabel: string;
}

export interface CheatLog {
  peekCounts: Record<number, number>;
  showAllCount: number;
}

export interface GameState {
  phase: GamePhase;
  players: Player[];
  currentPair: EmojiPair | null;
  currentPlayerIndex: number;
  speakingOrder: number[];
  winner: Winner | null;
  cheatLog: CheatLog;
  undercoverCount: number;
  mrWhiteCount: number;
  intrusCount: number;
  undercoverEnabled: boolean;
  mrWhiteEnabled: boolean;
  randomSplit: boolean;
  easyMode: boolean;
  selectedCategories: string[];
  mrWhiteCannotStart: boolean;
  pairDisplayMode: PairDisplayMode;
  revealedPlayers: number[];
}

/** Hero avatar images are self-hosted in public/avatars (work offline, no third-party request) */
export const AVATAR_BASE = `${import.meta.env.BASE_URL}avatars/`;
export const PAIRS_BASE = `${import.meta.env.BASE_URL}pairs/`;

export const AVATAR_HEROES = [
  'spiderman-head', 'batman', 'superman', 'iron-man',
  'hulk', 'captain-america', 'wonder-woman', 'deadpool',
] as const;

export const AVATAR_EMOJIS: readonly string[] = [
  '🐶', '🐱', '🐸', '🐰', '🦊', '🐼', '🦁', '🐧',
  '🐯', '🐮', '🐷', '🐵', '🦄', '🐲', '🦋', '🐢',
  ...AVATAR_HEROES.map((name) => `${AVATAR_BASE}${name}.png`),
];

export const AVATAR_COLORS = [
  '#E17055',
  '#00B894',
  '#6C5CE7',
  '#FD79A8',
  '#FDCB6E',
  '#00CEC9',
  '#E84393',
  '#55A3E7',
  '#A29BFE',
  '#FF7675',
  '#74B9FF',
  '#81ECEC',
  '#FAB1A0',
  '#DFE6E9',
  '#B2BEC3',
  '#636E72',
] as const;

/** A player saved in the persistent roster */
export interface RosterPlayer {
  id: string;
  name: string;
  avatarEmoji: string;
  avatarColor: string;
}

/** A named group of roster player ids */
export interface PlayerGroup {
  id: string;
  name: string;
  playerIds: string[];
}
