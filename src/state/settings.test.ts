import { beforeEach, describe, expect, it } from 'vitest'
import { flushSync } from 'svelte'
import {
  addGroup, addPlayer, loadSettings, removePlayer, setPairsEnabled, settings, toggleCategory,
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
