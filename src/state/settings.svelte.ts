import type { DuoVote, PairDisplayMode, PlayerGroup, RosterPlayer } from '../types/game'
import { generateId } from '../lib/generateId'
import { load, save } from '../lib/persist'
import { clampIntrusCounts, maxIntrus } from '../logic/roles'

export interface AntiCheat {
  allowPeek: boolean
  peekAlarm: boolean
  allowShowAll: boolean
  showAllAlarm: boolean
}

export interface Settings {
  roster: RosterPlayer[]
  groups: PlayerGroup[]
  selectedPlayerIds: string[]
  disabledPairIds: string[]
  selectedCategories: string[]
  randomSplit: boolean
  easyMode: boolean
  mrWhiteCannotStart: boolean
  undercoverCount: number
  mrWhiteCount: number
  pairDisplayMode: PairDisplayMode
  antiCheat: AntiCheat
  duoPlayerIds: string[]
  duoVote: DuoVote
}

const DEFAULTS: Settings = {
  roster: [],
  groups: [],
  selectedPlayerIds: [],
  disabledPairIds: [],
  selectedCategories: [],
  randomSplit: false,
  easyMode: false,
  mrWhiteCannotStart: true,
  undercoverCount: 1,
  mrWhiteCount: 0,
  pairDisplayMode: 'both',
  antiCheat: { allowPeek: true, peekAlarm: true, allowShowAll: true, showAllAlarm: true },
  duoPlayerIds: [],
  duoVote: 'common',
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
  settings.selectedPlayerIds = settings.selectedPlayerIds.filter((pid) => pid !== id)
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

/** Total d'intrus : en mode surprise, il est réparti au sort entre Undercover et Mr White au lancement. */
export const intrusTotal = (): number => settings.undercoverCount + settings.mrWhiteCount

/**
 * Règle un rôle et déduit l'autre : le total reste entre 1 et `maxIntrus(playerCount)`.
 * Ex. 5 joueurs (max 2) : 1 Undercover + 1 Mr White, puis « 2 Undercover » → Mr White passe à 0.
 */
function setRole(role: 'undercoverCount' | 'mrWhiteCount', n: number, playerCount: number): void {
  const other = role === 'undercoverCount' ? 'mrWhiteCount' : 'undercoverCount'
  const mine = Math.max(0, Math.min(n, maxIntrus(playerCount)))
  const rest = Math.min(settings[other], maxIntrus(playerCount) - mine)
  settings[role] = mine
  settings[other] = mine + rest === 0 ? 1 : rest
}
export const setUndercoverCount = (n: number, playerCount: number): void => setRole('undercoverCount', n, playerCount)
export const setMrWhiteCount = (n: number, playerCount: number): void => setRole('mrWhiteCount', n, playerCount)

/** Mode surprise : fixe le total d'intrus (la répartition exacte n'a pas d'importance avant le tirage). */
export function setIntrusTotal(n: number): void {
  settings.undercoverCount = n
  settings.mrWhiteCount = 0
}

/** Active ou coupe le mode surprise ; à l'activation, on garde le même total. */
export function setRandomSplit(on: boolean): void {
  if (on) setIntrusTotal(intrusTotal())
  settings.randomSplit = on
}

/** Ramène le réglage à des valeurs jouables pour `playerCount` joueurs. */
export function fitIntrus(playerCount: number): void {
  Object.assign(settings, clampIntrusCounts(playerCount, settings))
}
