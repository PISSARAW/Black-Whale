<script lang="ts">
  import Navigation from './Navigation.svelte'
  import { setContext } from 'svelte'
  import Evidence from './Evidence.svelte'
  import type { evidence } from './evidence.server'
  import Stories from './history/Stories.svelte'
  import { stories } from './history/stories'
  export let refs: ReturnType<typeof evidence> = {}
  let finder: HTMLInputElement
  import Explorer from './journey/Explorer.svelte'
  let plansOpen = false
  let storyOpen = false
  let panel: HTMLDivElement
  function quick(mode: string) {
    if (measuring) measure()
    searching = false
    query = ''
    viewer?.show()
    storyOpen = mode === 'stories'
    plansOpen = mode === 'plans'
    menu = true
    panel.scrollTop = 0
  }
  import Gallery from './views/Gallery.svelte'
  let showViews = false
  import PlaceCard from './PlaceCard.svelte'
  let room = ''
  export let cap: number | null = null
  $: destination = chosen?.id
  $: if (destination) room = ''
  let arenaView = ''
  $: currentSite = city?.pin.id
  $: if (currentSite) arenaView = ''
  $: selectedRoom = arenaView || (city?.pin.id === destination ? room : '')
  import { prepareSite } from './ground/shared'
  $: if (chosen && typeof window !== 'undefined')
    prepareSite(Number(seedId(chosen.id).slice(3)))?.catch(() => {})
  import { seedId, terrain } from './terrain'
  import { streetName } from './region-labels'
  import type Walker from './ground/Walk.svelte'
  import { located } from './urban/cache'
  import { regionalZoom, smooth, type Approach } from './urban/approach'
  let Walk: typeof Walker | undefined
  let walker: Walker | undefined
  let city: Approach | undefined
  $: local = !!city && city.zoom >= 40 && blend > 0.99
  $: if (!local || searching || menu) showViews = false
  $: blend = city
    ? smooth(21, 32, city.zoom) *
      (1 - smooth(0.06, 0.14, Math.hypot(city.dx, city.dy) / Math.min(width, height)))
    : 0
  function zoomTo(z: number) {
    const level = regionalZoom(city?.pin) && z === 45 ? 56 : z
    viewer?.zoomTo(level)
    canvas.focus()
  }
  function descend() {
    if (!chosen) return
    if (measuring) measure()
    if (Math.hypot(pose.x - chosen.at[0], pose.y - chosen.at[1]) < 1e-7) zoomTo(100)
    else viewer?.choose({ ...chosen, zoom: 100 })
  }
  function visitIsland() {
    const town = entryFor('he-070')
    if (town) enter(town)
  }
  function showPlan() {
    if (city) opened = entryFor(city.pin.id)
  }
  import { coordinates, scaleBar } from './navigation'
  let immersive = true,
    menu = false,
    searching = false,
    measuring = false
  let distance: number | null = null
  let width = 1,
    height = 1
  $: bar = scaleBar(pose, { width, height })
  function measure() {
    measuring = !measuring
    viewer?.measure(measuring)
    searching = menu = false
  }
  function dismiss() {
    if (opened) return
    if (menu || searching) {
      menu = searching = false
      query = ''
      return
    }
    if (local) zoomTo(22)
    else if (measuring) measure()
    else if (chosen || record) {
      viewer?.choose(null)
      record = undefined
      chosen = null
    } else immersive = false
  }
  function enter(e: Entry) {
    const pin = atlas.pins.find((p) => p.id === e.id)
    if (!viewer || failed) {
      opened = e
      return
    }
    if (measuring) measure()
    menu = searching = false
    if (!pin) return
    if (Math.hypot(pose.x - pin.at[0], pose.y - pin.at[1]) < 1e-7) zoomTo(100)
    else viewer.choose({ ...pin, zoom: 100 })
  }
  function leave() {
    opened = undefined
    canvas.focus()
  }

  import { pickPlace } from './bridge/selection'
  import MapOptions from './MapOptions.svelte'
  import type { Bundle } from './journey/bundle.server'
  export let journey: Bundle
  export let edition: number | null = null
  const cityModule = () => import('./urban/City.svelte')
  import type { Entry } from './urban/powers.server'
  import { onMount } from 'svelte'
  import type { Atlas, Pin, Pose } from './types'
  import type { LayerMode } from './nature/client'
  import type { Viewer } from './viewer'
  export let atlas: Atlas
  const fr = atlas.fr
  setContext('earth-evidence', { fr, refs })
  const paths = stories(journey.places, fr)
  const york = atlas.directory?.find(
    (e) => e.id === 'he-047' && atlas.pins.some((p) => p.id === e.id),
  )
  const tr = (en: string, french: string) => (fr ? french : en)
  let canvas: HTMLCanvasElement
  let viewer: Viewer | undefined
  let chosen: Pin | null = null
  let record: Entry | undefined
  let opened: Entry | undefined
  const entries = atlas.directory ?? []
  const extras = entries.filter((e) => !atlas.pins.some((p) => p.id === e.id))
  const entryFor = (id: string) => entries.find((e) => e.id === id)
  function selectRecord(e: Entry) {
    searching = menu = false
    const pin = atlas.pins.find((p) => p.id === e.focus)
    if (pin) choose(pin)
    else {
      viewer?.choose(null)
      chosen = null
      query = ''
    }
    record = e
  }
  import { categoryLabels } from './bridge/categories'
  const categories = categoryLabels(fr)
  let query = ''
  let failed = false
  let unavailable = false
  let layer: LayerMode = 'clouds'
  $: viewer?.layers(layer)
  let pose: Pose = { x: 0.5, y: 0.5, zoom: atlas.home, flat: true }
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  $: needle = fold(query.trim())
  $: results = atlas.pins.filter((p) =>
    fold(
      p.label +
        ' ' +
        (entryFor(p.id)?.name ?? '') +
        (p.id === 'he-047' ? ' Yorknew City York Shin' : ''),
    ).includes(needle),
  )
  $: others = extras.filter((e) => fold(e.name).includes(needle))
  function locate(id: string) {
    const pin = atlas.pins.find((p) => p.id === id)
    if (pin) choose(pin)
  }
  function choose(p: Pin) {
    if (measuring) measure()
    viewer?.show()
    searching = menu = false
    chosen = p
    record = entryFor(p.id)
    viewer?.choose(p)
    query = ''
  }
  onMount(() => {
    const params = new URLSearchParams(location.search)
    menu = ['scene', 'eventId', 'lab'].some((k) => params.has(k))
    immersive = !params.has('lab')
    let active = true
    if (atlas.roam || atlas.pins.length) {
      import('./ground/Walk.svelte')
        .then((m) => {
          if (active) Walk = m.default
        })
        .catch(() => {
          if (active) failed = true
        })
    }
    import('./viewer')
      .then(({ attach }) => {
        if (active)
          viewer = attach(canvas, atlas, {
            distance: (n) => (distance = n),
            proximity: (p) => (city = p),
            turn: (delta) => walker?.turn(delta),
            target: (p, tap) => walker?.targetShip(p, tap),
            unavailable: () => {
              unavailable = true
              layer = 'political'
            },
            pick: (p) => {
              searching = false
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
  function points(ring: Atlas['patches'][number]['ring']) {
    return ring.map(([x, y]) => [x * 1000, y * 600].join(',')).join(' ')
  }
</script>

<svelte:window
  on:keydown={(e) => {
    if (e.key === 'Escape') {
      if (showViews) showViews = false
      else dismiss()
    }
  }}
/>
<section
  class="earth"
  class:local
  class:immersive
  bind:clientWidth={width}
  bind:clientHeight={height}
>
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
      class:measuring
      tabindex={viewer ? 0 : -1}
      aria-label={tr(
        'Globe. Arrow keys to rotate, plus and minus to zoom, Home to reset.',
        'Globe. Flèches pour tourner, plus et moins pour zoomer, Début pour recentrer.',
      )}
    ></canvas>
    {#if city && city.zoom >= 15 && Walk}
      {#key city.pin.id + selectedRoom}
        <div
          class="descent"
          style:opacity={blend}
          style:transform={'translate(' + city.dx + 'px,' + city.dy + 'px)'}
          style:--radius={8 + smooth(20, 44, city.zoom) * 145 + '%'}
        >
          <svelte:component
            this={Walk}
            bind:this={walker}
            freeShip={cap === null}
            room={selectedRoom}
            switchArena={atlas.pins.some((p) => p.id === 'he-045')
              ? (view: string) => {
                  arenaView = view
                  zoomTo(100)
                }
              : undefined}
            city={located(atlas, city.pin)}
            kind={terrain(city.pin.id)}
            canPlan={entryFor(city.pin.id)?.kind === 'city' || city.pin.id === 'he-063'}
            historicSites={journey.places.some((r) => r.nodes.some((n) => n.id === 'he-061'))}
            target={60}
            {fr}
            {zoomTo}
            name={streetName(city, fr)}
            zoom={city.zoom}
            paused={!!opened || menu || searching || showViews}
            onViews={city.pin.id.startsWith('free-') ? undefined : () => (showViews = true)}
            back={showPlan}
          />
        </div>
      {/key}
    {/if}
    {#if viewer}
      <span class="meter"
        >{local ? '3D' : pose.flat ? tr('Map', 'Carte') : tr('Globe', 'Globe')} ×{pose.zoom.toFixed(
          1,
        )}</span
      >
      <div
        class="readout"
        class:muted={local}
        title={tr(
          'Simulated latitude, longitude and angular scale',
          'Latitude, longitude et échelle angulaire simulées',
        )}
      >
        <span style:width={bar.width + 'px'}>{bar.value}°</span> ≈ {coordinates(pose)}
      </div>
      {#if measuring}<div class="notice" role="status">
          {distance == null
            ? tr('Select two points · angular distance', 'Choisis deux points · distance angulaire')
            : '≈ ' + distance.toFixed(3) + '°'}
        </div>{/if}
    {:else if failed}<span class="meter">{tr('Static map', 'Carte statique')}</span>{/if}
  </div>

  {#if edition}
    <a class="edition-reset" href={(fr ? '/fr' : '') + '/earth'}
      >Ch. {edition} · {tr('Restore atlas', 'Restaurer l’atlas')} ×</a
    >
  {/if}
  <div class="finder">
    <button
      aria-label={tr('Atlas menu', 'Menu de l’atlas')}
      aria-expanded={menu}
      on:click={() => {
        menu = !menu
        storyOpen = plansOpen = false
        searching = false
      }}
      title={tr('Atlas menu', 'Menu de l’atlas')}><span class="atlas-menu"></span></button
    >
    <input
      bind:this={finder}
      type="search"
      bind:value={query}
      on:focus={() => {
        searching = true
        menu = false
      }}
      on:input={() => (searching = true)}
      on:keydown={(e) => {
        if (e.key === 'Enter') {
          if (results[0]) choose(results[0])
          else if (others[0]) selectRecord(others[0])
        }
      }}
      placeholder={width < 380
        ? tr('Search', 'Chercher')
        : tr('Search Hunter Earth', 'Rechercher un lieu')}
      aria-label={tr('Find a place', 'Rechercher un lieu')}
    />
    {#if searching || record || chosen}<button aria-label={tr('Close', 'Fermer')} on:click={dismiss}
        >×</button
      >{/if}
  </div>
  <Navigation
    {viewer}
    {fr}
    {local}
    {measuring}
    {measure}
    flat={pose.flat}
    bind:immersive
    layers={!!atlas.patches.length && !unavailable}
    bind:layer
  />
  {#if !local && !menu && !searching && !opened && !measuring && !chosen && !record}
    <nav class="launch" aria-label={tr('Quick access', 'Accès rapides')}>
      {#if york}<button class="york" on:click={() => york && enter(york)}
          >{tr('Explore Yorknew', 'Explorer York Shin')} ↗</button
        >{/if}
      {#if paths.length}<button on:click={() => quick('stories')}
          >{tr('Follow a character', 'Suivre un personnage')}</button
        >{/if}
    </nav>
  {/if}
  {#if !local && !opened && !measuring}
    <nav class="mobile-nav" aria-label={tr('Explore', 'Explorer')}>
      <button
        on:click={() => {
          menu = false
          searching = true
          finder.focus()
        }}>{tr('Search', 'Recherche')}</button
      >
      {#if journey.places.length}<button on:click={() => quick('plans')}
          >{tr('Maps', 'Plans')}</button
        >{/if}
      {#if paths.length}<button on:click={() => quick('stories')}>{tr('Stories', 'Récits')}</button
        >{/if}
    </nav>
  {/if}
  <div class="panel" bind:this={panel} hidden={!menu}>
    <div class="bar">
      <h1>
        {storyOpen
          ? tr('Follow a character', 'Suivre un personnage')
          : plansOpen
            ? tr('Local maps', 'Plans locaux')
            : 'Hunter Earth'}
      </h1>
      <button aria-label={tr('Close panel', 'Fermer le panneau')} on:click={() => (menu = false)}
        >×</button
      >
      <a href={(fr ? '/fr' : '') + '/earth/guide'}>{tr('Atlas guide', 'Guide de l’atlas')} ↗</a>
    </div>
    {#if storyOpen}
      <Stories {paths} {viewer} {atlas} />
    {:else if plansOpen}
      <Explorer plansOnly {atlas} data={journey} {viewer} {locate} openCity={enter} />
    {:else}
      <MapOptions {atlas} {journey} {viewer} {unavailable} {locate} {enter} bind:layer />
    {/if}
  </div>
  {#if showViews && local && city}
    <div class="panel">
      <div class="bar">
        <h2>{city.pin.label}</h2>
        <button on:click={() => (showViews = false)}>{tr('Close', 'Fermer')}</button>
      </div>
      <Evidence
        id={city.pin.id}
        label={city.pin.label}
        chapter={atlas.pins.find((p) => p.id === city?.pin.id)?.chapter}
      />
      {#key city.pin.id}<Gallery id={city.pin.id} label={city.pin.label} {fr} {cap} />{/key}
      {#if cap !== null}<p>
          {tr(
            'Only dated manga images within your reading limit are eligible.',
            'Seules les images du manga datées dans ta limite de lecture sont retenues.',
          )}
        </p>{/if}
    </div>
  {/if}
  <PlaceCard
    {atlas}
    {record}
    {chosen}
    {cap}
    {enter}
    {selectRecord}
    {descend}
    {visitIsland}
    bind:room
    hidden={local || menu || searching}
  />
  <div class="list" hidden={!searching}>
    <small>{tr('Place index', 'Index des lieux')} · {results.length + others.length}</small>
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

  {#if opened}{#await cityModule()}<p role="status">
        {tr('Loading city…', 'Chargement du plan…')}
      </p>{:then mod}<svelte:component
        this={mod.default}
        entry={opened}
        {fr}
        close={leave}
      />{:catch}<button on:click={() => (opened = undefined)}
        >{tr('Plan unavailable · Close', 'Plan indisponible · Fermer')}</button
      >{/await}{/if}
</section>
