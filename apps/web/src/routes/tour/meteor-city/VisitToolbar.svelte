<script lang="ts">
  import { tick, type Snippet } from 'svelte'
  import { tourWords } from '$lib/tour/workspaceWords'
  import { t } from '$lib/i18n'
  import { LOCATIONS } from '../../../../demos/sarasa/meteor-city/locations'
  import { names } from './placeNames'
  import CityPlan from './CityPlan.svelte'

  let {
    fr,
    current,
    select,
    travel,
    immersive,
    fullscreen,
    tools,
    settings,
    focus,
  }: {
    fr: boolean
    current: string
    select: (id: string) => void
    travel: (id: string) => void
    immersive: boolean
    fullscreen: () => void
    tools: Snippet
    settings: Snippet
    focus: () => void
  } = $props()
  let modal: HTMLDialogElement
  let search = $state<HTMLInputElement>()
  let panel = $state<'map' | 'search' | 'settings'>('map')
  let query = $state('')
  function label(id: string) {
    if (id === 'cimetiere') return fr ? 'Cimetière · Tombe de Salassa' : 'Cemetery · Sarasa’s grave'
    return fr ? LOCATIONS.find((p) => p.id === id)!.label : names[id]
  }
  const normalize = (text: string) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
  const results = $derived(
    Object.keys(names).filter((id) =>
      normalize(label(id) + ' ' + id + (id === 'cimetiere' ? ' salassa sarasa' : '')).includes(
        normalize(query),
      ),
    ),
  )
  const title = $derived(
    panel === 'map'
      ? fr
        ? 'Plan de Meteor City'
        : 'Meteor City map'
      : panel === 'search'
        ? fr
          ? 'Chercher un lieu'
          : 'Find a place'
        : $tourWords.options,
  )
  async function open(next: typeof panel) {
    panel = next
    query = ''
    await tick()
    modal.showModal()
    if (next === 'search') search?.focus()
  }
  function go(id: string, walk = false) {
    modal.close()
    if (walk) travel(id)
    else select(id)
  }
  function skip(event: KeyboardEvent) {
    return event.repeat || event.ctrlKey || event.metaKey || event.altKey || modal?.open
  }
  function key(event: KeyboardEvent) {
    if (skip(event)) return
    if (
      event.target instanceof HTMLElement &&
      event.target.closest('input,textarea,select,[contenteditable]')
    )
      return
    if (event.key.toLowerCase() === 'm') void open('map')
    if (event.key.toLowerCase() === 'v') fullscreen()
    if (event.key === 'Escape' && immersive && !document.fullscreenElement) fullscreen()
  }
</script>

<svelte:window onkeydown={key} />
<nav aria-label={$tourWords.navigation} class="tour-toolbar">
  <div class="choices">
    <select
      aria-label={$tourWords.places}
      value={current}
      onchange={(event) => select(event.currentTarget.value)}
    >
      {#each Object.keys(names) as id (id)}<option value={id}>{label(id)}</option>{/each}
    </select>
    {@render tools()}
  </div>
  <div class="actions">
    <button class="map" onclick={() => open('map')} aria-keyshortcuts="M"
      ><svg viewBox="0 0 24 24" aria-hidden="true"
        ><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16" /></svg
      >{fr ? 'Plan' : 'Map'} <kbd>M</kbd></button
    >
    <button aria-label={fr ? 'Chercher un lieu' : 'Find a place'} onclick={() => open('search')}
      ><svg viewBox="0 0 24 24" aria-hidden="true"
        ><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></svg
      ><span>{fr ? 'Chercher un lieu' : 'Find a place'}</span></button
    >
    <button onclick={() => open('settings')}>{$tourWords.options}</button>
    <button
      aria-pressed={immersive}
      aria-label={immersive ? $t.tour.fullscreen.exit : $t.tour.fullscreen.enter}
      title={(immersive ? $t.tour.fullscreen.exit : $t.tour.fullscreen.enter) + ' (V)'}
      aria-keyshortcuts="V"
      onclick={fullscreen}
      ><svg viewBox="0 0 24 24" aria-hidden="true"
        ><path
          d={immersive
            ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5'
            : 'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5'}
        /></svg
      ></button
    >
  </div>
</nav>
<dialog
  bind:this={modal}
  aria-label={title}
  onclose={focus}
  onclick={(e) => {
    if (e.target === modal) modal.close()
  }}
>
  <div class="sheet">
    <header>
      <h2>{title}</h2>
      <button onclick={() => modal.close()}>{$tourWords.close} ×</button>
    </header>
    <div class="content">
      {#if panel === 'map'}
        <CityPlan {fr} {current} select={(id) => go(id)} travel={(id) => go(id, true)} />
      {:else if panel === 'search'}
        <input
          bind:this={search}
          type="search"
          bind:value={query}
          aria-label={$tourWords.places}
          placeholder={fr ? 'Rechercher un lieu…' : 'Search places…'}
          onkeydown={(e) => {
            if (e.key === 'Enter' && results.length) {
              e.preventDefault()
              go(results[0])
            }
          }}
        />
        {#each results as id (id)}
          <button
            class="result"
            aria-current={current === id ? 'location' : undefined}
            onclick={() => go(id)}>{label(id)} <span>{id === current ? '●' : '→'}</span></button
          >
        {:else}<p>{fr ? 'Aucun lieu trouvé.' : 'No matching place.'}</p>{/each}
      {:else}
        {@render settings()}
      {/if}
    </div>
  </div>
</dialog>

<style>
  nav,
  .actions,
  .choices,
  header,
  button {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }
  nav,
  header {
    justify-content: space-between;
  }
  nav {
    padding: 0.6rem 0;
    flex-wrap: wrap;
  }
  .choices {
    gap: 1rem;
    flex-wrap: wrap;
    min-width: 0;
  }
  button,
  select,
  input {
    font: inherit;
    font-size: 0.82rem;
    min-height: 44px;
    background: var(--surface-deep, #101216);
    color: var(--text-secondary);
    border: 1px solid var(--line-default);
    padding: 0.5rem 0.85rem;
    border-radius: 4px;
    cursor: pointer;
  }
  select {
    width: clamp(11rem, 19vw, 17rem);
    color: var(--text-primary);
  }
  button:hover,
  button:focus-visible,
  select:hover,
  .result[aria-current] {
    border-color: var(--accent-gold-bright);
    color: var(--accent-gold-bright);
  }
  .map {
    color: var(--accent-gold-bright);
    border-color: #75622b;
    background: #242116;
  }
  svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
  }
  kbd {
    opacity: 0.6;
    font-size: 0.7rem;
    margin-left: 0.35rem;
  }
  dialog {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100dvh;
    max-width: none;
    max-height: none;
    background: none;
    border: 0;
    padding: 0;
    margin: 0;
    color: var(--text-primary);
  }
  dialog::backdrop {
    background: #000a;
  }
  .sheet {
    width: min(465px, 100%);
    height: 100%;
    margin-left: auto;
    background: #0c0d10;
    overflow: auto;
    overscroll-behavior: contain;
    border-left: 1px solid var(--line-default);
  }
  header {
    position: sticky;
    top: 0;
    background: #0c0d10;
    z-index: 2;
    padding: 0.7rem 1rem;
    border-bottom: 1px solid var(--line-default);
  }
  h2 {
    margin: 0;
    font: 600 1rem var(--font-body, sans-serif);
  }
  .content {
    padding: 1rem;
  }
  input,
  .result {
    width: 100%;
    margin-bottom: 0.4rem;
    justify-content: space-between;
  }
  input {
    cursor: text;
    margin-bottom: 1rem;
  }
  :global(.immersive) nav {
    padding: 0.45rem 0.75rem;
  }
  @media (max-width: 940px) {
    .choices,
    .actions {
      width: 100%;
      gap: 0.35rem;
    }
    .choices > select {
      flex: 1;
      min-width: 0;
    }
    .actions button {
      flex: auto;
      justify-content: center;
      padding: 0.4rem;
      gap: 0.28rem;
    }
    .actions button:last-child {
      flex: 0 0 42px;
    }
    kbd {
      display: none;
    }
  }
  @media (max-width: 520px) {
    .actions button {
      font-size: 0.76rem;
    }
    nav {
      padding: 0.4rem 0;
    }
    button,
    select {
      min-height: 38px;
    }
    select {
      max-width: 48%;
    }
  }
</style>
