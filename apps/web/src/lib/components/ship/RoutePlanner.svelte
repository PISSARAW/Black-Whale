<script lang="ts">
  import { untrack } from 'svelte'
  import { shipSession, type Journey } from './shipSession.svelte'
  import { extent, mapJourney, otherRoute, routeOnDeck } from '../map/journey'
  import { onDestroy } from 'svelte'
  import ShipIcon from './ShipIcon.svelte'
  import { locale } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import { displayName, eventTitle } from '$lib/utils/displayNames'
  import { connectedPlaces, isolateRoom, planTrip, type RouteAtlas } from '$lib/shipRoutes'
  import type { NenTransit, TravelWindow } from '@black-whale/world-model'

  interface Moment {
    sourceId?: string
    title: string
    chapter: { number: number }
  }
  type Note = Pick<NenTransit, 'abilityId' | 'chapter' | 'status' | 'kind'> & { name: string }
  let {
    atlas: original,
    events,
    windows,
    notes,
    destination,
  }: {
    atlas: RouteAtlas
    events: Moment[]
    windows: Record<string, TravelWindow>
    notes: Note[]
    destination: string
  } = $props()
  let atlas = $derived(
    notes.some(isIsolation)
      ? isolateRoom(original, 'tier-1-royal-residential-sector-room-1013')
      : original,
  )
  let from = $state('')
  let to = $state(untrack(() => destination))
  let start = $state('')
  let fr = $derived($locale === 'fr')
  let places = $derived(
    atlas.places
      .map((p, i) => ({
        key: String(i),
        label: fr ? p.nameFr : p.name,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, $locale, { numeric: true })),
  )
  let connected = $derived(connectedPlaces(atlas, from))
  let origins = $derived(events.filter((e) => e.sourceId && windows[e.sourceId]).reverse())
  let span = $derived(windows[start])
  let trip = $derived(planTrip(atlas, { from, to }, span))
  const session = shipSession()
  let alternate = $derived(otherRoute(atlas, trip?.path ?? []))
  let useAlt = $state(false)
  let step = $state(0)
  let picking = $state<'from' | 'to' | null>(null)
  $effect(() => {
    void trip
    useAlt = false
    step = 0
    picking = null
    session.pick = null
  })
  let path = $derived(useAlt && alternate.length ? alternate : (trip?.path ?? []))
  let current = $derived(atlas.places[Number(path[step])])
  function draw(journey: Journey) {
    const deck = journey.path[journey.step]?.deck
    if (!deck) return
    const { points } = routeOnDeck(journey, deck)
    const visible = points.filter((p) => p !== null)
    if (mapState.selectedTier !== deck || mapState.selectedLocationId) mapState.selectTier(deck)
    session.route = journey
    if (visible.length) session.focus = { deck, box: extent(visible) }
  }
  $effect(() => {
    const journey = mapJourney(atlas, path, step)
    if (!path.length || picking) {
      session.route = null
      session.focus = null
      return
    }
    untrack(() => draw(journey))
  })
  onDestroy(() => session.clearRoute())
  function choose(which: 'from' | 'to') {
    picking = picking === which ? null : which
    if (!picking) {
      session.pick = null
      return
    }
    mapState.selectTier(mapState.selectedTier ?? 'tier-1')
    session.pick = (index) => {
      if (which === 'from') from = index
      else to = index
      if (from === to) {
        if (which === 'from') to = ''
        else from = ''
      }
      picking = null
      session.pick = null
    }
  }
  function focus(index: number) {
    step = index
    if (path.length) draw(mapJourney(atlas, path, index))
  }
  function duration(seconds: number) {
    if (seconds === 0) return '0 s'
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return [h && h + ' h', m && m + ' min', s && s + ' s'].filter(Boolean).join(' ')
  }
  function isIsolation(note: Note) {
    return note.abilityId === 'marayam-guardian-isolation' && note.status === 'ACTIVATED'
  }
  function describe(note: Note) {
    if (note.status === 'AVAILABLE')
      return fr ? 'Capacité connue, utilisation non établie.' : 'Known ability, use unconfirmed.'
    if (isIsolation(note))
      return fr
        ? 'Chambre 1013 isolée. On peut en sortir, mais l’entrée mène à une copie vide.'
        : 'Room 1013 is isolated. Occupants can leave, but entry leads to an empty copy.'
    if (note.status === 'ACTIVATED')
      return fr
        ? 'Espace de Nen actif. Aucun trajet individuel déduit.'
        : 'Nen space active. No individual journey inferred.'
    if (note.kind === 'TELEPORTATION')
      return fr
        ? 'Téléportation attestée. Destination indéterminée.'
        : 'Teleportation attested. Destination unknown.'
    return fr
      ? 'Passage par un espace de Nen attesté pour cette scène.'
      : 'Travel through a Nen space is documented for this scene.'
  }
</script>

<div class="directions">
  {#if atlas.edges.length}
    <div class="picker">
      <button aria-pressed={picking === 'from'} onclick={() => choose('from')}
        >{fr ? 'Départ sur la carte' : 'Pick start'}</button
      >
      <button aria-pressed={picking === 'to'} onclick={() => choose('to')}
        >{fr ? 'Arrivée sur la carte' : 'Pick end'}</button
      >
    </div>
    {#if picking}<p role="status">
        {fr ? 'Choisissez un espace sur le pont.' : 'Select a space on the deck.'}
      </p>{/if}
    {#if path.length && current && !picking}
      <div class="guidance">
        <button
          disabled={!step}
          aria-label={fr ? 'Étape précédente' : 'Previous step'}
          onclick={() => focus(step - 1)}>←</button
        >
        <div aria-live="polite">
          <small
            >{step + 1} / {path.length} · {current.deck
              .replace('tier-', fr ? 'Pont ' : 'Deck ')
              .toUpperCase()}</small
          >
          <strong>{fr ? current.nameFr : current.name}</strong>
        </div>
        <button
          disabled={step === path.length - 1}
          aria-label={fr ? 'Étape suivante' : 'Next step'}
          onclick={() => focus(step + 1)}>→</button
        >
      </div>
      {#if alternate.length}
        <button
          class="alternate"
          aria-pressed={useAlt}
          onclick={() => {
            useAlt = !useAlt
            step = 0
          }}
        >
          {useAlt ? (fr ? 'Trajet principal' : 'Main route') : fr ? 'Autre trajet' : 'Other route'} ·
          {useAlt ? trip?.path.length : alternate.length}
          {fr ? 'étapes' : 'steps'}
        </button>
      {/if}
    {/if}
    <label
      >{fr ? 'Départ' : 'From'}
      <select
        bind:value={from}
        onchange={(event) => {
          if (to === event.currentTarget.value) to = ''
        }}
      >
        <option value="">{fr ? 'Choisir un espace' : 'Choose a space'}</option>
        {#each places as p (p.key)}<option value={p.key}>{p.label}</option>{/each}
      </select>
    </label>
    <button
      class="swap"
      aria-label={fr ? 'Inverser le trajet' : 'Reverse route'}
      onclick={() => {
        ;[from, to] = [to, from]
      }}
    >
      <ShipIcon name="swap" />
    </button>
    <label
      >{fr ? 'Arrivée' : 'To'}
      <select bind:value={to}>
        <option value="">{fr ? 'Choisir un espace' : 'Choose a space'}</option>
        {#if !from}
          {#each places as p (p.key)}<option value={p.key}>{p.label}</option>{/each}
        {:else}
          <optgroup label={fr ? 'Reliés sur ce plan' : 'Connected on this plan'}>
            {#each places.filter((p) => p.key !== from && connected.has(p.key)) as p (p.key)}<option
                value={p.key}>{p.label}</option
              >{/each}
          </optgroup>
          <optgroup label={fr ? 'Connexion inconnue' : 'Unknown connection'}>
            {#each places.filter((p) => p.key !== from && !connected.has(p.key)) as p (p.key)}<option
                value={p.key}>{p.label}</option
              >{/each}
          </optgroup>
        {/if}
      </select>
    </label>
    {#if origins.length}
      <label
        >{fr
          ? 'Temps disponible jusqu’à la scène sélectionnée'
          : 'Time available until the selected scene'}
        <select bind:value={start}>
          <option value="">{fr ? 'Sans contrainte de temps' : 'No time constraint'}</option>
          {#each origins as event (event.sourceId)}
            <option value={event.sourceId}
              >Ch. {event.chapter.number} · {eventTitle(event.title, $locale)}</option
            >
          {/each}
        </select>
      </label>
    {/if}
    <div aria-live="polite">
      {#if span}
        <p>
          {fr ? 'Intervalle du récit' : 'Story interval'} · {duration(
            span.leastSeconds,
          )}{#if span.mostSeconds === null}
            {fr ? 'ou plus' : 'or more'}{:else if span.mostSeconds !== span.leastSeconds}
            – {duration(span.mostSeconds)}{/if}
        </p>
      {/if}
      {#if trip?.path.length}
        <strong>{fr ? 'Un trajet sur le plan' : 'One route on the plan'}</strong>
        <ol>
          {#each path as id, i (id)}
            {@const place = atlas.places[Number(id)]}
            <li>
              <button
                type="button"
                aria-current={i === step ? 'step' : undefined}
                onclick={() => focus(i)}>{fr ? place.nameFr : place.name}</button
              >
              {#if trip.required.includes(id)}<small
                  >{fr ? 'Commun à tous les chemins du plan' : 'On all mapped paths'}</small
                >{/if}
            </li>
          {/each}
        </ol>
        {#if span && trip.status === 'UNKNOWN'}
          <p>
            {fr
              ? 'Durée de passage non établie. Impossible de confirmer l’arrivée à temps.'
              : 'Travel time is undocumented. Arrival in time cannot be confirmed.'}
          </p>
        {/if}
      {:else if trip}
        <p>
          {fr
            ? 'Aucun trajet établi avec ces données. Un autre passage reste possible.'
            : 'No route established from these records. Other passages may exist.'}
        </p>
      {/if}
    </div>
  {:else}
    <p>
      {fr
        ? 'Aucun passage documenté à cette limite de lecture.'
        : 'No documented passage at this reading limit.'}
    </p>
  {/if}
  <p>
    {fr
      ? 'Le plan montre les passages connus. Les droits d’accès et les effets du Nen peuvent modifier le trajet.'
      : 'The plan shows known connections. Access restrictions and Nen may change the route.'}
  </p>
  {#each notes as note (note.abilityId)}
    <p class="note">
      <strong>{displayName(note.name, $locale)} · Ch. {note.chapter}</strong><br />{describe(note)}
    </p>
  {/each}
</div>

<style>
  .picker,
  .guidance {
    display: flex;
    gap: 0.3rem;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.6rem;
  }
  .directions .picker button,
  .directions .guidance button {
    flex: 1;
    text-align: center;
    text-decoration: none;
    border: 0;
    border-radius: 0.4rem;
    background: var(--surface-raised);
  }
  .directions .picker button[aria-pressed='true'],
  .directions [aria-current='step'] {
    color: var(--text-primary);
    background: #28747352;
  }
  .guidance {
    background: #143533;
    border-radius: 0.45rem;
    padding: 0.4rem;
    color: #dbfff3;
  }
  .guidance div {
    flex: 5;
    text-align: center;
  }
  .guidance small {
    margin-bottom: 0.2rem;
    color: #9be2d7;
  }
  .directions button:disabled {
    opacity: 0.4;
  }
  .alternate {
    margin-bottom: 0.4rem;
  }

  .directions {
    margin-bottom: 1.15rem;

    font-size: 0.8rem;
    color: var(--text-primary);
  }
  button,
  select {
    cursor: pointer;
    min-height: 44px;
  }
  .swap {
    display: grid;
    place-items: center;
    width: 44px;
    background: var(--surface-raised);
    border-radius: 50%;
    margin: -0.5rem 0 -1.5rem auto;
    border: 1px solid var(--line);
    color: var(--accent-gold-bright);
  }
  p,
  small {
    color: var(--text-secondary);
    line-height: 1.5;
  }
  label,
  small {
    display: block;
    margin-bottom: 0.75rem;
  }
  select {
    display: block;
    width: 100%;
    margin-top: 0.35rem;
    background: var(--surface-panel);
    border: 1px solid var(--line-strong);
    color: inherit;
    border-radius: 0.35rem;
    padding: 0.45rem;
  }
  ol {
    padding-left: 1.25rem;
  }
  button {
    color: var(--accent-gold-bright);
    text-align: left;
    text-decoration: underline;
    text-underline-offset: 0.2rem;
  }
  .note {
    border-left: 2px solid var(--accent-gold);
    padding-left: 0.6rem;
  }
</style>
