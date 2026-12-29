<script lang="ts">
  import Icon from './Icon.svelte'
  import { useDirectory } from './directoryState.svelte'
  let { id, name }: { id: string; name: string } = $props()
  const state = useDirectory()
  const saved = $derived(state.favorites.includes(id))
  const add = $derived(state.fr ? 'Ajouter ' + name + ' aux favoris' : 'Favorite ' + name)
  const remove = $derived(
    state.fr ? 'Retirer ' + name + ' des favoris' : 'Remove ' + name + ' from favorites',
  )
</script>

<button
  type="button"
  class="bw-circle bw-star"
  aria-pressed={saved}
  aria-label={saved ? remove : add}
  onclick={() => state.toggleFavorite(id)}><Icon name="star" /></button
>
