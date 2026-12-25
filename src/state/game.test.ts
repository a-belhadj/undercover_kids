import { beforeEach, describe, expect, it } from 'vitest'
import { emojiPairs } from '../data/emojiPairs'
import {
  disableCurrentPairAndReplay, eliminate, game, goHome, guessDuo, jumpToPlayer, linkPlayer, markRevealed, party, replay, startDuo, startGame,
} from './game.svelte'
import { decodeCards } from '../lib/cardLink'
import { loadSettings, settings } from './settings.svelte'

const people = ['A', 'B', 'C', 'D', 'E'].map((name, i) => ({
  id: `p${i}`, name, avatarEmoji: '🐱', avatarColor: '#000',
}))

beforeEach(() => {
  localStorage.clear()
  Object.assign(settings, loadSettings())
  goHome()
})

describe('startGame', () => {
  it('distribue les rôles et passe en révélation', () => {
    settings.undercoverCount = 2
    settings.mrWhiteCount = 0
    settings.randomSplit = false
    startGame(people)
    expect(game.phase).toBe('reveal')
    expect(game.players).toHaveLength(5)
    expect(game.players.filter((p) => p.role === 'undercover')).toHaveLength(2)
    expect(game.speakingOrder.toSorted()).toEqual([0, 1, 2, 3, 4])
  })

  it('respecte un Undercover et un Mr White choisis', () => {
    settings.undercoverCount = 1
    settings.mrWhiteCount = 1
    settings.randomSplit = false
    startGame(people)
    expect(game.players.filter((p) => p.role === 'undercover')).toHaveLength(1)
    expect(game.players.filter((p) => p.role === 'mrwhite')).toHaveLength(1)
  })

  it('ne tire jamais une paire désactivée', () => {
    const [keep, ...rest] = emojiPairs.filter((p) => p.category === 'animals')
    settings.selectedCategories = ['animals']
    settings.disabledPairIds = rest.map((p) => p.id)
    for (let i = 0; i < 30; i++) {
      startGame(people)
      expect(game.currentPair?.id).toBe(keep.id)
    }
  })
})

describe('replay', () => {
  it('garde les mêmes joueurs et remet la partie à zéro', () => {
    startGame(people)
    markRevealed(0)
    replay()
    expect(game.players.map((p) => p.name)).toEqual(['A', 'B', 'C', 'D', 'E'])
    expect(game.revealedPlayers).toEqual([])
    expect(game.phase).toBe('reveal')
  })

  it('disableCurrentPairAndReplay écarte la paire et redonne la main au joueur choisi, sans changer les places', () => {
    startGame(people)
    const old = game.currentPair!.id
    disableCurrentPairAndReplay(2)
    expect(settings.disabledPairIds).toContain(old)
    expect(game.currentPair!.id).not.toBe(old)
    expect(game.players.map((p) => p.name)).toEqual(['A', 'B', 'C', 'D', 'E'])
    expect(game.currentPlayerIndex).toBe(2)
    expect(party.round).toBe(2)
  })
})

describe('révélation', () => {
  it('passe à la discussion quand tous ont vu leur carte', () => {
    startGame(people)
    jumpToPlayer(3)
    expect(game.currentPlayerIndex).toBe(3)
    for (let i = 0; i < 5; i++) markRevealed(i)
    expect(game.phase).toBe('discussion')
    expect(game.currentPlayerIndex).toBe(0)
  })

  it('ignore une carte déjà vue', () => {
    startGame(people)
    markRevealed(0)
    markRevealed(0)
    expect(game.revealedPlayers).toEqual([0])
    jumpToPlayer(0)
    expect(game.currentPlayerIndex).toBe(1)
  })
})

describe('élimination', () => {
  it('les civils gagnent quand tous les intrus sont éliminés', () => {
    startGame(people)
    game.players.forEach((p, i) => { if (p.role !== 'civil') eliminate(i) })
    expect(game.winner).toBe('civil')
    expect(game.phase).toBe('result')
  })

  it('la partie continue tant qu’il reste des civils et des intrus', () => {
    startGame(people)
    const civil = game.players.findIndex((p) => p.role === 'civil')
    eliminate(civil)
    expect(game.winner).toBeNull()
  })
})

describe('mode à deux', () => {
  const duo = people.slice(0, 2)

  it('distribue deux cartes, identiques une fois sur deux', () => {
    const seen = new Set<boolean>()
    for (let i = 0; i < 100; i++) {
      startDuo(duo)
      expect(game.players).toHaveLength(2)
      expect(game.duo!.together).toBe(game.players[0].emoji === game.players[1].emoji)
      seen.add(game.duo!.together)
    }
    expect(seen.size).toBe(2)
  })

  it('attend les deux réponses, et replay garde le mode', () => {
    startDuo(duo)
    game.phase = 'discussion'
    guessDuo(0, true)
    expect(game.phase).toBe('discussion')
    guessDuo(1, false)
    expect(game.phase).toBe('result')
    replay()
    expect(game.duo).not.toBeNull()
    expect(game.players).toHaveLength(2)
  })
})

describe('téléphones des joueurs', () => {
  const link = (i: number) => decodeCards(linkPlayer(i).split('#j=')[1])!
  const card = (i: number) => ({ emoji: game.players[i].emoji, emojiLabel: game.players[i].emojiLabel })

  it('le lien donne les cartes que le joueur aura à chaque manche', () => {
    startGame(people)
    const set = link(1)
    expect(set.name).toBe('B')
    expect(set.round).toBe(1)
    expect(set.cards).toHaveLength(20)
    for (let round = 0; round < 20; round++) {
      expect(set.cards[round]).toMatchObject(card(1))
      replay()
    }
  })

  it('un joueur connecté compte comme ayant vu sa carte aux manches suivantes', () => {
    startGame(people)
    link(0)
    expect(party.linked).toEqual([0])
    expect(game.revealedPlayers).toEqual([])
    markRevealed(0)
    replay()
    expect(game.revealedPlayers).toEqual([0])
    expect(game.currentPlayerIndex).toBe(1)
    disableCurrentPairAndReplay(0)
    expect(game.currentPlayerIndex).toBe(1)
  })

  it('tous connectés : discussion directe', () => {
    startGame(people)
    people.forEach((_, i) => link(i))
    replay()
    expect(game.phase).toBe('discussion')
  })

  it('après 20 manches, nouveau lot et nouveaux liens, sans répéter de paire', () => {
    startGame(people)
    link(0)
    const ids = [game.currentPair!.id]
    for (let i = 0; i < 20; i++) {
      replay()
      ids.push(game.currentPair!.id)
    }
    expect(new Set(ids).size).toBe(21)
    expect(party.round).toBe(1)
    expect(party.linked).toEqual([])
  })

  it('goHome oublie les connexions', () => {
    startGame(people)
    link(0)
    goHome()
    expect(party.linked).toEqual([])
  })
})
