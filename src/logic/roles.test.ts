import { describe, it, expect } from 'vitest';
import { getRoleDistribution, assignRoles, computeFinalCounts, clampIntrusCounts, maxIntrus } from './roles';

describe('getRoleDistribution', () => {
  describe('basic distributions with explicit counts', () => {
    it('3 players, 1 undercover, 0 mrWhite → 2 civil', () => {
      expect(getRoleDistribution(3, 1, 0)).toEqual({ civil: 2, undercover: 1, mrwhite: 0 });
    });

    it('4 players, 1 undercover, 1 mrWhite → clamps mw to 0 (maxSpecial=1)', () => {
      expect(getRoleDistribution(4, 1, 1)).toEqual({ civil: 3, undercover: 1, mrwhite: 0 });
    });

    it('5 players, 1 undercover, 1 mrWhite → 3 civil', () => {
      expect(getRoleDistribution(5, 1, 1)).toEqual({ civil: 3, undercover: 1, mrwhite: 1 });
    });

    it('6 players, 2 undercover, 1 mrWhite → clamps mw to 0 (maxSpecial=2)', () => {
      expect(getRoleDistribution(6, 2, 1)).toEqual({ civil: 4, undercover: 2, mrwhite: 0 });
    });

    it('8 players, 2 undercover, 2 mrWhite → clamps mw to 1 (maxSpecial=3)', () => {
      expect(getRoleDistribution(8, 2, 2)).toEqual({ civil: 5, undercover: 2, mrwhite: 1 });
    });

    it('10 players, 3 undercover, 2 mrWhite → clamps mw to 1 (maxSpecial=4)', () => {
      expect(getRoleDistribution(10, 3, 2)).toEqual({ civil: 6, undercover: 3, mrwhite: 1 });
    });

    it('16 players, 4 undercover, 4 mrWhite → clamps mw to 3 (maxSpecial=7)', () => {
      expect(getRoleDistribution(16, 4, 4)).toEqual({ civil: 9, undercover: 4, mrwhite: 3 });
    });
  });

  describe('no undercover (mr white only)', () => {
    it('4 players, 0 undercover, 1 mrWhite → 3 civil', () => {
      expect(getRoleDistribution(4, 0, 1)).toEqual({ civil: 3, undercover: 0, mrwhite: 1 });
    });

    it('6 players, 0 undercover, 2 mrWhite → 4 civil', () => {
      expect(getRoleDistribution(6, 0, 2)).toEqual({ civil: 4, undercover: 0, mrwhite: 2 });
    });
  });

  describe('no mr white (undercover only)', () => {
    it('4 players, 1 undercover, 0 mrWhite → 3 civil', () => {
      expect(getRoleDistribution(4, 1, 0)).toEqual({ civil: 3, undercover: 1, mrwhite: 0 });
    });

    it('6 players, 2 undercover, 0 mrWhite → 4 civil', () => {
      expect(getRoleDistribution(6, 2, 0)).toEqual({ civil: 4, undercover: 2, mrwhite: 0 });
    });

    it('8 players, 3 undercover, 0 mrWhite → 5 civil', () => {
      expect(getRoleDistribution(8, 3, 0)).toEqual({ civil: 5, undercover: 3, mrwhite: 0 });
    });
  });

  describe('clamping: civilians always strict majority', () => {
    it('4 players, 3 undercover, 0 mrWhite → clamps to 1 undercover (maxSpecial=1)', () => {
      expect(getRoleDistribution(4, 3, 0)).toEqual({ civil: 3, undercover: 1, mrwhite: 0 });
    });

    it('5 players, 5 undercover, 5 mrWhite → clamps to 2 uc + 0 mw', () => {
      const dist = getRoleDistribution(5, 5, 5);
      expect(dist.undercover + dist.mrwhite).toBeLessThanOrEqual(2);
      expect(dist.civil + dist.undercover + dist.mrwhite).toBe(5);
    });

    it('3 players, 1 undercover, 1 mrWhite → clamps mrWhite to 0 (maxSpecial=1)', () => {
      expect(getRoleDistribution(3, 1, 1)).toEqual({ civil: 2, undercover: 1, mrwhite: 0 });
    });

    it('6 players, 4 undercover, 2 mrWhite → clamps uc=3, mw=0', () => {
      const dist = getRoleDistribution(6, 4, 2);
      expect(dist.undercover + dist.mrwhite).toBeLessThanOrEqual(3);
      expect(dist.civil + dist.undercover + dist.mrwhite).toBe(6);
    });
  });

  describe('total roles always equal player count', () => {
    const cases: [number, number, number][] = [
      [3, 1, 0], [4, 1, 1], [5, 2, 0], [6, 1, 1],
      [7, 2, 1], [8, 2, 2], [10, 3, 2], [16, 4, 4],
      [4, 0, 1], [6, 0, 2],
    ];

    for (const [pc, uc, mw] of cases) {
      it(`totals ${pc} for (${pc}, ${uc}, ${mw})`, () => {
        const dist = getRoleDistribution(pc, uc, mw);
        expect(dist.civil + dist.undercover + dist.mrwhite).toBe(pc);
      });
    }
  });

  describe('civils always at least majority (>= special)', () => {
    const cases: [number, number, number][] = [
      [3, 1, 0], [4, 1, 1], [5, 2, 1], [6, 3, 0],
      [8, 4, 0], [10, 5, 0], [16, 8, 0],
    ];

    for (const [pc, uc, mw] of cases) {
      it(`civils >= special for (${pc}, ${uc}, ${mw})`, () => {
        const dist = getRoleDistribution(pc, uc, mw);
        expect(dist.civil).toBeGreaterThanOrEqual(dist.undercover + dist.mrwhite);
      });
    }

    it('civils strictly > special when fewer than half are requested', () => {
      const dist = getRoleDistribution(6, 1, 1);
      expect(dist.civil).toBeGreaterThan(dist.undercover + dist.mrwhite);
    });
  });
});

describe('assignRoles', () => {
  describe('returns array of correct length', () => {
    const cases: [number, number, number][] = [
      [3, 1, 0], [4, 1, 1], [5, 2, 0], [6, 1, 1],
      [8, 2, 2], [10, 3, 2], [16, 4, 4],
    ];

    for (const [pc, uc, mw] of cases) {
      it(`returns ${pc} roles for (${pc}, ${uc}, ${mw})`, () => {
        expect(assignRoles(pc, uc, mw)).toHaveLength(pc);
      });
    }
  });

  describe('contains the right count of each role type', () => {
    const countRoles = (roles: string[]) => ({
      civil: roles.filter((r) => r === 'civil').length,
      undercover: roles.filter((r) => r === 'undercover').length,
      mrwhite: roles.filter((r) => r === 'mrwhite').length,
    });

    const cases: [number, number, number][] = [
      [3, 1, 0], [4, 1, 1], [5, 1, 0], [6, 2, 1],
      [8, 2, 2], [4, 0, 1], [6, 0, 2],
    ];

    for (const [pc, uc, mw] of cases) {
      it(`matches expected distribution for (${pc}, ${uc}, ${mw})`, () => {
        const roles = assignRoles(pc, uc, mw);
        const dist = getRoleDistribution(pc, uc, mw);
        expect(countRoles(roles)).toEqual(dist);
      });
    }
  });

  describe('contains only valid role strings', () => {
    const validRoles = new Set(['civil', 'undercover', 'mrwhite']);

    for (const pc of [3, 4, 5, 6, 7, 8, 10, 16]) {
      it(`only contains valid roles for ${pc} players`, () => {
        const roles = assignRoles(pc, 1, 1);
        for (const role of roles) {
          expect(validRoles.has(role)).toBe(true);
        }
      });
    }
  });

  describe('with mrWhiteCount=0, never includes mrwhite role', () => {
    for (const pc of [3, 4, 5, 6, 7, 8]) {
      it(`does not contain mrwhite for ${pc} players`, () => {
        const roles = assignRoles(pc, 1, 0);
        expect(roles).not.toContain('mrwhite');
      });
    }
  });

  describe('with undercoverCount=0, never includes undercover role', () => {
    for (const pc of [4, 5, 6, 7, 8]) {
      it(`does not contain undercover for ${pc} players`, () => {
        const roles = assignRoles(pc, 0, 1);
        expect(roles).not.toContain('undercover');
      });
    }
  });

  describe('shuffle produces varying orderings', () => {
    it('produces at least 2 different orderings over 50 runs', () => {
      const seen = new Set<string>();
      for (let i = 0; i < 50; i++) {
        const roles = assignRoles(6, 1, 1);
        seen.add(roles.join(','));
      }
      expect(seen.size).toBeGreaterThanOrEqual(2);
    });

    it('produces at least 2 different orderings for 8 players over 50 runs', () => {
      const seen = new Set<string>();
      for (let i = 0; i < 50; i++) {
        const roles = assignRoles(8, 2, 0);
        seen.add(roles.join(','));
      }
      expect(seen.size).toBeGreaterThanOrEqual(2);
    });
  });
});

describe('maxIntrus', () => {
  it('garde les civils majoritaires', () => {
    expect([3, 4, 5, 6, 7, 8].map(maxIntrus)).toEqual([1, 1, 2, 2, 3, 3]);
    expect(maxIntrus(1)).toBe(1);
  });
});

describe('computeFinalCounts', () => {
  it('reprend exactement les nombres choisis', () => {
    expect(computeFinalCounts({ undercoverCount: 2, mrWhiteCount: 1, randomSplit: false })).toEqual({ finalUC: 2, finalMW: 1 });
    expect(computeFinalCounts({ undercoverCount: 0, mrWhiteCount: 2, randomSplit: false })).toEqual({ finalUC: 0, finalMW: 2 });
  });

  it('en mode surprise, la somme reste égale au total', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 200; i++) {
      const { finalUC, finalMW } = computeFinalCounts({ undercoverCount: 3, mrWhiteCount: 0, randomSplit: true });
      expect(finalUC + finalMW).toBe(3);
      expect(finalUC).toBeGreaterThanOrEqual(0);
      expect(finalMW).toBeGreaterThanOrEqual(0);
      seen.add(finalMW);
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe('clampIntrusCounts', () => {
  const cfg = (undercoverCount: number, mrWhiteCount: number) => ({ undercoverCount, mrWhiteCount, randomSplit: false });

  it('ne change rien quand le réglage est valide', () => {
    expect(clampIntrusCounts(8, cfg(2, 1))).toEqual({ undercoverCount: 2, mrWhiteCount: 1 });
  });

  it('plafonne le total à maxIntrus en retirant d\'abord les Mr White', () => {
    expect(clampIntrusCounts(5, cfg(1, 3))).toEqual({ undercoverCount: 1, mrWhiteCount: 1 });
    expect(clampIntrusCounts(3, cfg(1, 1))).toEqual({ undercoverCount: 1, mrWhiteCount: 0 });
    expect(clampIntrusCounts(4, cfg(5, 0))).toEqual({ undercoverCount: 1, mrWhiteCount: 0 });
  });

  it('garde un Mr White seul quand il n\'y a pas d\'Undercover', () => {
    expect(clampIntrusCounts(6, cfg(0, 5))).toEqual({ undercoverCount: 0, mrWhiteCount: 2 });
  });

  it('un total nul devient 1 Undercover', () => {
    expect(clampIntrusCounts(6, cfg(0, 0))).toEqual({ undercoverCount: 1, mrWhiteCount: 0 });
  });
});
