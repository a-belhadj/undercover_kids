import { beforeEach, describe, expect, it } from 'vitest'
import { flushSync } from 'svelte'
import {
  addGroup, addPlayer, fitIntrus, intrusTotal, loadSettings, removePlayer, setIntrusTotal, setMrWhiteCount, setPairsEnabled, setRandomSplit, setUndercoverCount, settings, toggleCategory,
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

  it('persiste la sélection de joueurs et la nettoie à la suppression', () => {
    const a = addPlayer('A', '🐱', '#000')
    const b = addPlayer('B', '🐶', '#000')
    settings.selectedPlayerIds = [a.id, b.id]
    flushSync()
    expect(loadSettings().selectedPlayerIds).toEqual([a.id, b.id])
    removePlayer(a.id)
    expect(settings.selectedPlayerIds).toEqual([b.id])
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
  it('règle chaque rôle séparément', () => {
    setUndercoverCount(2, 8)
    setMrWhiteCount(1, 8)
    expect([settings.undercoverCount, settings.mrWhiteCount]).toEqual([2, 1])
    expect(settings.randomSplit).toBe(false)
  })

  it('un rôle réglé déduit l\'autre pour rester jouable', () => {
    setUndercoverCount(1, 5)
    setMrWhiteCount(1, 5)
    setUndercoverCount(2, 5)
    expect([settings.undercoverCount, settings.mrWhiteCount]).toEqual([2, 0])
    setMrWhiteCount(2, 5)
    expect([settings.undercoverCount, settings.mrWhiteCount]).toEqual([0, 2])
    setMrWhiteCount(9, 5)
    expect(settings.mrWhiteCount).toBe(2)
  })

  it('ne laisse jamais zéro intrus', () => {
    setUndercoverCount(1, 5)
    setMrWhiteCount(0, 5)
    setUndercoverCount(0, 5)
    expect([settings.undercoverCount, settings.mrWhiteCount]).toEqual([0, 1])
  })

  it('fitIntrus ramène le réglage au maximum, Mr White en premier', () => {
    settings.undercoverCount = 1
    settings.mrWhiteCount = 2
    fitIntrus(5)
    expect([settings.undercoverCount, settings.mrWhiteCount]).toEqual([1, 1])
    fitIntrus(3)
    expect([settings.undercoverCount, settings.mrWhiteCount]).toEqual([1, 0])
  })

  it('fitIntrus ne laisse jamais zéro intrus', () => {
    settings.undercoverCount = 0
    settings.mrWhiteCount = 0
    fitIntrus(6)
    expect(intrusTotal()).toBe(1)
  })

  it('le mode surprise garde le même total', () => {
    settings.undercoverCount = 1
    settings.mrWhiteCount = 1
    setRandomSplit(true)
    expect(settings.randomSplit).toBe(true)
    expect(intrusTotal()).toBe(2)
    setIntrusTotal(1)
    expect(intrusTotal()).toBe(1)
    setRandomSplit(false)
    expect(settings.randomSplit).toBe(false)
  })
})
