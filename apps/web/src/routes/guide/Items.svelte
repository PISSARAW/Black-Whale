<script lang="ts">
  import { tick } from 'svelte'
  import { locale } from '$lib/i18n'
  import type { Entry } from './guide'
  import Item from './Entry.svelte'
  import Icon from './Icon.svelte'
  let {
    items,
    ready,
    anchor = '',
    follow,
    search = false,
  }: {
    items: Entry[]
    ready: boolean
    anchor?: string
    follow?: (id: string) => void
    search?: boolean
  } = $props()
  const size = 8
  const target = $derived(items.findIndex((entry) => entry.id === anchor))
  let offset = $derived(target > 0 ? Math.floor(target / size) * size : 0)
  const end = $derived(Math.min(offset + size, items.length))
  let list: HTMLDivElement
  async function move(amount: number) {
    offset += amount * size
    await tick()
    list.focus({ preventScroll: true })
    list.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
</script>

<div class={search ? 'gd-list gd-results' : 'gd-solo'} bind:this={list} tabindex="-1">
  {#each ready ? items.slice(offset, end) : items as item (item.kind + '-' + item.id)}
    <Item {item} {search} {anchor} {follow} />
  {/each}
  {#if ready && items.length > size}
    <div class="gd-pager">
      <span aria-live="polite"
        >{offset + 1}–{end} {$locale === 'fr' ? 'sur' : 'of'} {items.length}</span
      >
      <button
        type="button"
        aria-label={$locale === 'fr' ? 'Page précédente' : 'Previous page'}
        disabled={!offset}
        onclick={() => move(-1)}><Icon name="prev" /></button
      >
      <button
        type="button"
        aria-label={$locale === 'fr' ? 'Page suivante' : 'Next page'}
        disabled={end === items.length}
        onclick={() => move(1)}><Icon name="next" /></button
      >
    </div>
  {/if}
</div>
