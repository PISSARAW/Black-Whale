<script lang="ts">
  import { pickPlace } from './bridge/selection'
  import Bookmark from './bridge/Bookmark.svelte'
  import Explorer from './journey/Explorer.svelte'
  import type { Bundle } from './journey/bundle.server'
  export let journey: Bundle
  const cityModule = () => import('./urban/City.svelte')
  import type { Entry } from './urban/powers.server'
  import { onMount } from 'svelte'
  import type { Atlas, Pin, Pose } from './types'
  import type { LayerMode } from './nature/client'
  import type { Viewer } from './viewer'
  export let atlas: Atlas
  const fr = atlas.fr
  const tr = (en: string, french: string) => (fr ? french : en)
  let canvas: HTMLCanvasElement
  let viewer: Viewer | undefined
  let chosen: Pin | null = null
  let record: Entry | undefined
  let opened: Entry | undefined
  const entries = atlas.directory ?? []
  const extras = entries.filter((e) => !atlas.pins.some((p) => p.id === e.id))
  const entryFor = (id: string) => entries.find((e) => e.id === id)
  const title = (id: string) => entryFor(id)?.name ?? atlas.pins.find((p) => p.id === id)?.label
  function selectRecord(e: Entry) {
    const pin = atlas.pins.find((p) => p.id === e.focus)
    if (pin) choose(pin)
    else {
      viewer?.choose(null)
      chosen = null
      query = ''
    }
    record = e
  }
  const categories = fr
    ? {
        country: 'Pays',
        power: 'Grande puissance',
        member: 'État de Mitene',
        district: 'District',
        city: 'Ville',
      }
    : {
        country: 'Country',
        power: 'World power',
        member: 'Mitene member',
        district: 'District',
        city: 'City',
      }
  let query = ''
  let failed = false
  let unavailable = false
  let layer: LayerMode = 'clouds'
  $: viewer?.layers(layer)
  let pose: Pose = { x: 0.5, y: 0.5, zoom: atlas.home, flat: true }
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  $: needle = fold(query.trim())
  $: results = atlas.pins.filter((p) =>
    fold(p.label + ' ' + (entryFor(p.id)?.name ?? '')).includes(needle),
  )
  $: others = extras.filter((e) => fold(e.name).includes(needle))
  function choose(p: Pin) {
    chosen = p
    record = entryFor(p.id)
    viewer?.choose(p)
    query = ''
  }
  onMount(() => {
    let active = true
    import('./viewer')
      .then(({ attach }) => {
        if (active)
          viewer = attach(canvas, atlas, {
            unavailable: () => {
              unavailable = true
              layer = 'political'
            },
            pick: (p) => {
              chosen = p
              record = p ? entryFor(p.id) : undefined
            },
            state: (p) => (pose = p),
          })
        if (!active) return
        const target = pickPlace(new URLSearchParams(location.search).get('place'), atlas, journey)
        if (chosen) viewer?.choose(chosen)
        else if (target.record) selectRecord(target.record)
        else if (target.pin) choose(target.pin)
        else if (target.region >= 0) {
          const focus = atlas.pins.find((p) => p.id === journey.places[target.region]?.focus)
          if (focus) choose(focus)
        }
      })
      .catch(() => {
        if (active) failed = true
      })
    return () => {
      active = false
      viewer?.destroy()
    }
  })
  const groups = {
    world: tr('World', 'Monde'),
    country: tr('Country', 'Pays'),
    site: tr('Landmark', 'Repère'),
    continent: tr('Region', 'Région'),
  }
  function points(ring: Atlas['patches'][number]['ring']) {
    return ring.map(([x, y]) => [x * 1000, y * 600].join(',')).join(' ')
  }
</script>

<section class="earth">
  <div class="top">
    <div>
      <small
        >Explore Black Whale / <a href={(fr ? '/fr' : '') + '/earth/guide'}
          >{tr('Atlas guide', 'Guide de l’atlas')} ↗</a
        ></small
      >
      <h1>Hunter Earth</h1>
    </div>
    <div class="modes">
      {#if viewer && atlas.patches.length}
        <select
          aria-label={tr('Map layer', 'Couche cartographique')}
          bind:value={layer}
          disabled={unavailable}
        >
          <option value="clouds">{tr('Relief and clouds', 'Relief et nuages')}</option>
          <option value="terrain">{tr('Relief', 'Relief')}</option>
          <option value="political">{tr('Political map', 'Carte politique')}</option>
        </select>
      {/if}
      {#if atlas.outer}<button disabled={!viewer} on:click={() => viewer?.home(1)}
          >{tr('World', 'Monde')}</button
        >{/if}
      <button disabled={!viewer} on:click={() => viewer?.home()}
        >{tr('Human world', 'Monde humain')}</button
      >
      <button disabled={!viewer} on:click={() => viewer?.toggle()}
        >{pose.flat ? tr('Globe', 'Globe') : tr('Flat map', 'Carte plane')}</button
      >
    </div>
  </div>
  <Explorer {atlas} data={journey} {viewer} openCity={(e) => (opened = e)} />
  <div class="body">
    <div class="stage">
      {#if !viewer}
        <svg viewBox="0 0 1000 600" role="img" aria-label={tr('Map', 'Carte')}>
          {#each atlas.patches as a (a.ring)}<polygon
              points={points(a.ring)}
              fill={a.band === 'ocean' ? '#123748' : '#46796c'}
              stroke="#add4c5"
            />{/each}
          {#each atlas.pins as pin (pin.id)}<circle
              cx={pin.at[0] * 1000}
              cy={pin.at[1] * 600}
              r={chosen?.id === pin.id ? 9 : 4}
              fill={chosen?.id === pin.id ? 'white' : '#edc56e'}
            />{/each}
        </svg>
      {/if}
      <canvas
        bind:this={canvas}
        class:ready={!!viewer}
        tabindex={viewer ? 0 : -1}
        aria-label={tr(
          'Globe. Arrow keys to rotate, plus and minus to zoom, Home to reset.',
          'Globe. Flèches pour tourner, plus et moins pour zoomer, Début pour recentrer.',
        )}
      ></canvas>
      {#if viewer}
        <span class="meter"
          >{pose.flat ? tr('Map', 'Carte') : tr('Globe', 'Globe')} ×{pose.zoom.toFixed(1)}</span
        >
        <div class="tools">
          <button aria-label={tr('Zoom in', 'Agrandir')} on:click={() => viewer?.zoom(1.6)}
            >+</button
          >
          <button aria-label={tr('Zoom out', 'Réduire')} on:click={() => viewer?.zoom(1 / 1.6)}
            >−</button
          >
          <button aria-label={tr('Recenter', 'Recentrer')} on:click={() => viewer?.home()}>◎</button
          >
        </div>
      {:else if failed}<span class="meter">{tr('Static map', 'Carte statique')}</span>{/if}
    </div>
    <aside>
      <small>{tr('Place index', 'Index des lieux')} · {atlas.pins.length + extras.length}</small>
      <input
        type="search"
        bind:value={query}
        placeholder={tr('Find a place', 'Rechercher un lieu')}
        aria-label={tr('Find a place', 'Rechercher un lieu')}
      />
      <div aria-live="polite">
        {#if record || chosen}{#key record?.id ?? chosen?.id}<Bookmark
              id={record?.id ?? chosen!.id}
              {fr}
            />{/key}{/if}
        {#if record}
          <article>
            <small>{categories[record.kind]}</small>
            <h2>{record.name}</h2>
            {#if record.parent}<p>{title(record.parent)}</p>{/if}
            {#if record.adjacent?.length}<p>
                {tr('Borders', 'Frontières')} · {record.adjacent.map(title).join(' · ')}
              </p>{/if}
            {#if record.focus === record.id}
              <p>
                {tr('Approximate location', 'Position approximative')} · {tr('Ch.', 'Ch.')}
                {chosen?.chapter}
              </p>
            {:else}
              <p>
                {tr('Unmapped', 'Position indéterminée')}{#if record.focus}
                  · {tr('View centred on', 'Vue centrée sur')} {title(record.focus)}{/if}
              </p>
            {/if}
            {#each entries.filter((e) => e.parent === record?.id) as child (child.id)}<button
                on:click={() => selectRecord(child)}>{child.name} ↗</button
              >{/each}
            {#if record.kind === 'city'}<button on:click={() => (opened = record)}
                >{tr('Explore simulated city', 'Explorer la ville simulée')} ↗</button
              >{/if}
          </article>
        {:else if chosen}
          <article>
            <small>{groups[chosen.group]}</small>
            <h2>{chosen.label}</h2>
            <p>
              {tr('Visible from chapter', 'Visible dès le chapitre')}
              {chosen.chapter} · {tr('Approximate location', 'Position approximative')}
            </p>
          </article>
        {/if}
      </div>
      <div class="list">
        {#each results as pin (pin.id)}
          <button aria-pressed={(record?.id ?? chosen?.id) === pin.id} on:click={() => choose(pin)}
            >{pin.label}<span>↗</span></button
          >
        {/each}
        {#each others as item (item.id)}
          <button aria-pressed={record?.id === item.id} on:click={() => selectRecord(item)}
            >{item.name}<span>{categories[item.kind]}</span></button
          >
        {/each}
        {#if !results.length && !others.length}<p>
            {tr('No match within your reading limit.', 'Aucun résultat dans ta limite de lecture.')}
          </p>{/if}
      </div>
    </aside>
  </div>
  {#if unavailable}<p role="status">
      {tr(
        'Terrain unavailable. Political map active.',
        'Relief indisponible. Carte politique active.',
      )}
    </p>{/if}
  {#if viewer && layer !== 'political' && atlas.patches.length}
    <p class="note">
      {tr(
        'Simulated landscape. Mountains, rivers, vegetation and weather are illustrative.',
        'Paysage simulé. Montagnes, rivières, végétation et météo sont imaginées.',
      )}
    </p>
  {/if}
  <p class="note">
    {tr(
      'Hypothetical reconstruction. Coastlines, scale and planetary shape are uncertain. Drag to rotate, scroll or pinch to zoom.',
      'Reconstitution hypothétique. Côtes, échelle et forme de la planète restent incertaines. Glisse pour tourner, utilise la molette ou pince pour zoomer.',
    )}
  </p>
  {#if opened}{#await cityModule()}<p role="status">
        {tr('Loading city…', 'Chargement du plan…')}
      </p>{:then mod}<svelte:component
        this={mod.default}
        entry={opened}
        {fr}
        close={() => (opened = undefined)}
      />{:catch}<button on:click={() => (opened = undefined)}
        >{tr('Plan unavailable · Close', 'Plan indisponible · Fermer')}</button
      >{/await}{/if}
</section>

<style>
  .earth :global(:focus-visible) {
    outline: 2px solid var(--accent-gold, #e2c979);
    outline-offset: 2px;
  }
  .earth :global(a) {
    color: var(--accent-gold, #e2c979);
    text-underline-offset: 0.2em;
  }
  .earth :global(button:hover:not(:disabled)) {
    border-color: var(--accent-gold, #e2c979);
  }
  .earth {
    color: var(--text-primary, #f0eee6);
    max-width: 1520px;
    margin: auto;
    padding: clamp(12px, 3vw, 40px);
  }
  .top,
  .modes,
  .list button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .top {
    margin-bottom: 20px;
  }
  h1,
  h2 {
    font-family: var(--font-display, Georgia), serif;
    line-height: 1.15;
    font-weight: 400;
    margin: 4px 0;
  }
  h1 {
    font-size: clamp(32px, 4vw, 54px);
  }
  h2 {
    font-size: 24px;
  }
  small,
  .meter {
    font: 11px/1.5 monospace;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--accent-gold, #e2c979);
  }
  .body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 295px;
    gap: 12px;
  }
  .stage,
  aside {
    background: #0b141a;
    border: 1px solid var(--line-subtle, #29383d);
    border-radius: 16px;
    overflow: hidden;
  }
  .stage {
    position: relative;
    min-height: clamp(470px, 67vh, 850px);
    background: radial-gradient(ellipse at center, #15303a, #060b10 78%);
  }
  canvas,
  svg {
    position: absolute;
    width: 100%;
    height: 100%;
    inset: 0;
  }
  canvas {
    visibility: hidden;
    touch-action: none;
    cursor: grab;
  }
  canvas:active {
    cursor: grabbing;
  }
  canvas.ready {
    visibility: visible;
  }
  .meter {
    position: absolute;
    top: 14px;
    left: 14px;
    background: #081318de;
    padding: 6px 12px;
    border-radius: 18px;
    pointer-events: none;
  }
  .tools {
    position: absolute;
    right: 12px;
    bottom: 12px;
    display: grid;
    gap: 4px;
  }
  button,
  select,
  input {
    font: inherit;
    font-size: 14px;
    color: inherit;
    background: #101e25;
    border: 1px solid #334249;
    border-radius: 9px;
    min-height: 42px;
    padding: 8px 13px;
  }
  select {
    appearance: none;
    color-scheme: dark;
    cursor: pointer;
    padding-right: 32px;
    background-image:
      linear-gradient(45deg, transparent 50%, var(--accent-gold, #e2c979) 50%),
      linear-gradient(135deg, var(--accent-gold, #e2c979) 50%, transparent 50%);
    background-position:
      right 17px center,
      right 12px center;
    background-size: 5px 5px;
    background-repeat: no-repeat;
  }
  button {
    cursor: pointer;
  }
  button:hover,
  button[aria-pressed='true'] {
    color: var(--accent-gold, #e2c979);
    border-color: #967e45;
  }
  :focus-visible {
    outline: 2px solid var(--accent-gold, #e2c979);
    outline-offset: -3px;
  }
  .tools button {
    font-size: 21px;
    width: 44px;
    padding: 4px;
  }
  aside {
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 11px;
    min-width: 0;
  }
  .list {
    overflow: auto;
    max-height: 42vh;
  }
  .list button {
    width: 100%;
    background: transparent;
    border: 0;
    border-bottom: 1px solid #27363c;
    border-radius: 0;
    text-align: left;
  }
  .list span {
    color: #70bdc1;
  }
  article {
    border-left: 2px solid #c8a956;
    padding: 4px 12px;
  }
  p {
    color: #a9b2b2;
    font-size: 13px;
    line-height: 1.55;
    margin: 6px 0;
  }
  .note {
    margin-top: 14px;
  }
  @media (max-width: 800px) {
    .earth :global(select),
    .earth :global(input) {
      font-size: 16px;
      max-width: 100%;
    }
    .earth :global(button) {
      min-height: 44px;
    }
    .earth :global(*) {
      min-width: 0;
      box-sizing: border-box;
      overflow-wrap: anywhere;
    }
    .modes {
      max-width: 100%;
    }
    .body {
      grid-template-columns: minmax(0, 1fr);
    }
    .stage {
      min-height: clamp(320px, 57svh, 540px);
    }
    .tools {
      display: flex;
    }
    .list {
      max-height: 220px;
    }
    .modes button {
      font-size: 13px;
      padding: 6px 9px;
    }
    .modes {
      gap: 5px;
    }
    .top {
      margin-bottom: 12px;
    }
    aside {
      padding: 14px;
    }
  }
</style>
