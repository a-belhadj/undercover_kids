import { describe, expect, it } from 'vitest'
import { next } from './cycle'

describe('next', () => {
  it('avance puis boucle', () => {
    expect(next(['a', 'b', 'c'], 'a')).toBe('b')
    expect(next(['a', 'b', 'c'], 'c')).toBe('a')
  })
})
