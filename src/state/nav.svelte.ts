import { game } from './game.svelte'

export type Screen = 'home' | 'setup' | 'groups' | 'group' | 'pairs' | 'rules' | 'duo'

export const nav = $state<{ screen: Screen; groupId?: string }>({ screen: 'home' })

type Entry = { screen: Screen; groupId?: string }

// Chaque écran est une entrée d'historique : le bouton retour natif du téléphone revient à l'écran précédent.
history.replaceState({ screen: 'home' } satisfies Entry, '')
window.addEventListener('popstate', (e) => {
  // Pendant une partie, le retour natif ne doit pas la quitter par accident : on reste sur place.
  if (game.phase !== 'home') return history.pushState({ screen: nav.screen, groupId: nav.groupId } satisfies Entry, '')
  const s = (e.state as Entry | null) ?? { screen: 'home' }
  nav.screen = s.screen
  nav.groupId = s.groupId
})

export const go = (screen: Screen, groupId?: string): void => {
  nav.screen = screen
  nav.groupId = groupId
  history.pushState({ screen, groupId } satisfies Entry, '')
}

export const back = (): void => history.back()
