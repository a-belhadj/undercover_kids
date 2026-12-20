import type { PairDisplayMode, PlayerGroup, RosterPlayer } from '../types/game'
import { generateId } from '../lib/generateId'
import { load, save } from '../lib/persist'
import { clampIntrusCounts } from '../logic/roles'

export interface AntiCheat {
  allowPeek: boolean
  peekAlarm: boolean
  allowShowAll: boolean
  showAllAlarm: boolean
}

export interface Settings {
  roster: RosterPlayer[]
  groups: PlayerGroup[]
  disabledPairIds: string[]
  selectedCategories: string[]
  undercoverEnabled: boolean
  mrWhiteEnabled: boolean
  randomSplit: boolean
  easyMode: boolean
  mrWhiteCannotStart: boolean
  intrusCount: number
  undercoverCount: number
  mrWhiteCount: number
  pairDisplayMode: PairDisplayMode
  antiCheat: AntiCheat
}

const DEFAULTS: Settings = {
  roster: [],
  groups: [],
  disabledPairIds: [],
  selectedCategories: [],
  undercoverEnabled: true,
  mrWhiteEnabled: false,
  randomSplit: false,
  easyMode: false,
  mrWhiteCannotStart: true,
  intrusCount: 1,
  undercoverCount: 1,
  mrWhiteCount: 0,
  pairDisplayMode: 'both',
  antiCheat: { allowPeek: true, peekAlarm: true, allowShowAll: true, showAllAlarm: true },
}

export function loadSettings(): Settings {
  const stored = load<Partial<Settings>>('settings', {})
  return { ...DEFAULTS, ...stored, antiCheat: { ...DEFAULTS.antiCheat, ...stored.antiCheat } }
}

export const settings = $state<Settings>(loadSettings())

// Sauvegarde automatique : toute modification de `settings` (y compris via bind:) est persistée.
$effect.root(() => {
  $effect(() => save('settings', $state.snapshot(settings)))
})

// ── Joueurs ──────────────────────────────────────────────────

export function addPlayer(name: string, avatarEmoji: string, avatarColor: string): RosterPlayer {
  const player = { id: generateId(), name: name.trim(), avatarEmoji, avatarColor }
  settings.roster.push(player)
  return player
}

export function updatePlayer(id: string, name: string, avatarEmoji: string, avatarColor: string): void {
  const p = settings.roster.find((x) => x.id === id)
  if (p) Object.assign(p, { name: name.trim(), avatarEmoji, avatarColor })
}

export function removePlayer(id: string): void {
  settings.roster = settings.roster.filter((p) => p.id !== id)
  for (const g of settings.groups) g.playerIds = g.playerIds.filter((pid) => pid !== id)
}

// ── Groupes ──────────────────────────────────────────────────

export function addGroup(name: string, playerIds: string[]): PlayerGroup {
  const group = { id: generateId(), name: name.trim(), playerIds }
  settings.groups.push(group)
  return group
}

export function removeGroup(id: string): void {
  settings.groups = settings.groups.filter((g) => g.id !== id)
}

// ── Paires et catégories ─────────────────────────────────────

/** Active ou désactive un ensemble de paires (une paire, une catégorie, ou toutes). */
export function setPairsEnabled(ids: string[], enabled: boolean): void {
  const rest = settings.disabledPairIds.filter((id) => !ids.includes(id))
  settings.disabledPairIds = enabled ? rest : [...rest, ...ids.filter((id, i) => ids.indexOf(id) === i)]
}

export function toggleCategory(id: string): void {
  const cats = settings.selectedCategories
  settings.selectedCategories = cats.includes(id) ? cats.filter((c) => c !== id) : [...cats, id]
}

// ── Intrus ───────────────────────────────────────────────────

export type IntrusMode = 'undercover' | 'mrwhite' | 'random' | 'custom'

export function intrusMode(): IntrusMode {
  if (!settings.mrWhiteEnabled) return 'undercover'
  if (!settings.undercoverEnabled) return 'mrwhite'
  return settings.randomSplit ? 'random' : 'custom'
}

export function setIntrusMode(mode: IntrusMode): void {
  settings.undercoverEnabled = mode !== 'mrwhite'
  settings.mrWhiteEnabled = mode !== 'undercover'
  settings.randomSplit = mode === 'random'
  fitIntrus(settings.intrusCount * 2 + 1)
}

/** Nombre maximal d'intrus pour `playerCount` joueurs : les civils restent majoritaires. */
export const maxIntrus = (playerCount: number): number => Math.max(1, Math.floor((playerCount - 1) / 2))

/** Ramène le nombre d'intrus et leur répartition à des valeurs valides pour `playerCount` joueurs. */
export function fitIntrus(playerCount: number): void {
  Object.assign(settings, clampIntrusCounts(playerCount, settings))
  // Un seul intrus : rien à répartir, on retombe sur un mode simple.
  if (intrusMode() === 'custom' && settings.intrusCount < 2) setIntrusMode(settings.undercoverCount > 0 ? 'undercover' : 'mrwhite')
}

/** Répartition manuelle : `undercover` Undercover, le reste de Mr White. */
export function setUndercoverCount(undercover: number): void {
  settings.undercoverCount = Math.max(0, Math.min(undercover, settings.intrusCount))
  settings.mrWhiteCount = settings.intrusCount - settings.undercoverCount
}

/** Les répartitions proposées : id → [Undercover, Mr White], `random` = 1 intrus tiré au sort. */
const CHOICES: Record<string, [number, number]> = { u1: [1, 0], m1: [0, 1], u2: [2, 0], m2: [0, 2], um: [1, 1], random: [1, 0] }

/** Les ids proposés pour `playerCount` joueurs (un seul intrus max : pas de choix à 2). */
export const intrusChoices = (playerCount: number): string[] =>
  Object.keys(CHOICES).filter((id) => id === 'random' || CHOICES[id][0] + CHOICES[id][1] <= maxIntrus(playerCount))

/** Id de la répartition en cours, ou '' si elle ne correspond à aucune tuile. */
export function intrusChoice(): string {
  const mode = intrusMode()
  if (mode === 'random') return 'random'
  if (mode === 'undercover') return `u${settings.intrusCount}`
  if (mode === 'mrwhite') return `m${settings.intrusCount}`
  return settings.undercoverCount === 1 && settings.mrWhiteCount === 1 ? 'um' : ''
}

export function chooseIntrus(id: string): void {
  const [u, m] = CHOICES[id]
  settings.undercoverEnabled = id === 'random' || u > 0
  settings.mrWhiteEnabled = id === 'random' || m > 0
  settings.randomSplit = id === 'random'
  settings.intrusCount = u + m
  settings.undercoverCount = u
  settings.mrWhiteCount = m
}
