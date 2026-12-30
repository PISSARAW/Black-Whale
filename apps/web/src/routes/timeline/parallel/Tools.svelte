<script lang="ts">
  import { tick } from 'svelte'
  import type { Desk } from './desk.svelte'
  import { modes, findShots, type Shot } from './score'
  import Icon from '../../theories/workspace/Icon.svelte'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  let { desk, full }: { desk: Desk; full: () => void } = $props()
  const fr = $derived(desk.fr)
  let query = $state(''),
    index = $state(0),
    editing = $state(false)
  let form = $state<HTMLFormElement>(),
    input = $state<HTMLInputElement>()
  const matches = $derived(query.trim() ? findShots(desk.data, query).slice(0, 8) : [])
  const label = $derived(fr ? 'Rechercher dans les intrigues' : 'Search storylines')
  const expand = $derived(
    desk.expanded
      ? fr
        ? 'Quitter le plein écran'
        : 'Exit full screen'
      : fr
        ? 'Plein écran'
        : 'Full screen',
  )
  function select(shot?: Shot) {
    if (shot) {
      desk.go(shot)
      if (!desk.expanded) window.scrollTo({ top: 0, behavior: 'instant' })
      input?.blur()
    }
    query = ''
    editing = false
    index = 0
  }
  function close(e: Event) {
    if (!form?.contains(e.target as Node)) {
      editing = false
      index = 0
    }
  }
  async function focus() {
    desk.panel = undefined
    editing = true
    await tick()
    input?.focus()
  }
  function keys(e: KeyboardEvent) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || document.querySelector('dialog[open]'))
      return
    if (e.key === '/' && !(e.target as HTMLElement)?.closest('select,input,textarea')) {
      e.preventDefault()
      void focus()
    }
  }
  function edit(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      input?.blur()
      select()
    }
    if (!matches.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    index = (index + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length
    form?.querySelectorAll('.hits button')[index]?.scrollIntoView({ block: 'nearest' })
  }
</script>

<svelte:window onpointerdown={close} onfocusin={close} onkeydown={keys} />
<div class="commands" class:editing>
  <button class="launch" aria-label={label} onclick={focus}><ShipIcon name="search" /></button>
  <form
    bind:this={form}
    onsubmit={(e) => {
      e.preventDefault()
      select(matches[index])
    }}
    role="search"
  >
    <button aria-label={fr ? 'Rechercher' : 'Search'}><ShipIcon name="search" /></button>
    <input
      type="search"
      bind:this={input}
      aria-label={label}
      placeholder={label}
      autocomplete="off"
      bind:value={query}
      oninput={() => (index = 0)}
      onkeydown={edit}
      onfocus={() => {
        editing = true
        desk.panel = undefined
      }}
    />
    {#if editing}<button type="button" aria-label={fr ? 'Fermer' : 'Close'} onclick={() => select()}
        ><Icon name="close" /></button
      >{/if}
    {#if editing && query.trim()}
      <div class="hits">
        {#each matches as shot, i (shot.id)}
          <button type="button" class:focused={i === index} onclick={() => select(shot)}>
            <small>Ch. {shot.number}</small><span>{shot.name}</span>
          </button>
        {:else}<p>
            {fr ? 'Aucun résultat jusqu’au chapitre' : 'No results through chapter'}
            {desk.data.chapter}.
          </p>{/each}
      </div>
    {/if}
  </form>
  <button class="chosen" aria-expanded={desk.panel === 'modes'} onclick={() => desk.open('modes')}
    ><ShipIcon name="layers" />{modes[desk.mode][desk.lang]}<Icon name="down" size={13} /></button
  >
  <button
    class="cross-btn"
    title={modes.cross[desk.lang]}
    aria-label={modes.cross[desk.lang]}
    aria-expanded={desk.panel === 'links'}
    onclick={() => desk.open('links')}
    ><Icon name="shuffle" /><span>{modes.cross[desk.lang]}</span></button
  >
  <button
    class="filter-btn"
    aria-expanded={desk.panel === 'filters'}
    aria-label={fr ? 'Filtres' : 'Filters'}
    onclick={() => desk.open('filters')}
    ><svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
      ><path d="M5 3v6m0 4v8M12 3v11m0 4v3M19 3v3m0 4v11" /><circle cx="5" cy="11" r="2" /><circle
        cx="12"
        cy="16"
        r="2"
      /><circle cx="19" cy="8" r="2" /></svg
    ><span>{fr ? 'Filtres' : 'Filters'}</span>{#if desk.filters.length}<b>{desk.filters.length}</b
      >{/if}</button
  >
  <button aria-label={expand} title={expand} onclick={full}
    ><svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      aria-hidden="true"
      ><path
        d={desk.expanded
          ? 'M8 3v5H3m13-5v5h5M8 21v-5H3m13 5v-5h5'
          : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'}
      /></svg
    ></button
  >
</div>
