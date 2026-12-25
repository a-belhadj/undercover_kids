import type { CheatLog, EmojiPair, GamePhase, Player, RosterPlayer, Winner } from '../types/game'
import { buildSpeakingOrder, checkGameOver, createPlayers, pickPair } from '../logic/gameEngine'
import { computeFinalCounts } from '../logic/roles'
import { setPairsEnabled, settings } from './settings.svelte'
import { emojiPairs } from '../data/emojiPairs'
import { encodeCards, ROUNDS } from '../lib/cardLink'

interface Game {
  phase: GamePhase
  players: Player[]
  currentPair: EmojiPair | null
  currentPlayerIndex: number
  speakingOrder: number[]
  winner: Winner | null
  cheatLog: CheatLog
  revealedPlayers: number[]
  /** Mode « À deux » ; `null` pour une partie normale. */
  duo: Duo | null
}

export interface Duo {
  /** Les deux joueurs ont-ils la même carte ? */
  together: boolean
  /** Réponses données (« ensemble » = true), dans l'ordre des joueurs. */
  guesses: (boolean | null)[]
}

const fresh = (): Game => ({
  phase: 'home',
  players: [],
  currentPair: null,
  currentPlayerIndex: 0,
  speakingOrder: [],
  winner: null,
  cheatLog: { peekCounts: {}, showAllCount: 0 },
  revealedPlayers: [],
  duo: null,
})

export const game = $state<Game>(fresh())

interface Deal {
  pair: EmojiPair
  players: Player[]
  /** « À deux » : les deux joueurs ont la même carte ; `null` pour une partie normale. */
  together: boolean | null
}

/**
 * La soirée, conservée d'une manche à l'autre : les manches sont tirées d'avance pour que le lien
 * envoyé à un joueur contienne déjà ses cartes. `linked` : places des joueurs qui jouent sur leur téléphone.
 */
export const party = $state<{ round: number; linked: number[] }>({ round: 0, linked: [] })
let deals: Deal[] = []
let used: string[] = []

type Person = Pick<RosterPlayer, 'name' | 'avatarEmoji' | 'avatarColor'>

function draw(people: Person[], isDuo: boolean): Deal {
  const { finalUC, finalMW } = isDuo ? { finalUC: 0, finalMW: 0 } : computeFinalCounts(settings)
  const { selectedCategories: cats, disabledPairIds: disabled } = settings
  // Toutes les paires jouables sont passées : on recommence à piocher dedans.
  const left = emojiPairs.some((p) => (!cats.length || cats.includes(p.category)) && !disabled.includes(p.id) && !used.includes(p.id))
  if (!left) used = []
  const pair = pickPair(cats, [...disabled, ...used])
  used.push(pair.id)
  const players = createPlayers(
    people.map((p) => p.name),
    people.map((p) => p.avatarEmoji),
    people.map((p) => p.avatarColor),
    pair,
    finalUC,
    finalMW,
  )
  // À deux : une fois sur deux, un des joueurs reçoit l'autre côté de la paire.
  const together = Math.random() < 0.5
  if (isDuo && !together) {
    const odd = players[Math.floor(Math.random() * 2)]
    Object.assign(odd, { role: 'undercover', emoji: pair.undercover, emojiLabel: pair.undercoverLabel })
  }
  return { pair, players, together: isDuo ? together : null }
}

const drawRounds = (people: Person[], isDuo: boolean): Deal[] => Array.from({ length: ROUNDS }, () => draw(people, isDuo))

/** Premier joueur, à partir de `from`, qui n'a pas encore vu sa carte ; -1 s'ils l'ont tous vue. */
function nextUnseen(from: number): number {
  const n = game.players.length
  for (let k = 0; k < n; k++) {
    const i = (from + k) % n
    if (!game.revealedPlayers.includes(i)) return i
  }
  return -1
}

/** Met en jeu la manche `party.round`. Les joueurs connectés ont déjà leur carte sur leur téléphone. */
function play(first = 0): void {
  const { pair, players, together } = deals[party.round - 1]
  Object.assign(game, fresh(), {
    phase: 'reveal',
    players: players.map((p) => ({ ...p })),
    currentPair: pair,
    speakingOrder: buildSpeakingOrder(players, settings.mrWhiteCannotStart),
    duo: together === null ? null : { together, guesses: [null, null] },
    revealedPlayers: [...party.linked],
  })
  const next = nextUnseen(first)
  if (next < 0) game.phase = 'discussion'
  else game.currentPlayerIndex = next
}

/** Nouvelle soirée : tire les manches d'avance et oublie les téléphones connectés. */
function start(people: Person[], isDuo: boolean): void {
  used = []
  deals = drawRounds(people, isDuo)
  Object.assign(party, { round: 1, linked: [] })
  play()
}

/** Manche suivante ; une fois le lot épuisé, il en faut un nouveau, donc de nouveaux liens. */
function nextRound(first = 0): void {
  if (party.round >= deals.length) {
    deals = drawRounds(game.players, game.duo !== null)
    Object.assign(party, { round: 0, linked: [] })
  }
  party.round++
  play(first)
}

export function goHome(): void {
  Object.assign(game, fresh())
  Object.assign(party, { round: 0, linked: [] })
  deals = []
}

export function startGame(people: RosterPlayer[]): void {
  start(people, false)
}

export function startDuo(people: RosterPlayer[]): void {
  start(people, true)
}

/** Connecte le téléphone d'un joueur : sa carte ne sera plus montrée ici. Renvoie son lien. */
export function linkPlayer(index: number): string {
  if (!party.linked.includes(index)) party.linked.push(index)
  const code = encodeCards({
    name: game.players[index].name,
    round: party.round,
    mode: settings.pairDisplayMode,
    easy: settings.easyMode && !game.duo,
    cards: deals.map((d) => d.players[index]),
  })
  return `${location.origin}${location.pathname}#j=${code}`
}

/** Enregistre la réponse secrète d'un joueur ; la manche finit quand les deux ont répondu. */
export function guessDuo(index: number, together: boolean): void {
  const duo = game.duo
  if (!duo) return
  duo.guesses[index] = together
  if (duo.guesses.every((g) => g !== null)) game.phase = 'result'
}

export function replay(): void {
  nextRound()
}

/** Écarte la paire jouée (trop dure, ou vue) puis relance ; `firstPlayerIndex` reprend la main. */
export function disableCurrentPairAndReplay(firstPlayerIndex = 0): void {
  if (game.currentPair) setPairsEnabled([game.currentPair.id], false)
  nextRound(firstPlayerIndex)
}

// ── Révélation ───────────────────────────────────────────────

export function jumpToPlayer(index: number): void {
  if (!game.revealedPlayers.includes(index)) game.currentPlayerIndex = index
}

/** Marque le joueur comme ayant vu sa carte ; passe à la discussion quand tous l'ont vue. */
export function markRevealed(index: number): void {
  if (game.revealedPlayers.includes(index)) return
  game.revealedPlayers.push(index)
  const next = nextUnseen(index)
  if (next < 0) {
    game.phase = 'discussion'
    game.currentPlayerIndex = 0
  } else {
    game.currentPlayerIndex = next
  }
}

// ── Discussion ───────────────────────────────────────────────

export function eliminate(index: number): void {
  game.players[index].eliminated = true
  const winner = checkGameOver(game.players)
  if (winner) {
    game.winner = winner
    game.phase = 'result'
  }
}

// ── Journal anti-triche ──────────────────────────────────────

export function logPeek(index: number): void {
  game.cheatLog.peekCounts[index] = (game.cheatLog.peekCounts[index] ?? 0) + 1
}

export function logShowAll(): void {
  game.cheatLog.showAllCount++
}
