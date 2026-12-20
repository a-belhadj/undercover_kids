import { create } from 'zustand';
import type { GameState, GamePhase, PairDisplayMode, Player, CheatLog, EmojiPair } from '../types/game';
import { pickPair, createPlayers, buildSpeakingOrder, checkGameOver } from '../logic/gameEngine';
import { computeFinalCounts } from '../logic/roles';
import { savePlayerProfiles, loadUndercoverCount, saveUndercoverCount, loadMrWhiteCount, saveMrWhiteCount, loadDisabledPairs, saveDisabledPairs, loadEasyMode, saveEasyMode, loadSelectedCategories, saveSelectedCategories, loadMrWhiteCannotStart, saveMrWhiteCannotStart, loadAntiCheat, saveAntiCheat, loadIntrusCount, saveIntrusCount, loadUndercoverEnabled, saveUndercoverEnabled, loadMrWhiteEnabled, saveMrWhiteEnabled, loadRandomSplit, saveRandomSplit, loadPairDisplayMode, savePairDisplayMode, loadCustomPairs, saveCustomPairs } from '../lib/storage';
import type { AntiCheatSettings } from '../lib/storage';

interface GameActions {
  // Navigation
  setPhase: (phase: GamePhase) => void;
  goHome: () => void;

  // Custom pairs
  customPairs: EmojiPair[];
  addCustomPair: (pair: EmojiPair) => void;
  removeCustomPair: (id: string) => void;
  updateCustomPair: (pair: EmojiPair) => void;
  toggleDisabledPair: (id: string) => void;
  setDisabledPairs: (ids: string[]) => void;
  disabledPairIds: string[];

  // Setup
  setUndercoverCount: (count: number) => void;
  setMrWhiteCount: (count: number) => void;
  setIntrusCount: (count: number) => void;
  setUndercoverEnabled: (enabled: boolean) => void;
  setMrWhiteEnabled: (enabled: boolean) => void;
  setRandomSplit: (enabled: boolean) => void;
  setEasyMode: (enabled: boolean) => void;
  setMrWhiteCannotStart: (enabled: boolean) => void;
  setPairDisplayMode: (mode: PairDisplayMode) => void;
  setSelectedCategory: (category: string | null) => void;
  toggleCategory: (category: string) => void;
  startGame: (names: string[], avatarEmojis: string[], avatarColors: string[]) => void;

  // Anti-cheat
  antiCheat: AntiCheatSettings;
  setAntiCheat: (settings: AntiCheatSettings) => void;

  // Reveal
  nextReveal: () => void;
  markPlayerRevealed: (playerIndex: number) => void;
  jumpToPlayer: (playerIndex: number) => void;

  // Restart
  restartWithSamePlayers: () => void;
  disableCurrentPairAndRestart: (firstPlayerIndex?: number) => void;

  // Elimination
  eliminatePlayer: (playerIndex: number) => void;

  // Cheat tracking
  updateCheatLog: (log: CheatLog) => void;
}

function extractPlayerProps(players: Player[]) {
  return {
    names: players.map((p) => p.name),
    emojis: players.map((p) => p.avatarEmoji),
    colors: players.map((p) => p.avatarColor),
  };
}

/** Build the state of a fresh round (new pair, roles, speaking order) for the given players */
function dealGame(
  state: GameState & { customPairs: EmojiPair[]; disabledPairIds: string[] },
  names: string[],
  emojis: string[],
  colors: string[],
) {
  const { finalUC, finalMW } = computeFinalCounts(state);
  const pair = pickPair(state.selectedCategories, state.disabledPairIds, state.customPairs);
  const players = createPlayers(names, emojis, colors, pair, finalUC, finalMW);
  return {
    phase: 'reveal' as const,
    players,
    currentPair: pair,
    currentPlayerIndex: 0,
    speakingOrder: buildSpeakingOrder(players, state.mrWhiteCannotStart),
    winner: null,
    cheatLog: { peekCounts: {}, showAllCount: 0 },
    revealedPlayers: [],
  };
}

const initialState: GameState = {
  phase: 'home',
  players: [],
  currentPair: null,
  currentPlayerIndex: 0,
  speakingOrder: [],
  winner: null,
  cheatLog: { peekCounts: {}, showAllCount: 0 },
  undercoverCount: loadUndercoverCount(),
  mrWhiteCount: loadMrWhiteCount(),
  intrusCount: loadIntrusCount(),
  undercoverEnabled: loadUndercoverEnabled(),
  mrWhiteEnabled: loadMrWhiteEnabled(),
  randomSplit: loadRandomSplit(),
  easyMode: loadEasyMode(),
  selectedCategories: loadSelectedCategories(),
  mrWhiteCannotStart: loadMrWhiteCannotStart(),
  pairDisplayMode: loadPairDisplayMode(),
  revealedPlayers: [],
};

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  ...initialState,

  customPairs: loadCustomPairs(),
  disabledPairIds: loadDisabledPairs(),

  addCustomPair: (pair) => {
    const pairs = [...get().customPairs, pair];
    saveCustomPairs(pairs);
    set({ customPairs: pairs });
  },

  removeCustomPair: (id) => {
    const pairs = get().customPairs.filter((p) => p.id !== id);
    saveCustomPairs(pairs);
    set({ customPairs: pairs });
  },

  updateCustomPair: (pair) => {
    const pairs = get().customPairs.map((p) => p.id === pair.id ? pair : p);
    saveCustomPairs(pairs);
    set({ customPairs: pairs });
  },

  setDisabledPairs: (ids) => {
    saveDisabledPairs(ids);
    set({ disabledPairIds: ids });
  },

  toggleDisabledPair: (id) => {
    const current = get().disabledPairIds;
    get().setDisabledPairs(current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  },

  antiCheat: loadAntiCheat(),

  setAntiCheat: (settings) => {
    saveAntiCheat(settings);
    set({ antiCheat: settings });
  },

  setPhase: (phase) => set({ phase }),

  goHome: () => set({
    phase: 'home',
    players: [],
    currentPair: null,
    currentPlayerIndex: 0,
    speakingOrder: [],
    winner: null,
    cheatLog: { peekCounts: {}, showAllCount: 0 },
    revealedPlayers: [],
  }),

  setUndercoverCount: (count) => {
    saveUndercoverCount(count);
    set({ undercoverCount: count });
  },

  setMrWhiteCount: (count) => {
    saveMrWhiteCount(count);
    set({ mrWhiteCount: count });
  },

  setIntrusCount: (count) => {
    saveIntrusCount(count);
    set({ intrusCount: count });
  },

  setUndercoverEnabled: (enabled) => {
    saveUndercoverEnabled(enabled);
    set({ undercoverEnabled: enabled });
  },

  setMrWhiteEnabled: (enabled) => {
    saveMrWhiteEnabled(enabled);
    set({ mrWhiteEnabled: enabled });
  },

  setRandomSplit: (enabled) => {
    saveRandomSplit(enabled);
    set({ randomSplit: enabled });
  },

  setEasyMode: (enabled) => {
    saveEasyMode(enabled);
    set({ easyMode: enabled });
  },

  setMrWhiteCannotStart: (enabled) => {
    saveMrWhiteCannotStart(enabled);
    set({ mrWhiteCannotStart: enabled });
  },

  setPairDisplayMode: (mode) => {
    savePairDisplayMode(mode);
    set({ pairDisplayMode: mode });
  },

  setSelectedCategory: (category) => {
    if (category === null) {
      saveSelectedCategories([]);
      set({ selectedCategories: [] });
    } else {
      saveSelectedCategories([category]);
      set({ selectedCategories: [category] });
    }
  },

  toggleCategory: (category) => {
    const current = get().selectedCategories;
    const next = current.includes(category)
      ? current.filter((c) => c !== category)
      : [...current, category];
    saveSelectedCategories(next);
    set({ selectedCategories: next });
  },

  startGame: (names, avatarEmojis, avatarColors) => {
    // Persist player profiles so they survive app restarts
    savePlayerProfiles(
      names.map((name, i) => ({ name, avatarEmoji: avatarEmojis[i], avatarColor: avatarColors[i] })),
    );
    set(dealGame(get(), names, avatarEmojis, avatarColors));
  },

  nextReveal: () => {
    const { currentPlayerIndex, revealedPlayers, players } = get();
    const nextRevealed = [...revealedPlayers, currentPlayerIndex];
    if (nextRevealed.length >= players.length) {
      set({ revealedPlayers: nextRevealed, phase: 'discussion', currentPlayerIndex: 0 });
      return;
    }
    // Find next player not yet revealed
    const nextIndex = players.findIndex((_, i) => !nextRevealed.includes(i));
    set({ revealedPlayers: nextRevealed, currentPlayerIndex: nextIndex });
  },

  markPlayerRevealed: (playerIndex) => {
    const { revealedPlayers, players } = get();
    if (revealedPlayers.includes(playerIndex)) return;
    const next = [...revealedPlayers, playerIndex];
    if (next.length >= players.length) {
      set({ revealedPlayers: next, phase: 'discussion', currentPlayerIndex: 0 });
    } else {
      const nextIndex = players.findIndex((_, i) => !next.includes(i));
      set({ revealedPlayers: next, currentPlayerIndex: nextIndex });
    }
  },

  jumpToPlayer: (playerIndex) => {
    const { revealedPlayers } = get();
    if (revealedPlayers.includes(playerIndex)) return;
    set({ currentPlayerIndex: playerIndex });
  },

  restartWithSamePlayers: () => {
    const { names, emojis, colors } = extractPlayerProps(get().players);
    // Keep profiles in sync for app restarts
    savePlayerProfiles(
      names.map((name, i) => ({ name, avatarEmoji: emojis[i], avatarColor: colors[i] })),
    );
    set(dealGame(get(), names, emojis, colors));
  },

  disableCurrentPairAndRestart: (firstPlayerIndex?: number) => {
    const { currentPair, players, disabledPairIds, setDisabledPairs } = get();
    if (currentPair && !disabledPairIds.includes(currentPair.id)) {
      setDisabledPairs([...disabledPairIds, currentPair.id]);
    }
    // Restart with same players but a new pair
    // If firstPlayerIndex is set, rotate the player order so that player sees their card first
    let { names, emojis, colors } = extractPlayerProps(players);
    if (firstPlayerIndex != null && firstPlayerIndex > 0 && firstPlayerIndex < players.length) {
      const rotate = <T,>(arr: T[]) => [...arr.slice(firstPlayerIndex), ...arr.slice(0, firstPlayerIndex)];
      names = rotate(names);
      emojis = rotate(emojis);
      colors = rotate(colors);
    }
    set(dealGame(get(), names, emojis, colors));
  },

  eliminatePlayer: (playerIndex: number) => {
    const { players } = get();
    const updated = players.map((p, i) =>
      i === playerIndex ? { ...p, eliminated: true } : p,
    );
    const winner = checkGameOver(updated);
    if (winner) {
      set({ players: updated, winner, phase: 'result' });
    } else {
      set({ players: updated });
    }
  },

  updateCheatLog: (log) => set({ cheatLog: log }),
}));
