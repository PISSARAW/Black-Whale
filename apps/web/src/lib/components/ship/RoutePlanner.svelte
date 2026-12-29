<script lang="ts">
  import { untrack } from 'svelte'
  import { shipSession, type Journey } from './shipSession.svelte'
  import { extent, mapJourney, otherRoute, routeOnDeck } from '../map/journey'
  import { onDestroy } from 'svelte'
  import RouteEndpoint from './RouteEndpoint.svelte'
  import RouteShare from './RouteShare.svelte'
  import { sharedEndpoints, sharedStep } from './routeLink'
  import { missingPassage, duration, isIsolation, describe, type Note } from './routeStatus'
  import RouteGuidance from './RouteGuidance.svelte'
  import ShipIcon from './ShipIcon.svelte'
  import { locale } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import { displayName, eventTitle } from '$lib/utils/displayNames'
  import { connectedPlaces, isolateRoom, planTrip, type RouteAtlas } from '$lib/shipRoutes'
  import type { TravelWindow } from '@black-whale/world-model'

  interface Moment {
    sourceId?: string
    title: string
    chapter: { number: number }
  }
  let {
    atlas: original,
    events,
    windows,
    notes,
    destination,
    shared,
  }: {
    atlas: RouteAtlas
    events: Moment[]
    windows: Record<string, TravelWindow>
    notes: Note[]
    shared: URLSearchParams | null
    destination: string
  } = $props()
  let atlas = $derived(
    notes.some(isIsolation)
      ? isolateRoom(original, 'tier-1-royal-residential-sector-room-1013')
      : original,
  )
  let origins = $derived(events.filter((e) => e.sourceId && windows[e.sourceId]).reverse())
  const initial = untrack(() =>
    sharedEndpoints(shared, atlas, new Set(origins.map((e) => e.sourceId!))),
  )
  let from = $state(initial?.from ?? '')
  let to = $state(initial?.to ?? untrack(() => destination))
  let start = $state(initial?.start ?? '')
  let fr = $derived($locale === 'fr')
  let connected = $derived(connectedPlaces(atlas, from))
  let span = $derived(windows[start])
  let trip = $derived(planTrip(atlas, { from, to }, span))
  const session = shipSession()
  let alternate = $derived(otherRoute(atlas, trip?.path ?? []))
  let useAlt = $state(!!initial?.alternate && untrack(() => alternate.length > 0))
  let path = $derived(useAlt ? alternate : (trip?.path ?? []))
  let step = $state(untrack(() => sharedStep(atlas, path, initial?.step)))
  let editing = $state(false)
  let picking = $state<'from' | 'to' | null>(null)
  let journey = $derived(mapJourney(atlas, path, step))
  let secondary = $derived(
    alternate.length ? mapJourney(atlas, useAlt ? trip!.path : alternate, 0) : null,
  )
  let reconstructed = $derived(journey.reconstructed?.some(Boolean))
  function switchRoute() {
    useAlt = !useAlt
    step = 0
  }
  function change(which: 'from' | 'to', index: string) {
    if (which === 'from') from = index
    else to = index
    if (from === to) {
      if (which === 'from') to = ''
      else from = ''
    }
    reset()
  }
  function reset() {
    editing = false
    useAlt = false
    step = 0
    picking = null
    session.pick = null
  }
  function draw(journey: Journey) {
    const deck = journey.path[journey.step]?.deck
    if (!deck) return
    const { frame } = routeOnDeck(journey, deck)
    const other = secondary ? routeOnDeck(secondary, deck).frame : []
    const visible = [...frame, ...other]
    session.alternative = secondary
    session.switchRoute = secondary ? switchRoute : null
    if (mapState.selectedTier !== deck || mapState.selectedLocationId) mapState.selectTier(deck)
    session.route = journey
    if (visible.length) session.focus = { deck, box: extent(visible) }
  }
  $effect(() => {
    const active = journey
    void secondary
    if (!path.length || picking) {
      session.route = null
      session.alternative = null
      session.switchRoute = null
      session.focus = null
      return
    }
    untrack(() => draw(active))
  })
  onDestroy(() => session.clearRoute())
  function choose(which: 'from' | 'to') {
    picking = picking === which ? null : which
    if (!picking) {
      session.pick = null
      return
    }
    mapState.selectTier(mapState.selectedTier ?? 'tier-1')
    session.pick = (index) => change(which, index)
  }
  function reverse() {
    ;[from, to] = [to, from]
    reset()
  }
  function focus(index: number) {
    if (index === step) draw(journey)
    else step = index
  }
</script>

<div class="directions">
  {#if atlas.edges.length}
    {#if journey.path[step] && !picking}
      <RouteGuidance {journey} go={focus} />
      <div class="route-tools">
        <button aria-expanded={editing} onclick={() => (editing = !editing)}
          >{fr ? 'Modifier' : 'Edit'}</button
        >
        <button aria-label={fr ? 'Inverser le trajet' : 'Reverse route'} onclick={reverse}>
          <ShipIcon name="swap" />{fr ? 'Inverser' : 'Reverse'}
        </button>
        {#if alternate.length}
          <button class="alternate" aria-pressed={useAlt} onclick={switchRoute}>
            {useAlt
              ? fr
                ? 'Trajet principal'
                : 'Main route'
              : fr
                ? 'Autre trajet'
                : 'Other route'}
          </button>
        {/if}
        <RouteShare {journey} alternate={useAlt} {start} />
      </div>
    {/if}
    <div class="route-editor" hidden={!!journey.path[step] && !picking && !editing}>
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
      {#if shared && !initial && !from && !to}
        <p role="status">
          {fr
            ? 'Ce trajet partagé est indisponible sur votre plan.'
            : 'This shared route is unavailable on your plan.'}
        </p>
      {/if}
      <RouteEndpoint
        title={fr ? 'Départ' : 'From'}
        places={atlas.places}
        value={from}
        choose={(key) => change('from', key)}
      />
      {#if !journey.path[step] || picking}<button
          class="swap"
          aria-label={fr ? 'Inverser le trajet' : 'Reverse route'}
          disabled={!from && !to}
          onclick={reverse}
        >
          <ShipIcon name="swap" />
        </button>{/if}
      <RouteEndpoint
        title={fr ? 'Arrivée' : 'To'}
        places={atlas.places}
        value={to}
        exclude={from}
        connected={from ? connected : undefined}
        choose={(key) => change('to', key)}
      />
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
    </div>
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
        <p class="route-key">
          <span class:inferred={reconstructed}
            >{reconstructed
              ? fr
                ? 'Tirets · passages reconstitués'
                : 'Dashes · reconstructed passages'
              : fr
                ? 'Passages documentés'
                : 'Documented passages'}</span
          >
          {#if secondary}<span class="secondary">{fr ? 'Autre tracé' : 'Other path'}</span>{/if}
        </p>
        <div class="endpoints">
          <strong>{fr ? journey.path[0].nameFr : journey.path[0].name}</strong>
          <strong>{fr ? journey.path.at(-1)!.nameFr : journey.path.at(-1)!.name}</strong>
        </div>
        <details>
          <summary>{fr ? 'Tous les passages' : 'All passages'} ({path.length})</summary>
          <ol>
            {#each path as id, i (id)}
              {@const place = atlas.places[Number(id)]}
              <li>
                <button
                  type="button"
                  aria-current={i === step ? 'step' : undefined}
                  onclick={() => focus(i)}>{fr ? place.nameFr : place.name}</button
                >
                {#if i}
                  <small
                    >{journey.reconstructed?.[i - 1]
                      ? fr
                        ? 'Passage reconstitué'
                        : 'Reconstructed passage'
                      : fr
                        ? 'Passage documenté'
                        : 'Documented passage'}</small
                  >
                {/if}
                {#if trip.required.includes(id)}<small
                    >{fr ? 'Commun à tous les chemins du plan' : 'On all mapped paths'}</small
                  >{/if}
              </li>
            {/each}
          </ol>
        </details>
        {#if span && trip.status === 'UNKNOWN'}
          <p>
            {fr
              ? 'Durée de passage non établie. Impossible de confirmer l’arrivée à temps.'
              : 'Travel time is undocumented. Arrival in time cannot be confirmed.'}
          </p>
        {/if}
      {:else if trip}
        <p role="status">{missingPassage(atlas, { from, to }, fr)}</p>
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
      <strong>{displayName(note.name, $locale)} · Ch. {note.chapter}</strong><br />{describe(
        note,
        fr,
      )}
    </p>
  {/each}
</div>

<style>
  .picker {
    display: flex;
    gap: 0.3rem;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.6rem;
  }
  .directions .picker button {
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
  .route-tools,
  .route-tools button,
  .endpoints strong {
    display: flex;
    align-items: center;
  }
  .route-tools {
    justify-content: space-between;
    gap: 0.1rem;
    flex-wrap: wrap;
    margin: 0.25rem 0;
  }
  .route-tools button {
    border: none;
    background: none;
    gap: 0.32rem;
    padding: 0 0.2rem;
    text-decoration: none;
  }
  .route-tools button:hover,
  summary:hover {
    text-decoration: underline;
  }
  .endpoints {
    border-block: 1px solid var(--line);
    padding: 0.7rem 0;
    display: grid;
    gap: 0.55rem;
  }
  .endpoints strong {
    gap: 0.6rem;
    font-weight: 550;
  }
  .endpoints strong::before {
    content: 'A';
    color: #082925;
    background: #71edce;
    flex: none;
    display: grid;
    place-items: center;
    width: 1.3rem;
    height: 1.3rem;
    border-radius: 50%;
    font-size: 0.72rem;
  }
  .endpoints strong + strong::before {
    content: 'B';
    background: #ffcd70;
  }
  summary {
    cursor: pointer;
    padding: 0.85rem 0;
    color: var(--accent-gold-bright);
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
    margin: -0.4rem 0 -1.4rem auto;
    position: relative;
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
  .route-key {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.8rem;
    font-size: 0.74rem;
    margin: 0.2rem 0 0.6rem;
  }
  .route-key span::before {
    content: '';
    display: inline-block;
    width: 1.6rem;
    border-top: 3px solid #69f1cf;
    margin-right: 0.4rem;
    vertical-align: middle;
  }
  .route-key .inferred::before {
    border-top-style: dashed;
  }
  .route-key .secondary::before {
    border-color: #adbed4;
  }
  .note {
    border-left: 2px solid var(--accent-gold);
    padding-left: 0.6rem;
  }
</style>
