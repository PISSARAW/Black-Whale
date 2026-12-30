<script lang="ts">
  import { locale } from '$lib/i18n'
  import Icon from '../questions/Icon.svelte'
  import { bookmarks, toggleBookmark } from './bookmarks'
  let { number, ready }: { number: number; ready: boolean } = $props()
  const saved = $derived($bookmarks.includes(number))
  const fr = $derived($locale === 'fr')
  const add = $derived(fr ? 'Ajouter aux marque-pages' : 'Add bookmark')
  const remove = $derived(fr ? 'Retirer des marque-pages' : 'Remove bookmark')
</script>

<button
  class="cp-round cp-mark"
  type="button"
  disabled={!ready}
  aria-pressed={saved}
  aria-label={(saved ? remove : add) + (fr ? ' · Chapitre ' : ' · Chapter ') + number}
  onclick={() => toggleBookmark(number)}
>
  <Icon name="star" fill={saved} size={22} />
</button>
