<script lang="ts">
  import Overlay from './Overlay.svelte'
  import PlayerForm from './PlayerForm.svelte'
  import { updatePlayer } from '../state/settings.svelte'
  import type { RosterPlayer } from '../types/game'

  let { person, onclose }: { person: RosterPlayer; onclose: () => void } = $props()

  const save = (name: string, emoji: string, color: string) => {
    updatePlayer(person.id, name, emoji, color)
    onclose()
  }
</script>

<Overlay native {onclose}>
  <p>Modifier {person.name}</p>
  <PlayerForm initial={{ name: person.name, emoji: person.avatarEmoji, color: person.avatarColor }} submitLabel="✅ Enregistrer" onadd={save} />
</Overlay>
