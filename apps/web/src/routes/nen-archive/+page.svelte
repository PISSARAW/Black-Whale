<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte'
  import { page } from '$app/stores'
  import { locale } from '$lib/i18n'
  import Seo from '$lib/components/Seo.svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import NenArchiveScene from '$lib/nen/NenArchiveScene.svelte'
  import { playCall, playTechnique } from '$lib/nen/archive-audio'
  import type { NenArchiveEntry, NenArchiveKind } from '$lib/nen/archive'
  import { backdrop } from '$lib/nen/archive-backdrop'
  import { previewQueue } from '$lib/nen/archive-renderer'
  import {
    catalogue,
    commandFor,
    initialEntry,
    names,
    pageSize,
    search,
    type Category,
    type Sort,
  } from './catalogue'
  import Gallery from './Gallery.svelte'
  import Toolbar from './Toolbar.svelte'
  import Icon from './Icon.svelte'
  import './archive-layout.css'
  import './archive-details.css'
  import './archive-responsive.css'

  import type { PageData } from './$types'
  export let data: PageData
  let mounted = false
  onMount(() => {
    mounted = true
  })
  let width = 0
  let filter: Category = 'all'
  let query = ''
  let sort: Sort = 'featured'
  let selected: NenArchiveEntry
  let grid = false
  let expanded = false
  let studio = false
  let lightMenus = false
  let details = false
  let spin = false
  let zoom = 1
  let scene: NenArchiveScene
  let stage: HTMLElement
  let techniqueSignal = 0
  let crySignal = 0
  let techniqueActive = false
  let crying = false
  let status = ''
  let audioContext: AudioContext | undefined
  let previews: ReturnType<typeof previewQueue> | undefined
  let statusTimeout: ReturnType<typeof setTimeout>
  let techniqueTimeout: ReturnType<typeof setTimeout>
  let cryTimeout: ReturnType<typeof setTimeout>

  $: fr = $locale === 'fr'
  $: entryId = $page.url.searchParams.get('entry')
  $: entries =
    data.entryIds === null ? catalogue : catalogue.filter((e) => data.entryIds?.includes(e.id))
  $: selected = initialEntry(entryId, entries)
  $: visible = search({ query, filter, sort, locale: $locale }, entries)
  $: if (visible.length && !visible.includes(selected)) selected = visible[0]
  $: index = visible.indexOf(selected)
  $: name = selected?.name[$locale]
  $: if (selected) stopEffects()
  $: size = pageSize(width, grid)
  $: left = Math.max(0, Math.min(Math.floor(index / size) * size, visible.length - size))
  $: strip = visible.slice(left, left + size)
  $: empty = visible.length === 0
  $: preset = selected?.kind === 'cats-name' ? ('cat' as const) : selected?.category
  function preview(node: HTMLImageElement, kind: NenArchiveKind) {
    previews ??= previewQueue()
    return { destroy: previews.enqueue(node, kind) }
  }
  function stopEffects() {
    clearTimeout(techniqueTimeout)
    clearTimeout(cryTimeout)
    clearTimeout(statusTimeout)
    techniqueActive = false
    crying = false
    status = ''
  }
  function notify(message: string) {
    clearTimeout(statusTimeout)
    status = message
    statusTimeout = setTimeout(() => (status = ''), 3300)
  }
  function toggleGrid() {
    expanded = false
    grid = !grid
  }
  function resetSearch() {
    query = ''
    filter = 'all'
  }
  async function choose(entry: NenArchiveEntry) {
    const fromGrid = grid
    selected = entry
    grid = false
    if (!visible.includes(entry)) resetSearch()
    await tick()
    if (fromGrid) scene.focusModel()
    if (fromGrid || width <= 655) stage?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }
  function step(direction: number) {
    if (visible.length) void choose(visible[(index + direction + visible.length) % visible.length])
  }
  function sound(call: boolean) {
    try {
      audioContext ??= new AudioContext()
      if (audioContext.state === 'suspended')
        void audioContext
          .resume()
          .catch(() => notify(fr ? 'Son indisponible.' : 'Audio unavailable.'))
      if (call) playCall(audioContext, selected)
      else playTechnique(audioContext)
    } catch {
      notify(fr ? 'Son indisponible sur cet appareil.' : 'Audio unavailable on this device.')
    }
  }
  function cry() {
    crySignal++
    crying = true
    clearTimeout(cryTimeout)
    cryTimeout = setTimeout(() => (crying = false), 1160)
    notify(fr ? 'Signature sonore · ' + name : 'Sound signature · ' + name)
    sound(true)
  }
  function activate() {
    techniqueSignal++
    techniqueActive = true
    clearTimeout(techniqueTimeout)
    techniqueTimeout = setTimeout(() => (techniqueActive = false), 3600)
    if (width <= 655) stage.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    sound(false)
  }
  async function run(value: string) {
    const action = commandFor(value, entries)
    if (!action) {
      notify(
        fr
          ? 'Commande inconnue. Essayez « Suivant » ou « Fais son cri ».'
          : 'Unknown command. Try “Next” or “Play its cry”.',
      )
      return
    }
    grid = false
    if (empty) resetSearch()
    await tick()
    if (action === 'technique') activate()
    else if (action === 'cry') cry()
    else if (action === 'next') step(1)
    else if (action === 'previous') step(-1)
    else void choose(action)
  }
  onDestroy(() => {
    stopEffects()
    previews?.dispose()
    if (audioContext) void audioContext.close().catch(() => {})
  })
</script>

<Seo
  title={fr ? 'NenDex — Archives vivantes du Nen' : 'NenDex — Living Nen Archive'}
  description={fr
    ? 'Explorez des bêtes, objets et constructions de Nen en 360°, déclenchez leurs techniques et écoutez leurs signatures sonores.'
    : 'Explore Nen beasts, objects and constructs in 360°, trigger their abilities and hear their sound signatures.'}
/>
<svelte:head><meta name="theme-color" content="#04080e" /></svelte:head>

<div
  id="nendex-bw"
  class="archive"
  bind:clientWidth={width}
  class:technique-active={techniqueActive}
  style:color-scheme={lightMenus ? 'light' : 'dark'}
>
  {#if !selected}
    <p class="nd-noresult" role="status">
      {fr ? 'Aucune fiche disponible à ce chapitre.' : 'No entries available at this chapter.'}
    </p>
  {:else}
    <div class="nd-shell" class:expanded class:plain={studio}>
      <Toolbar
        total={entries.length}
        bind:filter
        bind:query
        bind:studio
        bind:lightMenus
        bind:expanded
        {grid}
        {empty}
        selectedId={selected.id}
        {run}
        {notify}
        {toggleGrid}
      />
      <div class="nd-main" hidden={grid || empty}>
        <section
          bind:this={stage}
          class="nd-studio"
          aria-label={fr ? 'Visionneuse 3D' : '3D viewer'}
        >
          <canvas id="nd-air" aria-hidden="true" use:backdrop={{ preset, full: expanded }}></canvas>
          <div class="nd-model">
            <NenArchiveScene
              bind:this={scene}
              kind={selected.kind}
              {studio}
              bind:zoom
              bind:spin
              {techniqueSignal}
              {crySignal}
              label={fr
                ? 'Modèle 3D de ' + name + '. Glissez ou utilisez les flèches pour tourner.'
                : '3D model of ' + name + '. Drag or use the arrow keys to rotate.'}
              loadingLabel={fr ? 'Construction du modèle…' : 'Loading model…'}
            />
            {#if techniqueActive}<span id="nd-fx" role="status">{selected.technique[$locale]}</span
              >{/if}
          </div>
          <div class="nd-adjust">
            <button
              id="nd-spin"
              aria-pressed={spin}
              aria-label={fr ? 'Rotation automatique' : 'Auto-rotate'}
              onclick={() => scene.rotate()}><Icon name={spin ? 'pause' : 'spin'} /></button
            >
            <button
              aria-label={fr ? 'Réinitialiser la vue' : 'Reset view'}
              onclick={() => scene.reset()}><Icon name="reset" /></button
            >
            <div>
              <button
                id="nd-less"
                aria-label={fr ? 'Dézoomer' : 'Zoom out'}
                disabled={zoom <= 0.56}
                onclick={() => scene.magnify(1 / 1.2)}><Icon name="minus" /></button
              >
              <button
                id="nd-more"
                aria-label={fr ? 'Zoomer' : 'Zoom in'}
                disabled={zoom >= 2.4}
                onclick={() => scene.magnify(1.2)}><Icon name="plus" /></button
              >
            </div>
          </div>
          <small id="nd-scale">3D ×{zoom.toFixed(1)}</small>
        </section>
        <section class="nd-details" aria-labelledby="specimen-name">
          <div class="nd-meta">
            <span>{selected.number}</span><span class="nd-rule"></span>
            <span
              >{selected.category === 'beast'
                ? fr
                  ? 'Bête de Nen'
                  : 'Nen beast'
                : names[$locale][selected.category]}</span
            >
          </div>
          <h2
            id="specimen-name"
            class:medium={name.length > 12}
            class:long={name.length > 23}
            aria-live="polite"
          >
            {name}
          </h2>
          <p id="nd-alias">{selected.alias[$locale]}</p>
          <p id="nd-desc">{selected.description[$locale]}</p>
          <div class="nd-cta">
            <div class="technique-card">
              <button
                id="nd-go"
                aria-label={fr ? 'Activer la technique' : 'Activate ability'}
                onclick={activate}
              >
                <Icon name="play" />{techniqueActive
                  ? fr
                    ? 'Rejouer'
                    : 'Replay'
                  : fr
                    ? 'Activer'
                    : 'Activate'}
              </button>
            </div>
            <button
              id="nd-cry"
              aria-label={fr ? 'Écouter la signature sonore' : 'Play sound signature'}
              onclick={cry}
            >
              <span
                class="nd-aura"
                class:humming={crying}
                role="img"
                aria-label={fr ? 'Signature d’aura' : 'Aura signature'}
                style:--wave={selected.color}
              >
                {#each Array(9) as _, i (i)}<b></b>{/each}
              </span>{fr ? 'Écouter' : 'Listen'}
            </button>
          </div>
          <button
            id="nd-info"
            aria-expanded={details}
            aria-controls="nd-extra"
            onclick={() => (details = !details)}
          >
            {details
              ? fr
                ? 'Réduire la fiche'
                : 'Less information'
              : fr
                ? 'Fiche détaillée'
                : 'More information'}<Icon name="down" />
          </button>
          <div class="nd-extra" id="nd-extra" hidden={!details}>
            <div class="nd-label">{fr ? 'Technique observée' : 'Observed ability'}</div>
            <h3>{selected.technique[$locale]}</h3>
            <p>{selected.techniqueDescription[$locale]}</p>
            <p id="nd-place">{selected.environment[$locale]}</p>
            <div id="nd-traits" role="group" aria-label={fr ? 'Propriétés' : 'Traits'}>
              {#each selected.traits[$locale] as trait (trait)}<span>{trait}</span>{/each}
            </div>
          </div>
        </section>
        <div class="nd-bottom">
          <h1 id="nd-brand">
            <button
              aria-label="NenDex"
              title={fr ? 'Voir la collection' : 'View collection'}
              onclick={toggleGrid}><VoyageIcon name="ship" size={37} /><span>NenDex</span></button
            >
          </h1>
          <div class="nd-reel">
            <button
              aria-label={fr ? 'Spécimen précédent' : 'Previous specimen'}
              disabled={visible.length < 2}
              onclick={() => step(-1)}><Icon name="left" /></button
            >
            <div id="nd-strip" class="entry-list">
              {#each strip as entry (entry.kind)}
                <button
                  class="nd-frame"
                  aria-label={entry.name[$locale]}
                  title={entry.name[$locale]}
                  aria-pressed={entry.id === selected.id}
                  onclick={() => choose(entry)}
                >
                  {#if mounted}<img use:preview={entry.kind} alt="" draggable="false" />{/if}
                </button>
              {/each}
            </div>
            <button
              aria-label={fr ? 'Spécimen suivant' : 'Next specimen'}
              disabled={visible.length < 2}
              onclick={() => step(1)}><Icon name="right" /></button
            >
          </div>
          <div class="nd-caption">
            <span id="nd-position">{index + 1} {fr ? 'sur' : 'of'} {visible.length}</span><span
              id="nd-drag">{fr ? 'Glisser pour tourner' : 'Drag to rotate'}</span
            >
          </div>
        </div>
      </div>
      {#if empty}
        <div class="nd-noresult" role="status">
          <Icon name="search" />
          <h2>{fr ? 'Aucune entrée ne correspond.' : 'No matching entries.'}</h2>
          <button onclick={resetSearch}
            >{fr ? 'Voir toute la collection' : 'Show all entries'}</button
          >
        </div>
      {:else if grid}
        <Gallery {visible} {selected} {choose} {preview} bind:sort {size} />
      {/if}
      {#if status}<div class="nd-signal" role="status">{status}</div>{/if}
    </div>
  {/if}
</div>
