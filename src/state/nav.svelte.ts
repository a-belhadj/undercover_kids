export type Screen = 'home' | 'groups' | 'group' | 'pairs' | 'rules'

export const nav = $state<{ screen: Screen; groupId?: string }>({ screen: 'home' })

type Entry = { screen: Screen; groupId?: string }

// Chaque écran est une entrée d'historique : le bouton retour natif du téléphone revient à l'écran précédent.
history.replaceState({ screen: 'home' } satisfies Entry, '')
window.addEventListener('popstate', (e) => {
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
