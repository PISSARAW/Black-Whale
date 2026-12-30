<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { chapter } from '$lib/alerts/client'
  import { visits, markers } from './locations'
  import { deckName, filterStops, type Atlas, type Stop } from '$lib/war/movements/model'
  import Face from '$lib/war/movements/Face.svelte'
  import Icon from '../../community/Icon.svelte'
  import Signal from '../Signal.svelte'
  import World from './World.svelte'
  import Follow from './Follow.svelte'
  import Log from './Log.svelte'
  import type { Deck, Stats } from '../watch'
  import type { Frame } from './scene'
  import './lookout.css'
  let {
    decks,
    stats,
    paused,
    pick,
    watch,
    fail,
    ready,
    query,
  }: {
    decks: Deck[]
    stats: Stats
    paused: boolean
    pick: (n: number) => void
    watch: (name: string) => void
    fail: () => void
    ready: () => void
    query: string
  } = $props()
  const fr = $derived(stats.fr)
  let layer = $state(-1),
    inside = $state(false),
    day = $state(false),
    error = $state(false)
  let picture = $state.raw<Frame>(),
    world = $state<World>()
  let atlas = $state.raw<Atlas>(),
    chosen = $state.raw<Stop>()
  const located = $derived(atlas?.hits.filter((s) => s.pin) ?? [])
  const matching = $derived(
    query ? filterStops(located, { ids: [], room: '', query, deck: '' }) : located,
  )
  let selectedPlan = $state('')
  const primary = $derived('tier-' + layer)
  const sections = $derived(
    Object.keys(atlas?.plans ?? {})
      .filter((key) => key.startsWith(primary))
      .sort(),
  )
  const sub = $derived(sections.includes(selectedPlan) ? selectedPlan : primary)
  const visible = $derived(
    inside && chosen
      ? located.filter((s) => s.id === chosen?.id)
      : layer > 0
        ? matching.filter((s) => s.pin?.deck === sub)
        : matching,
  )
  const current = $derived(chosen && visible.includes(chosen) ? chosen : visible.at(-1))
  const onSite = $derived(inside && !!current && !!atlas)
  const levels = $derived(
    decks.map((d) => {
      const visits = matching.filter((s) => s.pin?.deck.startsWith('tier-' + d.number))
      return { ...d, last: visits.at(-1), people: new Set(visits.map((s) => s.id)).size }
    }),
  )
  const floor = $derived(fr ? 'Pont ' : 'Deck ')
  const overview = $derived(fr ? 'Vue en mer' : 'At sea')
  const cut = $derived(fr ? 'Coupe du navire' : 'Ship section')
  const sun = $derived(day ? (fr ? 'Crépuscule' : 'Dusk') : fr ? 'Plein jour' : 'Daylight')
  const count = $derived(stats.unread)
  const spot = $derived(picture?.points[0])
  const locations = $derived(layer > 0 ? visits(visible, current) : [])
  const dots = $derived(markers(locations, picture))
  const shot = $derived({
    deck: layer,
    day,
    paused,
    pin: current?.pin,
    plans: atlas?.plans,
    sub,
    pins: locations.map((s) => s.pin!),
  })
  let retry = $state(0)
  $effect(() => {
    const cap = $chapter,
      url = $link('/alerts/atlas'),
      language = $locale
    void retry
    atlas = undefined
    chosen = undefined
    inside = false
    error = false
    if (cap === null) return
    const request = new AbortController()
    void fetch(url, { signal: request.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw Error('Atlas')
        const data = await response.json()
        if (request.signal.aborted || $locale !== language) return
        if (data.chapter === cap) atlas = data.atlas
        else error = true
      })
      .catch(() => {
        if (!request.signal.aborted) error = true
      })
    return () => request.abort()
  })
  const stopsById = $derived(new Map(located.map((s) => [s.id + '.' + s.order, s])))
  export function locate(passenger: { id: string; order: number }) {
    const stop = stopsById.get(passenger.id + '.' + passenger.order)
    if (!stop) return
    return () => {
      navigate(stop)
      inside = true
    }
  }
  export function reset() {
    inside = false
    layer = -1
    world?.reset()
  }
  export function back() {
    if (inside) inside = false
    else if (layer >= 0) layer = layer === 0 ? -1 : 0
    else return false
    return true
  }
  function choose(n: number) {
    if (n === layer && n > 0) {
      pick(n)
      return
    }
    inside = false
    if (layer === n) {
      world?.reset()
      return
    }
    selectedPlan = ''
    layer = n
    picture = undefined
  }
  let tracking = $state<Follow>()
  function navigate(s: Stop) {
    if (tracking) tracking.jump(s)
    else seek(s)
  }
  function seek(s: Stop) {
    chosen = s
    if (layer > 0 && s.pin?.deck !== sub) layer = -1
  }
  function inspect() {
    chosen = current
    inside = true
  }
  function watchCurrent() {
    if (!current) return
    chosen = current
    watch(current.name)
  }
</script>

<div class="lookout" class:empty={!current} inert={paused}>
  <div class="sea-area" class:chart={layer >= 0}>
    {#if onSite && current && atlas}
      <Follow
        bind:this={tracking}
        {atlas}
        {current}
        {fr}
        {paused}
        {seek}
        exit={() => (inside = false)}
      />
    {:else}
      <World bind:this={world} bind:picture {fr} {shot} {decks} {choose} {ready} {fail} />
      <nav class="floors" aria-label={cut}>
        <button
          aria-pressed={layer === -1}
          aria-label={overview}
          title={overview}
          onclick={() => choose(-1)}><Icon name="compass" /></button
        >
        <button aria-pressed={layer === 0} aria-label={cut} title={cut} onclick={() => choose(0)}
          ><Signal name="decks" size={18} /></button
        >
        {#each levels as d (d.number)}
          <button
            aria-pressed={layer === d.number}
            aria-label={floor + d.number}
            title={floor + d.number}
            onclick={() => choose(d.number)}
            >{d.number}{#if stats.decks[d.number - 1]}<i></i>{/if}</button
          >
        {/each}
      </nav>
      {#if layer === 0}
        {#each levels as d, i (d.number)}
          {@const p = picture?.points[i]}
          {#if p?.visible}<button
              class="buoy"
              style:left={p.x + 'px'}
              style:top={p.y + 'px'}
              onclick={() => choose(d.number)}
            >
              {#if d.last}<Face person={d.last} size={26} />{/if}
              {floor + d.number}{#if d.people}<b>{d.people}</b>{/if}
            </button>{/if}
        {/each}
      {:else if layer > 0}
        {#if sections.length > 1}
          <div class="sub-levels">
            {#each sections as id (id)}
              <button
                aria-pressed={id === sub}
                onclick={() => {
                  selectedPlan = id
                  world?.reset()
                }}>{deckName(id, fr)}</button
              >
            {/each}
          </div>
        {/if}
        {#each dots as m (m.stop.id + '.' + m.stop.order)}
          <button
            class="buoy point"
            class:secondary={!m.selected}
            title={m.stop.name + ' · ' + m.stop.title + ' · Ch. ' + Math.floor(m.stop.chapter)}
            aria-label={m.stop.name + ' · ' + m.stop.title + ' · Ch. ' + Math.floor(m.stop.chapter)}
            style:left={m.x + 'px'}
            style:top={m.y + 'px'}
            onclick={() => (m.selected ? inspect() : seek(m.stop))}
          >
            <Face person={m.stop} size={m.selected ? 28 : 25} />{#if m.selected}<span
                >{m.stop.name}</span
              >{/if}
          </button>
        {/each}
        <button class="deck-action" onclick={() => pick(layer)}
          ><Signal name="bell" size={16} />{stats.decks[layer - 1]
            ? fr
              ? 'Non lus'
              : 'Unread'
            : fr
              ? 'Surveiller'
              : 'Watch'} · {floor + layer}</button
        >
      {:else if spot?.visible}
        <button
          class="locator"
          aria-label={cut}
          style:left={spot.x + 'px'}
          style:top={spot.y + 'px'}
          onclick={() => choose(0)}
        >
          <span
            >Black Whale <b>01</b>{#if count}<strong>{count}</strong>{/if}</span
          >
        </button>
      {/if}
      <div class="lens">
        {#if layer < 0}<button aria-label={sun} title={sun} onclick={() => (day = !day)}
            >{#if day}☾{:else}☀{/if}</button
          >{/if}
        <button title={fr ? 'Zoom arrière' : 'Zoom out'} onclick={() => world?.zoom(1.25)}
          ><Icon name="minus" /></button
        >
        <button
          aria-label={fr ? 'Réinitialiser la caméra' : 'Reset camera'}
          onclick={() => world?.reset()}>{picture?.zoom ?? 100}%</button
        >
        <button title={fr ? 'Zoom avant' : 'Zoom in'} onclick={() => world?.zoom(0.8)}
          ><Icon name="plus" /></button
        >
      </div>
      {#if layer >= 0}<a
          class="ship-link"
          href={$link('/ship') + (layer ? '?tier=tier-' + layer : '')}>Ship ↗</a
        >{/if}
    {/if}
  </div>
  {#if current}
    <Log
      {fr}
      stops={visible}
      {current}
      seek={navigate}
      {inspect}
      watch={watchCurrent}
      inside={onSite}
      {reset}
    />
  {:else if error}
    <button class="retry" onclick={() => retry++}
      >{fr ? 'Recharger les déplacements' : 'Reload movements'}</button
    >
  {:else if atlas}
    <p class="retry">
      {fr
        ? 'Aucun déplacement localisé dans cette sélection.'
        : 'No mapped movement in this selection.'}
    </p>
  {/if}
</div>
