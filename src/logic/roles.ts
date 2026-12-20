import type { Role } from '../types/game';
import { shuffle } from '../lib/shuffle';

interface RoleDistribution {
  civil: number;
  undercover: number;
  mrwhite: number;
}

/**
 * Compute role distribution from explicit counts.
 * Civil count = playerCount - undercoverCount - mrWhiteCount.
 * Clamps to ensure at least 1 civil and valid totals.
 */
export function getRoleDistribution(
  playerCount: number,
  undercoverCount: number,
  mrWhiteCount: number,
): RoleDistribution {
  // Clamp special roles: civilians must be the strict majority (at least half+1)
  const maxSpecial = Math.floor((playerCount - 1) / 2);
  const uc = Math.max(0, Math.min(undercoverCount, maxSpecial));
  const mw = Math.max(0, Math.min(mrWhiteCount, maxSpecial - uc));
  const civil = playerCount - uc - mw;

  return { civil, undercover: uc, mrwhite: mw };
}

/** Réglage des intrus : nombre de chaque rôle, ou (`randomSplit`) un total dont la répartition est tirée au sort. */
export interface IntrusConfig {
  undercoverCount: number;
  mrWhiteCount: number;
  randomSplit: boolean;
}

/** Nombre maximal d'intrus pour `playerCount` joueurs : les civils restent majoritaires. */
export const maxIntrus = (playerCount: number): number => Math.max(1, Math.floor((playerCount - 1) / 2));

/** Nombre final d'Undercover et de Mr White. En mode surprise, le total est tiré au sort entre les deux rôles. */
export function computeFinalCounts(config: IntrusConfig): { finalUC: number; finalMW: number } {
  const { undercoverCount, mrWhiteCount, randomSplit } = config;
  if (!randomSplit) return { finalUC: undercoverCount, finalMW: mrWhiteCount };
  const total = undercoverCount + mrWhiteCount;
  const finalMW = Math.floor(Math.random() * (total + 1));
  return { finalUC: total - finalMW, finalMW };
}

/**
 * Ramène le réglage à une valeur jouable pour `playerCount` joueurs :
 * total entre 1 et `maxIntrus`, en retirant d'abord des Mr White ; un total nul devient 1 Undercover.
 */
export function clampIntrusCounts(
  playerCount: number,
  config: IntrusConfig,
): { undercoverCount: number; mrWhiteCount: number } {
  const max = maxIntrus(playerCount);
  const uc = Math.max(0, Math.round(config.undercoverCount));
  const mw = Math.max(0, Math.round(config.mrWhiteCount));
  if (uc + mw === 0) return { undercoverCount: 1, mrWhiteCount: 0 };
  const undercoverCount = Math.min(uc, max);
  return { undercoverCount, mrWhiteCount: Math.min(mw, max - undercoverCount) };
}

export function assignRoles(
  playerCount: number,
  undercoverCount: number,
  mrWhiteCount: number,
): Role[] {
  const dist = getRoleDistribution(playerCount, undercoverCount, mrWhiteCount);
  const roles: Role[] = [
    ...Array<Role>(dist.civil).fill('civil'),
    ...Array<Role>(dist.undercover).fill('undercover'),
    ...Array<Role>(dist.mrwhite).fill('mrwhite'),
  ];

  return shuffle(roles);
}
