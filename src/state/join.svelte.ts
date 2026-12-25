import { decodeCards, ROUNDS, type CardSet } from '../lib/cardLink'
import { load, save } from '../lib/persist'

/** Téléphone d'un joueur : ouvert par son lien `#j=…`. `round` > 20 signifie « lien épuisé ». */
export const join = $state<{ active: boolean; set: CardSet | null; round: number }>({ active: false, set: null, round: 1 })

let code = ''

function read(): void {
  join.active = location.hash.startsWith('#j=')
  code = join.active ? location.hash.slice(3) : ''
  join.set = join.active ? decodeCards(code) : null
  if (!join.set) return
  // Même lien rouvert (rechargement, téléphone verrouillé) : on reprend à la manche où on était.
  const saved = load('join', { code: '', round: 0 })
  join.round = saved.code === code ? saved.round : join.set.round
}

export function setRound(round: number): void {
  join.round = Math.max(1, Math.min(round, ROUNDS + 1))
  save('join', { code, round: join.round })
}

export function leaveJoin(): void {
  history.replaceState(history.state, '', location.pathname + location.search)
  read()
}

read()
window.addEventListener('hashchange', read)
