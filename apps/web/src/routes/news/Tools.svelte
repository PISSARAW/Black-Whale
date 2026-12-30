<script lang="ts">
  import Icon from '$lib/components/editorial/Icon.svelte'
  import type { Brief } from './editions'
  import type { Reader } from './reader.svelte'
  let { reader, item, share = false }: { reader: Reader; item: Brief; share?: boolean } = $props()
  const fr = $derived(reader.fr)
  const saved = $derived(reader.library.saved.includes(item.slug))
  const saveLabel = $derived(
    saved
      ? fr
        ? 'Retirer des favoris'
        : 'Remove from favorites'
      : fr
        ? 'Ajouter aux favoris'
        : 'Add to favorites',
  )
  const shareLabel = $derived(fr ? 'Partager' : 'Share')
  const title = $derived(item[reader.lang].title)
</script>

<button
  class="df-icon hn-save"
  disabled={!reader.ready}
  aria-label={saveLabel + ' · ' + title}
  title={saveLabel}
  aria-pressed={saved}
  onclick={() => reader.bookmark(item)}><Icon name="bookmark" filled={saved} size={19} /></button
>
{#if share}
  <button
    class="df-icon hn-share"
    disabled={!reader.ready}
    aria-label={shareLabel + ' · ' + title}
    title={shareLabel}
    onclick={() => reader.share(item)}><Icon name="share" size={18} /></button
  >
{/if}
