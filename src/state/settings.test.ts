import { beforeEach, describe, expect, it } from 'vitest'
import { flushSync } from 'svelte'
import {
  addGroup, addPlayer, chooseIntrus, fitIntrus, intrusChoice, intrusChoices, intrusMode, loadSettings, removePlayer, setPairsEnabled, setIntrusMode, setUndercoverCount, settings, toggleCategory,
} from './settings.svelte'

beforeEach(() => {
  localStorage.clear()
  Object.assign(settings, loadSettings())
})

describe('settings', () => {
  it('persiste les modifications et les relit', () => {
    settings.easyMode = true
    settings.antiCheat.allowPeek = false
    addPlayer(' Léa ', '🦊', '#fff')
    flushSync()

    const reloaded = loadSettings()
    expect(reloaded.easyMode).toBe(true)
    expect(reloaded.antiCheat).toMatchObject({ allowPeek: false, allowShowAll: true })
    expect(reloaded.roster.map((p) => p.name)).toEqual(['Léa'])
  })

  it('supprimer un joueur le retire des groupes', () => {
    const a = addPlayer('A', '🐱', '#000')
    const b = addPlayer('B', '🐶', '#000')
    addGroup('Famille', [a.id, b.id])
    removePlayer(a.id)
    expect(settings.groups[0].playerIds).toEqual([b.id])
  })

  it('active et désactive des paires sans doublon', () => {
    setPairsEnabled(['a1', 'a2'], false)
    setPairsEnabled(['a1'], false)
    expect(settings.disabledPairIds.sort()).toEqual(['a1', 'a2'])
    setPairsEnabled(['a1'], true)
    expect(settings.disabledPairIds).toEqual(['a2'])
  })

  it('bascule une catégorie', () => {
    toggleCategory('animals')
    expect(settings.selectedCategories).toEqual(['animals'])
    toggleCategory('animals')
    expect(settings.selectedCategories).toEqual([])
  })

  it('ignore un contenu stocké corrompu', () => {
    localStorage.setItem('uk2-settings', '[1,2]')
    expect(loadSettings().roster).toEqual([])
  })
})

describe('intrus', () => {
  it('traduit le mode en réglages et inversement', () => {
    settings.intrusCount = 2
    for (const mode of ['undercover', 'mrwhite', 'random', 'custom'] as const) {
      setIntrusMode(mode)
      expect(intrusMode()).toBe(mode)
    }
  })

  it('limite les intrus pour garder une majorité de civils', () => {
    settings.intrusCount = 5
    fitIntrus(5)
    expect(settings.intrusCount).toBe(2)
    fitIntrus(3)
    expect(settings.intrusCount).toBe(1)
  })

  it('la répartition manuelle donne le reste à Mr White', () => {
    settings.intrusCount = 3
    setIntrusMode('custom')
    setUndercoverCount(2)
    expect([settings.undercoverCount, settings.mrWhiteCount]).toEqual([2, 1])
    setUndercoverCount(9)
    expect([settings.undercoverCount, settings.mrWhiteCount]).toEqual([3, 0])
  })

  it('repasse en mode simple quand il ne reste qu’un intrus à répartir', () => {
    settings.intrusCount = 2
    setIntrusMode('custom')
    setUndercoverCount(0)
    settings.intrusCount = 1
    fitIntrus(3)
    expect(intrusMode()).toBe('mrwhite')
  })

  it('propose des tuiles selon le nombre de joueurs et les applique', () => {
    expect(intrusChoices(3)).toEqual(['u1', 'm1', 'random'])
    expect(intrusChoices(5)).toEqual(['u1', 'm1', 'u2', 'm2', 'um', 'random'])
    chooseIntrus('um')
    expect(intrusChoice()).toBe('um')
    chooseIntrus('m2')
    expect(intrusChoice()).toBe('m2')
    chooseIntrus('random')
    expect(intrusChoice()).toBe('random')
    chooseIntrus('u1')
    expect(intrusChoice()).toBe('u1')
  })
})
