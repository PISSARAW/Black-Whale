<script lang="ts">
  import { untrack, type Snippet } from 'svelte'
  import { page } from '$app/state'
  import { replaceState } from '$app/navigation'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import Toolbar from './Toolbar.svelte'
  import Visits from './Visits.svelte'
  import Reading from './Reading.svelte'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { roomPhoto } from '$lib/photos'
  import {
    colors,
    countLabel,
    deckName,
    filterStops,
    initialIds,
    latestAt,
    passengers,
    places,
    roomImage,
    status,
    type Atlas,
    type Stop,
  } from './model'
  import Face from './Face.svelte'
  import ControlIcon from './ControlIcon.svelte'
  import { playClock, walkBetween } from './travel'
  import Deck from './Deck.svelte'
  import Playback from './Playback.svelte'
  import './movements.css'
  import './register.css'

  let {
    atlas,
    range,
    fr,
    children,
  }: {
    atlas: Atlas
    range: { max: number; since: number; chapter: number; query: string }
    fr: boolean
    children: Snippet
  } = $props()
  const params = untrack(() => page.url.searchParams)
  let people = $derived(passengers(atlas.hits))
  let query = $state(untrack(() => range.query))
  let room = $state(untrack(() => atlas.room))
  let deck = $state(
    untrack(() => Object.keys(atlas.plans).find((d) => d === params.get('deck')) ?? ''),
  )
  let ids = $state(
    untrack(() => initialIds(people, params.get('follow'), !!(query || room || deck))),
  )
  let tab = $state<'stops' | 'places'>(params.get('list') === 'places' ? 'places' : 'stops')
  let selected = $state(params.get('stop') ?? '')
  let list: HTMLDivElement
  let playing = $state(false)
  let progress = $state(0)
  let loading = $state(false)
  const screen = new Fullscreen()
  $effect(() => screen.watch())
  let folded = $state(false)
  let expanded = $state(false)
  let speed = $state(1)
  let width = $state(1200)
  let mobile = $derived(width <= 760)
  let info = $state(false)
  let visits = $state<Visits>()
  function visit(stop: Stop, follow: string[]) {
    choose(follow)
    seek(stop)
  }
  function inspect() {
    playing = false
    info = false
    visits?.open()
  }
  function showPanel() {
    folded = false
    expanded = true
  }
  function togglePanel() {
    if (mobile) expanded = !expanded
    else folded = !folded
  }
  function escape() {
    if (info) info = false
    else if (expanded && mobile) expanded = false
    else if (screen.immersive) void screen.toggle()
  }
  function ignoreShortcut(e: KeyboardEvent) {
    return e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')
  }
  function shortcuts(e: KeyboardEvent) {
    if (ignoreShortcut(e)) return
    if (e.key === 'Escape') return escape()
    if ((e.target as HTMLElement)?.closest('button, a, input, select, summary, textarea')) return
    const next = index + (e.key === 'ArrowRight' ? 1 : -1)
    if (['ArrowLeft', 'ArrowRight'].includes(e.key) && stops[next]) seek(stops[next])
    if (e.code === 'Space' && stops.length > 1) {
      e.preventDefault()
      play()
    }
  }
  const key = (s: Stop) => s.id + '.' + s.order
  const color = (id: string) => colors[Math.max(0, ids.indexOf(id))]
  let tracked = $derived(ids.flatMap((id) => people.filter((p) => p.id === id)))
  let filtered = $derived(filterStops(atlas.hits, { ids, query, room: '', deck }))
  let stops = $derived(
    room ? filterStops(filtered, { ids: [], query: '', room, deck: '' }) : filtered,
  )
  let rooms = $derived(places(filtered))
  let current = $derived(stops.find((s) => key(s) === selected) ?? stops.at(-1))
  let index = $derived(current ? stops.indexOf(current) : -1)
  let leg = $derived(walkBetween(current, stops[index + 1]))
  let latest = $derived(latestAt(stops.slice(0, index + 1), current?.chapter ?? 0, ids))
  let decks = $derived(Object.keys(atlas.plans).sort())
  let single = $derived(ids.length === 1)
  function updateUrl() {
    const url = new URL(page.url)
    const fields = {
      follow: ids.join(',') || 'all',
      q: query,
      room,
      deck,
      stop: selected,
      list: tab === 'places' ? tab : '',
    }
    for (const [k, v] of Object.entries(fields)) {
      if (v) url.searchParams.set(k, v)
      else url.searchParams.delete(k)
    }
    replaceState(url, page.state)
  }
  function change() {
    selected = ''
    progress = 0
    playing = false
    updateUrl()
  }
  function choose(next: string[]) {
    if (!next.length || next.length > 1) showPanel()
    ids = next
    room = query = deck = ''
    tab = 'stops'
    change()
  }
  function search(text: string) {
    showPanel()
    query = text
    ids = []
    room = ''
    change()
  }
  function showRoom(label: string) {
    room = label
    tab = 'stops'
    change()
  }
  function switchTab(next: typeof tab) {
    playing = false
    tab = next
    updateUrl()
  }
  function seek(stop: Stop, play = false) {
    expanded = false
    progress = 0
    selected = key(stop)
    playing = play
    tab = 'stops'
    updateUrl()
  }
  function scrub(value: number) {
    const from = Math.floor(value)
    const walk = walkBetween(stops[from], stops[from + 1])
    const fraction = value - from
    if (!walk.length || fraction < 0.025 || fraction > 0.975) return seek(stops[Math.round(value)])
    if (from !== index) seek(stops[from])
    playing = false
    progress = fraction
  }
  function play() {
    expanded = false
    if (playing) playing = false
    else if (index === stops.length - 1) seek(stops[0], true)
    else playing = true
  }
  $effect(() => {
    if (!playing || loading) return
    const next = leg.next
    if (!next) {
      playing = false
      return
    }
    const timing = { duration: leg.duration, speed, progress: untrack(() => progress) }
    return playClock(timing, (value) => {
      if (value >= 1) seek(next, true)
      else progress = value
    })
  })
  $effect(() => {
    void current
    void width
    void expanded
    void folded
    if (tab !== 'stops') {
      list.scrollTop = 0
      return
    }
    const active = list.querySelector<HTMLElement>('[aria-current=step]')
    if (!active) return
    if (
      active.offsetTop < list.scrollTop ||
      active.offsetTop + active.offsetHeight > list.scrollTop + list.clientHeight
    ) {
      list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight) / 2
    }
  })
</script>

<svelte:window onkeydown={shortcuts} />
<div
  class="movements"
  class:folded
  class:expanded
  class:immersive={screen.immersive}
  bind:clientWidth={width}
  data-hatsu-pass
>
  <Toolbar
    {fr}
    {range}
    {query}
    {room}
    {deck}
    {ids}
    {tab}
    {search}
    {choose}
    {people}
    {screen}
    {children}
    pause={() => (playing = false)}
  />
  <section class="mv-map" aria-label={fr ? 'Carte et lecture' : 'Map and playback'}>
    {#if current}
      <Deck
        {stops}
        {ids}
        {current}
        {color}
        {fr}
        {leg}
        {progress}
        {playing}
        bind:loading
        plans={atlas.plans}
        pick={seek}
        {inspect}
        explanation={() => (info = !info)}
      />
      <Visits bind:this={visits} {fr} {current} {ids} hits={atlas.hits} {visit} />
    {:else}
      <div class="mv-empty mv-blank">
        <ShipIcon name="route" />
        {#if atlas.hits.length}
          {fr
            ? 'Essayez un autre nom, un lieu ou un pont.'
            : 'Try a different name, place or deck.'}
        {:else}
          {fr
            ? 'Aucun déplacement documenté dans ces chapitres.'
            : 'No recorded movements in these chapters.'}
        {/if}
      </div>
    {/if}
    <section class="mv-drawer" aria-label={fr ? 'Historique' : 'History'}>
      <button
        class="mv-fold"
        aria-expanded={mobile ? expanded : !folded}
        onclick={togglePanel}
        aria-label={fr ? 'Afficher ou masquer les étapes' : 'Toggle stops'}
      >
        <ControlIcon name={mobile ? 'down' : folded ? 'more' : 'back'} />
        <span>{fr ? 'Étapes' : 'Stops'} · {stops.length}</span>
      </button>
      {#if current}<Reading {fr} {current} {single} {choose} {color} />{/if}
      <div class="mv-register">
        {#if ids.length > 1}
          <section class="mv-compare">
            <h2>
              {fr ? 'Dernières positions' : 'Latest positions'}
              {#if current}· Ch. {current.chapter}{/if}
            </h2>
            <div>
              {#each tracked as p, i (p.id)}
                {@const last = latest.get(p.id)}
                <button
                  style:--ink-color={colors[i]}
                  disabled={!last}
                  onclick={() => last && seek(last)}
                >
                  <Face person={p} size={34} />
                  <span
                    ><b>{p.name}</b>
                    {#if last}{last.title} · Ch. {last.chapter} {status(last, fr)}
                    {:else}{fr ? 'Aucune étape à cette date' : 'No stop by this point'}{/if}
                  </span>
                </button>
              {/each}
            </div>
          </section>
        {/if}
        <div class="mv-tabs">
          <button aria-pressed={tab === 'stops'} onclick={() => switchTab('stops')}
            ><ShipIcon name="route" />{fr ? 'Étapes' : 'Stops'} <span>{stops.length}</span></button
          >
          <button aria-pressed={tab === 'places'} onclick={() => switchTab('places')}
            ><ShipIcon name="place" />{fr ? 'Lieux' : 'Places'} <span>{rooms.length}</span></button
          >
        </div>
        <div class="mv-refine">
          <select
            aria-label={fr ? 'Filtrer par pont' : 'Filter by deck'}
            value={deck}
            onchange={(e) => {
              deck = e.currentTarget.value
              room = ''
              change()
            }}
          >
            <option value="">{fr ? 'Tous les ponts' : 'All decks'}</option>
            {#each decks as d (d)}<option value={d}>{deckName(d, fr)}</option>{/each}
          </select>
          {#if room && tab === 'stops'}
            <button onclick={() => showRoom('')}>{room}<ShipIcon name="close" /></button>
          {:else}
            <button class="all-link" onclick={() => choose([])}
              >{fr ? 'Tout voir' : 'Show all'}</button
            >
          {/if}
        </div>
        <div class="mv-rows" bind:this={list}>
          {#if tab === 'stops'}
            {#each stops as stop, i (key(stop))}
              <button
                class="stop"
                class:last={i === stops.length - 1}
                style:--ink-color={color(stop.id)}
                aria-current={current === stop ? 'step' : undefined}
                onclick={() => seek(stop)}
              >
                <span class="dot">{i + 1}</span>
                <span class="entry">
                  <small
                    >Ch. {stop.chapter}{stop.pin ? ' · ' + deckName(stop.pin.deck, fr) : ''}</small
                  >
                  <strong>{stop.title}</strong>
                  {#if !single}<span>{stop.name}</span>{/if}
                  {#if status(stop, fr)}<em>{status(stop, fr)}</em>{/if}
                </span>
                <ControlIcon name="more" />
              </button>
            {/each}
          {:else}
            {#each rooms as group (group[0].title)}
              {@const first = group[0]}
              {@const src = roomPhoto(roomImage(first.space)) ?? roomPhoto(first.space)}
              <button class="place-entry" onclick={() => showRoom(first.title)}>
                {#if src}<img {src} alt="" loading="lazy" />{:else}<span class="fallback"
                    ><ShipIcon name="place" /></span
                  >{/if}
                <span class="entry">
                  <strong>{first.title}</strong>
                  <span
                    >{countLabel(group.length, fr, 'stop')} · {countLabel(
                      passengers(group).length,
                      fr,
                      'person',
                    )}</span
                  >
                  <small
                    >Ch. {first.chapter}{group.at(-1)!.chapter !== first.chapter
                      ? ' – ' + group.at(-1)!.chapter
                      : ''}</small
                  >
                </span>
                <ControlIcon name="more" />
              </button>
            {/each}
          {/if}
          {#if !(tab === 'places' ? rooms.length : stops.length)}
            <div class="mv-empty">
              {fr ? 'Aucune étape pour cette sélection.' : 'No stops match this selection.'}
              {#if atlas.hits.length}<button onclick={() => choose([])}
                  >{fr ? 'Effacer les filtres' : 'Clear filters'}</button
                >{/if}
            </div>
          {/if}
        </div>
      </div>
    </section>
    {#if info}
      <div class="mv-info">
        <button onclick={() => (info = false)} aria-label={fr ? 'Fermer' : 'Close'}
          ><ShipIcon name="close" /></button
        >
        <strong>{fr ? 'Lire le trajet' : 'Reading the route'}</strong>
        <p>
          {fr
            ? 'Lancez la lecture pour suivre le personnage. Faites glisser la scène pour tourner la caméra, pincez ou utilisez la molette pour zoomer. La barre de lecture permet de rejoindre un point du trajet.'
            : 'Press play to follow the passenger. Drag to orbit, pinch or scroll to zoom. Drag the playback bar to jump to a point along the route.'}
        </p>
        <p>
          {fr
            ? 'Les repères indiquent les lieux où le personnage a été signalé. Les lignes montrent un chemin possible par les portes et les couloirs du plan de Ship.'
            : 'Pins mark reported locations. Lines show a possible path through doors and corridors on the Ship map.'}
        </p>
        <p>
          {fr
            ? 'Un changement de pont ou un passage inconnu interrompt le tracé. Deux visites au même endroit ne prouvent pas une rencontre.'
            : 'A deck change or an unknown passage breaks the line. Visits to the same place do not establish a meeting.'}
        </p>
      </div>
    {/if}
  </section>
  {#if current}<Playback
      {scrub}
      {progress}
      {current}
      {fr}
      {index}
      {stops}
      {playing}
      {play}
      {seek}
      bind:speed
    />{/if}
</div>
