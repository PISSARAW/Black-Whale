<script lang="ts">
  import { tick } from 'svelte'
  import { base } from '$app/paths'
  import Icon from '$lib/components/ship/ShipIcon.svelte'
  import type { Reel } from './reel.svelte'
  import { lookup, type Scene } from './reading'
  import Glyph from './Glyph.svelte'
  let { book, full }: { book: Reel; full: () => void } = $props()
  const fr = $derived(book.fr)
  let query = $state(''),
    open = $state(false),
    index = $state(0)
  let field = $state<HTMLInputElement>(),
    form = $state<HTMLFormElement>()
  const matches = $derived(query.trim() ? lookup(book.data, query).slice(0, 8) : [])
  const label = $derived(fr ? 'Rechercher dans le récapitulatif' : 'Search the recap')
  const expand = $derived(
    book.expanded
      ? fr
        ? 'Quitter le plein écran'
        : 'Exit full screen'
      : fr
        ? 'Plein écran'
        : 'Full screen',
  )
  function close() {
    open = false
    query = ''
    index = 0
    field?.blur()
  }
  function dismiss(e: Event) {
    if (open && !form?.contains(e.target as Node)) close()
  }
  async function search() {
    open = true
    await tick()
    field?.focus()
  }
  function keys(e: KeyboardEvent) {
    if (e.key !== '/' || book.panel || e.altKey || e.ctrlKey || e.metaKey) return
    if ((e.target as HTMLElement)?.closest('input,textarea,select')) return
    e.preventDefault()
    void search()
  }
  function pick(shot?: Scene) {
    if (shot) book.jump(shot)
    close()
  }
  function edit(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    }
    if (!matches.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    index = (index + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length
    form?.querySelectorAll('.answers button')[index]?.scrollIntoView({ block: 'nearest' })
  }
</script>

<svelte:window onkeydown={keys} onpointerdown={dismiss} onfocusin={dismiss} />
<div class="tools" class:searching={open}>
  <button class="launch" aria-label={label} onclick={search}><Icon name="search" /></button>
  <form
    bind:this={form}
    role="search"
    onsubmit={(e) => {
      e.preventDefault()
      pick(matches[index])
    }}
  >
    <button type="submit" aria-label={fr ? 'Rechercher' : 'Search'}><Icon name="search" /></button>
    <input
      type="search"
      aria-label={label}
      placeholder={fr ? 'Rechercher une scène, un personnage…' : 'Search scenes and characters…'}
      autocomplete="off"
      bind:this={field}
      bind:value={query}
      oninput={() => (index = 0)}
      onkeydown={edit}
      onfocus={() => {
        open = true
        book.playing = false
      }}
    />
    {#if open}<button type="button" aria-label={fr ? 'Fermer' : 'Close'} onclick={close}
        ><Icon name="close" /></button
      >{/if}
    {#if open && query.trim()}
      <div class="answers">
        {#each matches as shot, i (shot.id)}
          <button type="button" class:pointed={i === index} onclick={() => pick(shot)}>
            <img src={base + shot.still} alt="" /><span
              ><small>Ch. {shot.issue}</small>{shot.name}</span
            ></button
          >
        {:else}<p>
            {fr ? 'Aucun résultat jusqu’au chapitre' : 'No result through chapter'}
            {book.data.chapter}.
          </p>{/each}
      </div>
    {/if}
  </form>
  <button class="main-tool" onclick={() => book.open('menu')} aria-haspopup="dialog"
    ><Icon name="layers" />{fr ? 'Récapitulatif' : 'Recap'}<Glyph name="down" size={15} /></button
  >
  <button
    class="connections"
    disabled={!book.current}
    aria-label={fr ? 'Carte des liens' : 'Connections'}
    onclick={() => book.open('map')}
    ><Glyph name="map" size={21} /><span>{fr ? 'Liens' : 'Links'}</span></button
  >
  <button
    class="letters"
    disabled={!book.current}
    title={fr ? 'Mode lecture' : 'Reading mode'}
    aria-label={fr ? 'Mode lecture' : 'Reading mode'}
    onclick={() => book.open('reading')}>Aa</button
  >
  <button aria-label={expand} title={expand} onclick={full}
    ><Glyph name={book.expanded ? 'shrink' : 'enlarge'} size={21} /></button
  >
</div>
