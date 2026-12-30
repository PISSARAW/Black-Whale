<script lang="ts">
  import { locale } from '$lib/i18n'
  import Icon from '../theories/workspace/Icon.svelte'
  let { name, marked, onclick }: { name: string; marked: boolean; onclick: () => void } = $props()
  const fr = $derived($locale === 'fr')
</script>

<button
  class="mark bw-small"
  aria-pressed={marked}
  aria-label={(marked
    ? fr
      ? 'Retirer des favoris'
      : 'Remove from favorites'
    : fr
      ? 'Ajouter aux favoris'
      : 'Add to favorites') +
    ' · ' +
    name}
  {onclick}
>
  <Icon name="bookmark" filled={marked} size={16} />
</button>
