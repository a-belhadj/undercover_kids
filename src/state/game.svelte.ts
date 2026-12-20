import type { CheatLog, DuoVote, EmojiPair, GamePhase, Player, RosterPlayer, Winner } from '../types/game'
import { buildSpeakingOrder, checkGameOver, createPlayers, pickPair } from '../logic/gameEngine'
import { computeFinalCounts } from '../logic/roles'
import { setPairsEnabled, settings } from './settings.svelte'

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
  vote: DuoVote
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

/** Nouvelle manche : nouvelle paire, rôles et ordre de parole pour les joueurs donnés. */
function deal(people: Pick<RosterPlayer, 'name' | 'avatarEmoji' | 'avatarColor'>[], duoVote: DuoVote | null = game.duo?.vote ?? null): void {
  const { finalUC, finalMW } = duoVote ? { finalUC: 0, finalMW: 0 } : computeFinalCounts(settings)
  const pair = pickPair(settings.selectedCategories, settings.disabledPairIds)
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
  if (duoVote && !together) {
    const odd = players[Math.floor(Math.random() * 2)]
    Object.assign(odd, { role: 'undercover', emoji: pair.undercover, emojiLabel: pair.undercoverLabel })
  }
  Object.assign(game, fresh(), {
    phase: 'reveal',
    players,
    currentPair: pair,
    speakingOrder: buildSpeakingOrder(players, settings.mrWhiteCannotStart),
    duo: duoVote ? { vote: duoVote, together, guesses: [null, null] } : null,
  })
}

export function goHome(): void {
  Object.assign(game, fresh())
}

export function startGame(people: RosterPlayer[]): void {
  deal(people)
}

export function startDuo(people: RosterPlayer[]): void {
  deal(people, settings.duoVote)
}

/** Enregistre la réponse d'un joueur ; en vote commun une seule réponse suffit. */
export function guessDuo(index: number, together: boolean): void {
  const duo = game.duo
  if (!duo) return
  if (duo.vote === 'common') duo.guesses = [together, together]
  else duo.guesses[index] = together
  if (duo.guesses.every((g) => g !== null)) game.phase = 'result'
}

export function replay(): void {
  deal(game.players)
}

/** Écarte la paire jouée (trop dure, ou vue) puis relance ; `firstPlayerIndex` passe en premier. */
export function disableCurrentPairAndReplay(firstPlayerIndex = 0): void {
  if (game.currentPair) setPairsEnabled([game.currentPair.id], false)
  const n = game.players.length
  const start = firstPlayerIndex > 0 && firstPlayerIndex < n ? firstPlayerIndex : 0
  deal([...game.players.slice(start), ...game.players.slice(0, start)])
}

// ── Révélation ───────────────────────────────────────────────

export function jumpToPlayer(index: number): void {
  if (!game.revealedPlayers.includes(index)) game.currentPlayerIndex = index
}

/** Marque le joueur comme ayant vu sa carte ; passe à la discussion quand tous l'ont vue. */
export function markRevealed(index: number): void {
  if (game.revealedPlayers.includes(index)) return
  game.revealedPlayers.push(index)
  if (game.revealedPlayers.length >= game.players.length) {
    game.phase = 'discussion'
    game.currentPlayerIndex = 0
  } else {
    game.currentPlayerIndex = game.players.findIndex((_, i) => !game.revealedPlayers.includes(i))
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
