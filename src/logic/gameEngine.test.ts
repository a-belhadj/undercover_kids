import { describe, it, expect } from 'vitest';
import { pickPair, createPlayers, buildSpeakingOrder, checkGameOver } from './gameEngine';
import { emojiPairs } from '../data/emojiPairs';
import type { EmojiPair, Player } from '../types/game';

const isKnownPair = (pair: EmojiPair) =>
  emojiPairs.some((p) => p.id === pair.id && ((p.civil === pair.civil && p.undercover === pair.undercover) || (p.civil === pair.undercover && p.undercover === pair.civil)));

describe('pickPair', () => {
  it('returns a valid EmojiPair with id, category, civil, and undercover', () => {
    const pair = pickPair([]);
    expect(pair).toHaveProperty('id');
    expect(pair).toHaveProperty('category');
    expect(pair).toHaveProperty('civil');
    expect(pair).toHaveProperty('undercover');
    expect(typeof pair.id).toBe('string');
    expect(typeof pair.category).toBe('string');
    expect(typeof pair.civil).toBe('string');
    expect(typeof pair.undercover).toBe('string');
  });

  it('returns a pair that exists in the emojiPairs dataset (possibly swapped)', () => {
    const pair = pickPair([]);
    expect(isKnownPair(pair)).toBe(true);
  });

  it('swaps the civil and undercover sides about half of the time', () => {
    const [first] = emojiPairs.filter((p) => p.category === 'animals');
    const only = emojiPairs.filter((p) => p.category === 'animals').filter((p) => p.id !== first.id).map((p) => p.id);
    let swapped = 0;
    for (let i = 0; i < 200; i++) {
      const pair = pickPair(['animals'], only);
      expect(pair.id).toBe(first.id);
      if (pair.civil === first.undercover) {
        swapped++;
        expect(pair.civilLabel).toBe(first.undercoverLabel);
        expect(pair.undercover).toBe(first.civil);
      }
    }
    expect(swapped).toBeGreaterThan(50);
    expect(swapped).toBeLessThan(150);
  });

  it('when categories is empty, can return any category', () => {
    const categories = new Set<string>();
    for (let i = 0; i < 200; i++) {
      categories.add(pickPair([]).category);
    }
    // With 200 draws from 12 categories, we should see at least 2
    expect(categories.size).toBeGreaterThanOrEqual(2);
  });

  it('falls back to all pairs when the selected category has no pair', () => {
    const pair = pickPair(['unknown'], []);
    expect(pair).toBeDefined();
    expect(isKnownPair(pair)).toBe(true);
  });

  it('when a single category is given, always returns that category', () => {
    for (let i = 0; i < 50; i++) {
      const pair = pickPair(['animals']);
      expect(pair.category).toBe('animals');
    }
  });

  it('when multiple categories are given, only returns pairs from those categories', () => {
    const allowed = new Set(['animals', 'food']);
    for (let i = 0; i < 100; i++) {
      const pair = pickPair(['animals', 'food']);
      expect(allowed.has(pair.category)).toBe(true);
    }
  });

  it('when multiple categories are given, can return from any of them', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      seen.add(pickPair(['animals', 'food']).category);
    }
    expect(seen.has('animals')).toBe(true);
    expect(seen.has('food')).toBe(true);
  });

  it('when category is "animals", always returns an animals pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['animals']).category).toBe('animals');
    }
  });

  it('when category is "food", always returns a food pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['food']).category).toBe('food');
    }
  });

  it('when category is "fruits", always returns a fruits pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['fruits']).category).toBe('fruits');
    }
  });

  it('when category is "vehicles", always returns a vehicles pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['vehicles']).category).toBe('vehicles');
    }
  });

  it('when category is "nature", always returns a nature pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['nature']).category).toBe('nature');
    }
  });

  it('when category is "objects", always returns an objects pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['objects']).category).toBe('objects');
    }
  });

  it('when category is "heroes", always returns a heroes pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['heroes']).category).toBe('heroes');
    }
  });

  it('when category is "clothes", always returns a clothes pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['clothes']).category).toBe('clothes');
    }
  });

  it('when category is "music", always returns a music pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['music']).category).toBe('music');
    }
  });

  it('when category is "house", always returns a house pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['house']).category).toBe('house');
    }
  });

  it('when category is "emotions", always returns an emotions pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['emotions']).category).toBe('emotions');
    }
  });

  it('when category is "body", always returns a body pair', () => {
    for (let i = 0; i < 50; i++) {
      expect(pickPair(['body']).category).toBe('body');
    }
  });
});

describe('createPlayers', () => {
  const pair: EmojiPair = {
    id: 'test1',
    category: 'animals',
    civil: '🐱',
    undercover: '🐯',
    civilLabel: 'Chat',
    undercoverLabel: 'Tigre',
  };

  const names = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'];
  const avatarEmojis = ['🐶', '🐱', '🐸', '🐰', '🦊'];
  const avatarColors = ['#E17055', '#00B894', '#6C5CE7', '#FD79A8', '#FDCB6E'];

  describe('basic structure', () => {
    it('returns the correct number of players', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      expect(players).toHaveLength(5);
    });

    it('each player has a unique id', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      const ids = players.map((p) => p.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(players.length);
    });

    it('each player id is a non-empty string', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      for (const player of players) {
        expect(typeof player.id).toBe('string');
        expect(player.id.length).toBeGreaterThan(0);
      }
    });

    it('player names match input in order', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      expect(players.map((p) => p.name)).toEqual(names);
    });

    it('player avatarEmojis match input in order', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      expect(players.map((p) => p.avatarEmoji)).toEqual(avatarEmojis);
    });

    it('player avatarColors match input in order', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      expect(players.map((p) => p.avatarColor)).toEqual(avatarColors);
    });
  });

  describe('emoji assignment', () => {
    it('civil players get pair.civil emoji', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      const civils = players.filter((p) => p.role === 'civil');
      for (const player of civils) {
        expect(player.emoji).toBe(pair.civil);
      }
    });

    it('undercover players get pair.undercover emoji', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      const undercovers = players.filter((p) => p.role === 'undercover');
      for (const player of undercovers) {
        expect(player.emoji).toBe(pair.undercover);
      }
    });

    it('Mr. White players get null emoji', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 1);
      const mrWhites = players.filter((p) => p.role === 'mrwhite');
      for (const player of mrWhites) {
        expect(player.emoji).toBeNull();
      }
    });
  });

  describe('role distribution with undercover only (no Mr. White)', () => {
    it('5 players, 1 uc, 0 mw: 4 civil, 1 undercover, 0 mrwhite', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 0);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(4);
      expect(roleCounts.undercover).toBe(1);
      expect(roleCounts.mrwhite).toBe(0);
    });

    it('3 players, 1 uc, 0 mw: 2 civil, 1 undercover, 0 mrwhite', () => {
      const n = names.slice(0, 3);
      const ae = avatarEmojis.slice(0, 3);
      const ac = avatarColors.slice(0, 3);
      const players = createPlayers(n, ae, ac, pair, 1, 0);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(2);
      expect(roleCounts.undercover).toBe(1);
      expect(roleCounts.mrwhite).toBe(0);
    });

    it('4 players, 1 uc, 0 mw: 3 civil, 1 undercover, 0 mrwhite', () => {
      const n = names.slice(0, 4);
      const ae = avatarEmojis.slice(0, 4);
      const ac = avatarColors.slice(0, 4);
      const players = createPlayers(n, ae, ac, pair, 1, 0);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(3);
      expect(roleCounts.undercover).toBe(1);
      expect(roleCounts.mrwhite).toBe(0);
    });

    it('6 players, 1 uc, 0 mw: 5 civil, 1 undercover, 0 mrwhite', () => {
      const n = [...names, 'Frank'];
      const ae = [...avatarEmojis, '🦁'];
      const ac = [...avatarColors, '#00CEC9'];
      const players = createPlayers(n, ae, ac, pair, 1, 0);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(5);
      expect(roleCounts.undercover).toBe(1);
      expect(roleCounts.mrwhite).toBe(0);
    });

    it('7 players, 2 uc, 0 mw: 5 civil, 2 undercover, 0 mrwhite', () => {
      const n = [...names, 'Frank', 'Grace'];
      const ae = [...avatarEmojis, '🦁', '🐼'];
      const ac = [...avatarColors, '#00CEC9', '#E84393'];
      const players = createPlayers(n, ae, ac, pair, 2, 0);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(5);
      expect(roleCounts.undercover).toBe(2);
      expect(roleCounts.mrwhite).toBe(0);
    });

    it('8 players, 2 uc, 0 mw: 6 civil, 2 undercover, 0 mrwhite', () => {
      const n = [...names, 'Frank', 'Grace', 'Henry'];
      const ae = [...avatarEmojis, '🦁', '🐼', '🐧'];
      const ac = [...avatarColors, '#00CEC9', '#E84393', '#55A3E7'];
      const players = createPlayers(n, ae, ac, pair, 2, 0);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(6);
      expect(roleCounts.undercover).toBe(2);
      expect(roleCounts.mrwhite).toBe(0);
    });
  });

  describe('role distribution with undercover + Mr. White', () => {
    it('5 players, 1 uc, 1 mw: 3 civil, 1 undercover, 1 mrwhite', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 1);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(3);
      expect(roleCounts.undercover).toBe(1);
      expect(roleCounts.mrwhite).toBe(1);
    });

    it('4 players, 1 uc, 1 mw: clamps mw to 0 (maxSpecial=1)', () => {
      const n = names.slice(0, 4);
      const ae = avatarEmojis.slice(0, 4);
      const ac = avatarColors.slice(0, 4);
      const players = createPlayers(n, ae, ac, pair, 1, 1);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(3);
      expect(roleCounts.undercover).toBe(1);
      expect(roleCounts.mrwhite).toBe(0);
    });

    it('6 players, 1 uc, 1 mw: 4 civil, 1 undercover, 1 mrwhite', () => {
      const n = [...names, 'Frank'];
      const ae = [...avatarEmojis, '🦁'];
      const ac = [...avatarColors, '#00CEC9'];
      const players = createPlayers(n, ae, ac, pair, 1, 1);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(4);
      expect(roleCounts.undercover).toBe(1);
      expect(roleCounts.mrwhite).toBe(1);
    });

    it('8 players, 2 uc, 2 mw: clamps mw to 1 (maxSpecial=3)', () => {
      const n = [...names, 'Frank', 'Grace', 'Henry'];
      const ae = [...avatarEmojis, '🦁', '🐼', '🐧'];
      const ac = [...avatarColors, '#00CEC9', '#E84393', '#55A3E7'];
      const players = createPlayers(n, ae, ac, pair, 2, 2);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(5);
      expect(roleCounts.undercover).toBe(2);
      expect(roleCounts.mrwhite).toBe(1);
    });
  });

  describe('role distribution with Mr. White only (no undercover)', () => {
    it('4 players, 0 uc, 1 mw: 3 civil, 0 undercover, 1 mrwhite', () => {
      const n = names.slice(0, 4);
      const ae = avatarEmojis.slice(0, 4);
      const ac = avatarColors.slice(0, 4);
      const players = createPlayers(n, ae, ac, pair, 0, 1);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil).toBe(3);
      expect(roleCounts.undercover).toBe(0);
      expect(roleCounts.mrwhite).toBe(1);
    });
  });

  describe('every player has a valid role', () => {
    it('all roles are one of civil, undercover, or mrwhite', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 1);
      const validRoles = ['civil', 'undercover', 'mrwhite'];
      for (const player of players) {
        expect(validRoles).toContain(player.role);
      }
    });
  });

  describe('total role count equals player count', () => {
    it('sum of all roles equals number of players', () => {
      const players = createPlayers(names, avatarEmojis, avatarColors, pair, 1, 1);
      const roleCounts = countRoles(players);
      expect(roleCounts.civil + roleCounts.undercover + roleCounts.mrwhite).toBe(names.length);
    });
  });
});

function countRoles(players: { role: string }[]) {
  return {
    civil: players.filter((p) => p.role === 'civil').length,
    undercover: players.filter((p) => p.role === 'undercover').length,
    mrwhite: players.filter((p) => p.role === 'mrwhite').length,
  };
}

describe('buildSpeakingOrder', () => {
  const makePlayers = (roles: ('civil' | 'undercover' | 'mrwhite')[]): Player[] =>
    roles.map((role, i) => ({
      id: `p${i}`,
      name: `Player${i}`,
      role,
      emoji: role === 'mrwhite' ? null : '🐶',
      emojiLabel: role === 'mrwhite' ? null : 'Chien',
      avatarEmoji: '🐶',
      avatarColor: '#E17055',
      eliminated: false,
    }));

  it('returns an array with the same length as players', () => {
    const players = makePlayers(['civil', 'undercover', 'civil', 'civil']);
    const order = buildSpeakingOrder(players, false);
    expect(order).toHaveLength(players.length);
  });

  it('contains every player index exactly once', () => {
    const players = makePlayers(['civil', 'undercover', 'civil', 'mrwhite', 'civil']);
    const order = buildSpeakingOrder(players, false);
    expect([...order].sort()).toEqual([0, 1, 2, 3, 4]);
  });

  it('produces different orderings across multiple calls (randomised)', () => {
    const players = makePlayers(['civil', 'civil', 'civil', 'civil', 'civil', 'civil']);
    const orderings = new Set<string>();
    for (let i = 0; i < 50; i++) {
      orderings.add(buildSpeakingOrder(players, false).join(','));
    }
    // With 6 players and 50 runs, we should see at least 2 different orderings
    expect(orderings.size).toBeGreaterThanOrEqual(2);
  });

  describe('mrWhiteCannotStart = true', () => {
    it('first player is never a Mr. White', () => {
      // 2 Mr. Whites and 3 civils — run many times to ensure constraint holds
      const players = makePlayers(['mrwhite', 'mrwhite', 'civil', 'civil', 'civil']);
      for (let i = 0; i < 100; i++) {
        const order = buildSpeakingOrder(players, true);
        expect(players[order[0]].role).not.toBe('mrwhite');
      }
    });

    it('works when only 1 Mr. White exists', () => {
      const players = makePlayers(['mrwhite', 'civil', 'civil', 'civil']);
      for (let i = 0; i < 50; i++) {
        const order = buildSpeakingOrder(players, true);
        expect(players[order[0]].role).not.toBe('mrwhite');
      }
    });

    it('still contains all indices', () => {
      const players = makePlayers(['mrwhite', 'civil', 'civil']);
      const order = buildSpeakingOrder(players, true);
      expect([...order].sort()).toEqual([0, 1, 2]);
    });
  });

  describe('mrWhiteCannotStart = false', () => {
    it('Mr. White can appear first (at least once in many runs)', () => {
      // All players except one are Mr. White — very likely to appear first
      const players = makePlayers(['mrwhite', 'mrwhite', 'mrwhite', 'civil']);
      let mrWhiteFirst = false;
      for (let i = 0; i < 100; i++) {
        const order = buildSpeakingOrder(players, false);
        if (players[order[0]].role === 'mrwhite') {
          mrWhiteFirst = true;
          break;
        }
      }
      expect(mrWhiteFirst).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('handles a single player', () => {
      const players = makePlayers(['civil']);
      const order = buildSpeakingOrder(players, true);
      expect(order).toEqual([0]);
    });

    it('handles all Mr. White players gracefully (constraint cannot be satisfied)', () => {
      const players = makePlayers(['mrwhite', 'mrwhite']);
      // Should not crash — first will be mrwhite since there is no alternative
      const order = buildSpeakingOrder(players, true);
      expect(order).toHaveLength(2);
      expect([...order].sort()).toEqual([0, 1]);
    });

    it('handles no Mr. White players with constraint enabled', () => {
      const players = makePlayers(['civil', 'undercover', 'civil']);
      const order = buildSpeakingOrder(players, true);
      expect(order).toHaveLength(3);
      expect([...order].sort()).toEqual([0, 1, 2]);
    });
  });
});

describe('checkGameOver', () => {
  const makePlayersWithElim = (configs: { role: 'civil' | 'undercover' | 'mrwhite'; eliminated: boolean }[]): Player[] =>
    configs.map((c, i) => ({
      id: `p${i}`,
      name: `Player${i}`,
      role: c.role,
      emoji: c.role === 'mrwhite' ? null : '🐶',
      emojiLabel: c.role === 'mrwhite' ? null : 'Chien',
      avatarEmoji: '🐶',
      avatarColor: '#E17055',
      eliminated: c.eliminated,
    }));

  it('returns null when game is still in progress', () => {
    const players = makePlayersWithElim([
      { role: 'civil', eliminated: false },
      { role: 'undercover', eliminated: false },
      { role: 'civil', eliminated: false },
    ]);
    expect(checkGameOver(players)).toBeNull();
  });

  it('returns "civil" when all undercovers are eliminated', () => {
    const players = makePlayersWithElim([
      { role: 'civil', eliminated: false },
      { role: 'undercover', eliminated: true },
      { role: 'civil', eliminated: false },
    ]);
    expect(checkGameOver(players)).toBe('civil');
  });

  it('returns "civil" when all undercovers and mr whites are eliminated', () => {
    const players = makePlayersWithElim([
      { role: 'civil', eliminated: false },
      { role: 'undercover', eliminated: true },
      { role: 'mrwhite', eliminated: true },
      { role: 'civil', eliminated: false },
    ]);
    expect(checkGameOver(players)).toBe('civil');
  });

  it('returns "intrus" when all civils are eliminated', () => {
    const players = makePlayersWithElim([
      { role: 'civil', eliminated: true },
      { role: 'undercover', eliminated: false },
      { role: 'civil', eliminated: true },
    ]);
    expect(checkGameOver(players)).toBe('intrus');
  });

  it('returns null when some civils and some intrus remain', () => {
    const players = makePlayersWithElim([
      { role: 'civil', eliminated: true },
      { role: 'undercover', eliminated: false },
      { role: 'civil', eliminated: false },
      { role: 'mrwhite', eliminated: true },
    ]);
    expect(checkGameOver(players)).toBeNull();
  });

  it('returns null when only mr white is eliminated but undercover remains', () => {
    const players = makePlayersWithElim([
      { role: 'civil', eliminated: false },
      { role: 'undercover', eliminated: false },
      { role: 'mrwhite', eliminated: true },
    ]);
    expect(checkGameOver(players)).toBeNull();
  });

  it('returns "civil" when only undercover exists and is eliminated', () => {
    const players = makePlayersWithElim([
      { role: 'civil', eliminated: false },
      { role: 'undercover', eliminated: true },
    ]);
    expect(checkGameOver(players)).toBe('civil');
  });
});
