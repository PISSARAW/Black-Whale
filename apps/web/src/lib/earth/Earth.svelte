<script lang="ts">
  import './cockpit.css'
  import Gallery from './views/Gallery.svelte'
  let showViews = false
  import ShipHint from './ground/ShipHint.svelte'
  import ArrivalChoice from './ground/ArrivalChoice.svelte'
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
  import { streetName, locationNote } from './region-labels'
  import type Walker from './ground/Walk.svelte'
  import { plan } from './urban/cache'
  import { smooth, type Approach } from './urban/approach'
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
    const level = (city?.pin.island || city?.pin.id.startsWith('free-')) && z === 45 ? 56 : z
    viewer?.zoom(level / pose.zoom)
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
  import Bookmark from './bridge/Bookmark.svelte'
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

<svelte:window
  on:keydown={(e) => {
    if (e.key === 'Escape') {
      if (showViews) showViews = false
      else dismiss()
    }
  }}
/>
<section class="earth" class:immersive bind:clientWidth={width} bind:clientHeight={height}>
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
          style:--radius={Math.round(10 + smooth(20, 54, city.zoom) * 360) + '%'}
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
            city={plan(seedId(city.pin.id))}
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
      <div class="tools">
        <button
          title={tr('North up · Recenter', 'Nord en haut · Recentrer')}
          aria-label={tr('Recenter', 'Recentrer')}
          on:click={() => viewer?.home()}>↑</button
        >
        <button
          disabled={local}
          title={tr('Measure', 'Mesurer')}
          aria-label={tr('Measure', 'Mesurer')}
          aria-pressed={measuring}
          on:click={measure}>⟷</button
        >
        <button aria-label={tr('Zoom in', 'Agrandir')} on:click={() => viewer?.zoom(1.6)}>+</button>
        <button aria-label={tr('Zoom out', 'Réduire')} on:click={() => viewer?.zoom(1 / 1.6)}
          >−</button
        >
      </div>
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
        searching = false
      }}>☰</button
    >
    <input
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
      placeholder={tr('Search Hunter Earth', 'Rechercher un lieu')}
      aria-label={tr('Find a place', 'Rechercher un lieu')}
    />
    {#if searching || record || chosen}<button aria-label={tr('Close', 'Fermer')} on:click={dismiss}
        >×</button
      >{/if}
  </div>
  <div class="dock">
    <button
      disabled={!viewer}
      title={tr('Projection', 'Projection')}
      aria-label={pose.flat ? 'Globe' : tr('Flat map', 'Carte plane')}
      on:click={() => viewer?.toggle()}>{pose.flat ? '3D' : '2D'}</button
    >
    <button
      aria-label={immersive
        ? tr('Exit full screen', 'Quitter le plein écran')
        : tr('Full screen', 'Plein écran')}
      title={tr('Full screen', 'Plein écran')}
      on:click={() => (immersive = !immersive)}>{immersive ? '↙' : '⛶'}</button
    >
  </div>
  <div class="panel" hidden={!menu}>
    <div class="bar">
      <h1>Hunter Earth</h1>
      <a href={(fr ? '/fr' : '') + '/earth/guide'}>{tr('Atlas guide', 'Guide de l’atlas')} ↗</a>
    </div>
    <MapOptions {atlas} {journey} {viewer} {unavailable} {locate} {enter} bind:layer />
  </div>
  {#if showViews && local && city}
    <div class="panel">
      <div class="bar">
        <h2>{city.pin.label}</h2>
        <button on:click={() => (showViews = false)}>{tr('Close', 'Fermer')}</button>
      </div>
      {#key city.pin.id}<Gallery id={city.pin.id} label={city.pin.label} {fr} {cap} />{/key}
      {#if cap !== null}<p>
          {tr(
            'Only dated manga images within your reading limit are eligible.',
            'Seules les images du manga datées dans ta limite de lecture sont retenues.',
          )}
        </p>{/if}
    </div>
  {/if}
  <aside class="card" hidden={local || menu || searching || !(record || chosen)}>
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
              {chosen ? locationNote(chosen, fr) : ''}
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
          {#if record.id === 'he-060' && (cap === null || cap >= 397)}<ArrivalChoice
              {fr}
              bind:room
            />{/if}
          {#if record.kind === 'city' || record.id === 'he-063'}<button
              on:click={() => record && enter(record)}
              >{record.id === 'he-063'
                ? tr('Enter Kurta village', 'Entrer au village des Kurta')
                : tr('Explore simulated city', 'Explorer la ville simulée')} ↗</button
            >{:else}<button on:click={descend}
              >{tr('Descend to ground', 'Descendre au sol')} ↗</button
            >{/if}
        </article>
      {:else if chosen}
        <article>
          <small>{groups[chosen.group]}</small>
          <h2>{chosen.label}</h2>
          <p>
            {locationNote(chosen, fr)}
          </p>
          {#if chosen.id === 'he-066'}<button on:click={visitIsland}
              >{tr('Descend to Masadora', 'Descendre à Masadora')} ↗</button
            >{:else}<button on:click={descend}
              >{tr('Descend to ground', 'Descendre au sol')} ↗</button
            >{/if}
        </article>
      {/if}
      {#if chosen?.id === 'he-115' && cap === null}<ShipHint {fr} />{/if}
      {#if !local && !menu && !searching && (record || chosen) && !(record?.id ?? chosen?.id)?.startsWith('free-')}
        {#key record?.id ?? chosen?.id}
          <Gallery id={record?.id ?? chosen!.id} label={record?.name ?? chosen!.label} {fr} {cap} />
        {/key}
      {/if}
    </div>
  </aside>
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
