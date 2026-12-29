<script lang="ts">
  import { onMount, onDestroy, untrack } from 'svelte'
  import { page } from '$app/state'
  import { replaceState } from '$app/navigation'
  import DeckInfo from './DeckInfo.svelte'
  import { SvelteURL } from 'svelte/reactivity'
  import { link } from '$lib/i18n'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import {
    catalogue,
    empty,
    featured,
    type Chapters,
    type Marks,
    type Mark,
    type Mode,
    type Filter,
  } from './indexer'
  import Shelf from './Shelf.svelte'
  import Reader from './Reader.svelte'
  import Viewport from './Viewport.svelte'
  import Lineage from './Lineage.svelte'
  import Icon from './Icon.svelte'

  let { fr, chapters }: { fr: boolean; chapters: Chapters } = $props()
  const lib = $derived(catalogue(fr))
  const params = untrack(() => page.url.searchParams)
  const deepLink = untrack(
    () => lib.byId.get(params.get('object') ?? '') ?? lib.byId.get(params.get('space') ?? ''),
  )
  let id = $state(deepLink?.id ?? featured[0])
  const entry = $derived(lib.byId.get(id) ?? lib.rows[0])
  const initial = params.get('view')
  let mode = $state<Mode>(initial === 'deck' || initial === 'graph' ? initial : 'room')
  const scope = $derived({ lib, entry, overview: mode === 'deck' })
  const modes = $derived([
    { id: 'room', label: fr ? 'Pièce' : 'Room' },
    { id: 'deck', label: fr ? 'Pont' : 'Deck' },
    { id: 'graph', label: fr ? 'Liens' : 'Links' },
  ] as const)
  let marks = $state.raw<Marks>({})
  let temporary = $state(false)
  let open = $state(false)
  let filter = $state<Filter>({ ...empty, kind: 'all' })
  let tab = $state<'library' | 'chapters' | 'saved'>('library')
  const storeKey = 'black-whale.sources.v1'
  const fs = new Fullscreen()
  const expand = $derived(
    fs.immersive ? (fr ? 'Réduire' : 'Exit full screen') : fr ? 'Plein écran' : 'Full screen',
  )
  const library = $derived(fr ? 'Bibliothèque' : 'Library')
  const label = $derived(lib.name(entry.room))
  onMount(() => {
    try {
      const data = JSON.parse(localStorage.getItem(storeKey) ?? '{}')
      if (data && typeof data === 'object') marks = data
    } catch {
      temporary = true
    }
  })
  $effect(() => fs.watch())
  onDestroy(() => {
    if (fs.immersive) fs.leave()
  })
  function change(patch: Mark) {
    const next = { ...marks[id], ...patch }
    const updated = { ...marks }
    if (next.saved || next.note?.trim() || next.highlight) updated[id] = next
    else delete updated[id]
    marks = updated
    try {
      localStorage.setItem(storeKey, JSON.stringify(marks))
      temporary = false
    } catch {
      temporary = true
    }
  }
  function navigate(next: string, view: Mode) {
    const record = lib.byId.get(next)
    if (!record) return
    id = next
    open = false
    mode = view
    const url = new SvelteURL(page.url)
    url.searchParams.set('space', record.room.id)
    if (record.item) url.searchParams.set('object', next)
    else url.searchParams.delete('object')
    if (mode === 'room') url.searchParams.delete('view')
    else url.searchParams.set('view', mode)
    url.hash = 'sources'
    replaceState(url, page.state)
  }
  function select(next: string) {
    navigate(next, 'room')
    if (window.matchMedia('(max-width: 950px)').matches) {
      document.getElementById('sources')?.scrollIntoView({ block: 'start' })
    }
  }
  function goDeck(value: string) {
    const room = lib.rows.find((r) => r.level.id === value && !r.item)
    if (room) navigate(room.id, 'deck')
  }
  function chapter(n: number) {
    if (fs.immersive) void fs.toggle()
    tab = 'library'
    filter = { ...empty, chapter: n }
    open = true
  }
  function escape(e: KeyboardEvent) {
    if (e.key !== 'Escape') return
    if (open) open = false
    else if (fs.immersive) void fs.toggle()
  }
</script>

<svelte:window onkeydown={escape} />
<div id="sources" class="explorer" class:expanded={fs.immersive}>
  {#if open}<button
      class="curtain"
      aria-label={fr ? 'Fermer' : 'Close'}
      onclick={() => (open = false)}
    ></button>{/if}
  <div class="library" class:open>
    <Shelf
      {lib}
      {fr}
      {entry}
      {marks}
      {chapters}
      {select}
      {chapter}
      bind:tab
      bind:filter
      close={() => (open = false)}
    />
  </div>
  <div class="stage">
    <div class="bar">
      <button class="browse" title={library} aria-label={library} onclick={() => (open = true)}
        ><Icon name="shelf" /></button
      >
      <div class="modes">
        {#each modes as m (m.id)}
          <button aria-pressed={mode === m.id} onclick={() => navigate(id, m.id)}
            ><Icon name={m.id} size={16} />{m.label}</button
          >
        {/each}
      </div>
      <button class="expand" title={expand} aria-label={expand} onclick={() => fs.toggle()}
        ><Icon name={fs.immersive ? 'shrink' : 'expand'} /></button
      >
    </div>
    {#if mode === 'graph'}
      {#key id}<Lineage
          {lib}
          {entry}
          {fr}
          {chapter}
          select={(next) => navigate(next, 'graph')}
        />{/key}
    {:else}
      <Viewport
        {scope}
        {fr}
        select={(next) =>
          navigate(
            next,
            mode === 'deck' &&
              next !== scope.entry.room.id &&
              next !== scope.entry.level.parentSpaceId
              ? 'deck'
              : 'room',
          )}
      />
    {/if}
    {#if mode === 'deck'}
      <DeckInfo {lib} {entry} {fr} {goDeck} />
    {/if}
    <div class="caption">
      <div>
        <small
          >{lib.name(entry.deck)}{#if entry.level.parentSpaceId}
            · {lib.name(entry.level)}{/if}</small
        >
        <p>{label}</p>
      </div>
      <a href={$link('/tour') + '?space=' + entry.room.id}
        ><Icon name="pin" size={16} />{fr ? 'Visiter' : 'Visit'}<Icon
          name="external"
          size={14}
        /></a
      >
    </div>
  </div>
  {#key entry.id}<Reader
      {fr}
      {lib}
      {entry}
      {chapters}
      {change}
      {select}
      {chapter}
      mark={marks[entry.id] ?? {}}
      {temporary}
    />{/key}
</div>

<style>
  .explorer {
    --gold: #eac484;
    display: grid;
    grid-template-columns: clamp(267px, 22vw, 340px) minmax(0, 1fr) clamp(291px, 24vw, 380px);
    grid-template-rows: 100%;
    height: calc(100dvh - var(--header-height));
    min-height: 570px;
    position: relative;
    background: #0b141e;
    color: #eef3f6;
    scroll-margin-top: var(--header-height);
    isolation: isolate;
  }
  .explorer :global(button) {
    cursor: pointer;
  }
  .explorer :global(:focus-visible:not(input)) {
    outline: 2px solid #ca963e;
    outline-offset: -2px;
  }
  .library {
    min-height: 0;
    min-width: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 100%;
  }
  .stage {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    min-width: 0;
    isolation: isolate;
    position: relative;
    background: radial-gradient(
      ellipse at 51% 47%,
      #345161 0%,
      #192e3d 46%,
      #0d1925 80%,
      #09121b 100%
    );
  }
  .stage:before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image: radial-gradient(#bedde933 0.8px, transparent 1px);
    background-size: 22px 22px;
    mask-image: linear-gradient(transparent, #000 20%, #000 80%, transparent);
    z-index: -1;
  }
  .bar,
  .modes,
  .bar button,
  .caption,
  .caption a {
    display: flex;
    align-items: center;
  }
  .bar {
    position: relative;
    justify-content: center;
    padding: 18px 14px 0;
  }
  .modes {
    padding: 4px;
    border: 1px solid #ffffff24;
    background: #0b151ecc;
    border-radius: 12px;
    gap: 2px;
  }
  .bar button {
    font-size: 13px;
    font-weight: 550;
    gap: 7px;
    justify-content: center;
    border-radius: 8px;
    color: #b1bfcb;
    height: 34px;
    padding: 0 14px;
  }
  .bar button[aria-pressed='true'] {
    color: white;
    background: #304654;
    box-shadow: 0 2px 6px #0001;
  }
  .bar button:hover {
    color: var(--gold);
  }
  .bar .browse,
  .bar .expand {
    position: absolute;
    right: 17px;
    height: 38px;
    width: 38px;
    padding: 0;
    border: 1px solid #ffffff24;
    background: #0a141b99;
    color: #eaf1f5;
  }
  .bar .browse,
  .curtain {
    display: none;
  }
  .caption {
    padding: 16px 23px 24px;
    gap: 10px;
    justify-content: space-between;
    border-top: 1px solid #ffffff12;
    background: #09121b33;
  }
  .caption small {
    color: var(--gold);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 1.75px;
    font-weight: 600;
  }
  .caption p {
    font:
      normal clamp(20px, 1.8vw, 30px)/1.16 Georgia,
      serif;
    color: #f6f3eb;
    margin: 5px 0 0;
    text-wrap: balance;
  }
  .caption a {
    gap: 7px;
    flex: none;
    font-size: 13px;
    padding: 10px 13px;
    border: 1px solid #e8c48266;
    border-radius: 9px;
    color: var(--gold);
    background: #e8c48209;
  }
  .caption a:hover {
    background: #e8c48218;
  }
  .explorer.expanded {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: block;
    height: 100dvh;
    min-height: 0;
  }
  .expanded .stage {
    height: 100%;
  }
  .expanded .library,
  .expanded :global(article),
  .expanded .bar .browse {
    display: none;
  }
  @media (max-width: 1120px) {
    .bar button {
      padding: 0 9px;
    }
    .bar .expand {
      right: 10px;
    }
    .caption {
      padding: 14px;
    }
    .caption a {
      padding: 9px;
    }
  }
  @media (max-width: 950px) {
    .explorer {
      display: block;
      height: auto;
      min-height: 0;
    }
    .library {
      display: none;
      position: fixed;
      inset: var(--header-height) auto 0 0;
      width: min(360px, 92vw);
      z-index: 4;
    }
    .library.open {
      display: grid;
    }
    .curtain {
      display: block;
      position: fixed;
      inset: 0;
      background: #030608ae;
      z-index: 3;
    }
    .bar {
      padding: 10px 0 0;
    }
    .bar .browse {
      display: flex;
      left: 10px;
    }
    .stage {
      height: clamp(360px, 51dvh, 620px);
    }
    .caption {
      padding: 10px 15px 13px;
    }
    .caption p {
      font-size: 20px;
      margin-top: 3px;
    }
  }
  @media (max-width: 540px) {
    .bar button {
      font-size: 12px;
      gap: 5px;
      padding: 0 8px;
      height: 30px;
    }
    .bar .browse,
    .bar .expand {
      width: 34px;
      height: 34px;
    }
    .caption a {
      font-size: 12px;
      gap: 4px;
    }
  }
  @media (max-width: 363px) {
    .modes :global(svg) {
      display: none;
    }
  }
</style>
