<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { GameId } from '$lib/games/library'
  import type { Game } from '$lib/games/catalog'
  import Icon from './Icon.svelte'

  let { game, saved, toggle }: { game: Game; saved: boolean; toggle: (id: GameId) => void } =
    $props()
  const label = $derived(
    $locale === 'fr'
      ? saved
        ? 'Retirer des favoris'
        : 'Ajouter aux favoris'
      : saved
        ? 'Remove from favorites'
        : 'Add to favorites',
  )
</script>

<button
  type="button"
  class="round favorite"
  class:saved
  aria-label={label + ' · ' + game.title}
  title={label}
  onclick={() => toggle(game.id)}
>
  <Icon name="heart" size={19} filled={saved} />
</button>

<style>
  .favorite.saved {
    color: var(--accent);
  }
</style>
