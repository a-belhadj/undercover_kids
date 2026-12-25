import { describe, expect, it } from 'vitest'
import { emojiPairs } from '../data/emojiPairs'
import { decodeCards, encodeCards, type CardSet } from './cardLink'

const side = (i: number, flipped: boolean) => {
  const p = emojiPairs[i]
  return flipped ? { emoji: p.undercover, emojiLabel: p.undercoverLabel } : { emoji: p.civil, emojiLabel: p.civilLabel }
}
const white = { emoji: null, emojiLabel: null, role: 'mrwhite' as const }
const set: CardSet = {
  name: 'Zoé 🦄',
  round: 3,
  mode: 'icon',
  easy: false,
  cards: Array.from({ length: 20 }, (_, i) => (i === 5 ? white : { ...side(i * 7, i % 2 === 1), role: 'civil' as const })),
}
const encodeRaw = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')
const raw = (patch: object) => ({ ...JSON.parse(Buffer.from(encodeCards(set), 'base64url').toString()), ...patch })

describe('cardLink', () => {
  it('rend les mêmes cartes après aller-retour (accents, emoji, Mr White, côtés inversés)', () => {
    expect(decodeCards(encodeCards(set))).toEqual(set)
  })

  it('ne contient aucun rôle hors mode facile', () => {
    expect(raw({})).not.toHaveProperty('r')
  })

  it('transporte les rôles en mode facile', () => {
    const easy: CardSet = { ...set, easy: true, cards: set.cards.map((c, i) => (i === 1 ? { ...c, role: 'undercover' } : c)) }
    expect(decodeCards(encodeCards(easy))).toEqual(easy)
  })

  it('reste assez court pour un QR code', () => {
    expect(encodeCards({ ...set, easy: true }).length).toBeLessThan(300)
  })

  it('refuse un lien abîmé', () => {
    const bad = [
      '', '!!!', 'abc', encodeCards(set).slice(0, -5), encodeRaw(null), encodeRaw([1]),
      encodeRaw(raw({ v: 2 })), encodeRaw(raw({ n: 1 })), encodeRaw(raw({ p: 'x'.repeat(41) })), encodeRaw(raw({ p: 3 })),
      encodeRaw(raw({ m: 0 })), encodeRaw(raw({ m: 21 })), encodeRaw(raw({ d: 'x' })),
      encodeRaw(raw({ c: 'zz' })), encodeRaw(raw({ c: '' })), encodeRaw(raw({ c: '0' })), encodeRaw(raw({ e: 1, r: 'x' })),
    ]
    for (const code of bad) expect(decodeCards(code), code).toBeNull()
  })
})
