import { emojiPairs } from '../data/emojiPairs'
import type { PairDisplayMode, Player, Role } from '../types/game'

export type Card = Pick<Player, 'emoji' | 'emojiLabel' | 'role'>

/** Ce que le lien d'un joueur transporte : ses cartes, et rien sur celles des autres. */
export interface CardSet {
  name: string
  /** Manche en cours à la création du lien (à partir de 1). */
  round: number
  mode: PairDisplayMode
  /** Mode facile : les rôles sont transportés. Sinon rien ne distingue un intrus (hors Mr White). */
  easy: boolean
  cards: Card[]
}

export const ROUNDS = 20
const MAX_NAME = 40
const NO_CARD = '--'
const ROLES: Record<string, Role> = { c: 'civil', u: 'undercover', m: 'mrwhite' }
const MODES: PairDisplayMode[] = ['both', 'icon', 'text']

// Une carte = position de la paire × 2 + côté, sur 2 caractères en base 36 (suffit jusqu'à 648 paires).
function cardCode({ emoji, emojiLabel }: Card): string {
  if (emoji === null) return NO_CARD
  for (const [i, p] of emojiPairs.entries()) {
    if (p.civil === emoji && p.civilLabel === emojiLabel) return (i * 2).toString(36).padStart(2, '0')
    if (p.undercover === emoji && p.undercoverLabel === emojiLabel) return (i * 2 + 1).toString(36).padStart(2, '0')
  }
  throw new Error('carte inconnue')
}

export function encodeCards({ name, round, mode, easy, cards }: CardSet): string {
  const json = JSON.stringify({
    v: 1,
    n: emojiPairs.length,
    p: [...name].slice(0, MAX_NAME).join(''),
    m: round,
    d: mode,
    c: cards.map(cardCode).join(''),
    r: easy ? cards.map((c) => c.role[0]).join('') : undefined,
  })
  const bytes = String.fromCharCode(...new TextEncoder().encode(json))
  return btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Renvoie `null` si le lien est abîmé ou vient d'une autre version du jeu. */
export function decodeCards(code: string): CardSet | null {
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0))
    const { v, n, p, m, d, c, r } = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    if (v !== 1 || n !== emojiPairs.length) return null
    if (typeof p !== 'string' || [...p].length > MAX_NAME) return null
    if (!Number.isInteger(m) || m < 1 || m > ROUNDS || !MODES.includes(d)) return null
    if (typeof c !== 'string' || c.length !== ROUNDS * 2) return null
    if (r !== undefined && (typeof r !== 'string' || !/^[cum]{20}$/.test(r))) return null

    const cards: Card[] = []
    for (let i = 0; i < ROUNDS; i++) {
      const chunk = c.slice(i * 2, i * 2 + 2)
      if (chunk === NO_CARD) {
        cards.push({ emoji: null, emojiLabel: null, role: 'mrwhite' })
        continue
      }
      if (!/^[0-9a-z]{2}$/.test(chunk)) return null
      const index = parseInt(chunk, 36)
      const pair = emojiPairs[Math.floor(index / 2)]
      if (!pair) return null
      const role = r ? ROLES[r[i]] : 'civil'
      cards.push(index % 2
        ? { emoji: pair.undercover, emojiLabel: pair.undercoverLabel, role }
        : { emoji: pair.civil, emojiLabel: pair.civilLabel, role })
    }
    return { name: p, round: m, mode: d, easy: r !== undefined, cards }
  } catch {
    return null
  }
}
