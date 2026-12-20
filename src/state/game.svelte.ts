import type { CheatLog, EmojiPair, GamePhase, Player, RosterPlayer, Winner } from '../types/game'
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
})

export const game = $state<Game>(fresh())

/** Nouvelle manche : nouvelle paire, rôles et ordre de parole pour les joueurs donnés. */
function deal(people: Pick<RosterPlayer, 'name' | 'avatarEmoji' | 'avatarColor'>[]): void {
  const { finalUC, finalMW } = computeFinalCounts(settings)
  const pair = pickPair(settings.selectedCategories, settings.disabledPairIds)
  const players = createPlayers(
    people.map((p) => p.name),
    people.map((p) => p.avatarEmoji),
    people.map((p) => p.avatarColor),
    pair,
    finalUC,
    finalMW,
  )
  Object.assign(game, fresh(), {
    phase: 'reveal',
    players,
    currentPair: pair,
    speakingOrder: buildSpeakingOrder(players, settings.mrWhiteCannotStart),
  })
}

export function goHome(): void {
  Object.assign(game, fresh())
}

export function startGame(people: RosterPlayer[]): void {
  deal(people)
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
