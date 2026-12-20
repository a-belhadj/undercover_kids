import { beforeEach, describe, expect, it } from 'vitest'
import { load, save } from './persist'

beforeEach(() => localStorage.clear())

describe('persist', () => {
  it('renvoie le fallback quand la clé est absente', () => {
    expect(load('x', 42)).toBe(42)
  })

  it('relit ce qui a été sauvegardé', () => {
    save('x', { a: [1, 2] })
    expect(load('x', {})).toEqual({ a: [1, 2] })
  })

  it('renvoie le fallback pour un JSON invalide', () => {
    localStorage.setItem('uk2-x', '{pas du json')
    expect(load('x', 7)).toBe(7)
  })

  it('renvoie le fallback quand le type ne correspond pas', () => {
    save('x', 'texte')
    expect(load('x', 7)).toBe(7)
    save('y', {})
    expect(load<string[]>('y', [])).toEqual([])
    save('z', null)
    expect(load('z', {})).toEqual({})
  })
})
