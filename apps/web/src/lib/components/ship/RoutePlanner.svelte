<script lang="ts">
  import { untrack } from 'svelte'
  import { regionForLocation } from '$lib/map/mapAssetRegistry'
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
    onfocusplace,
  }: {
    atlas: RouteAtlas
    events: Moment[]
    windows: Record<string, TravelWindow>
    notes: Note[]
    destination: string
    onfocusplace: () => void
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
  function focus(index: string) {
    const place = atlas.places[Number(index)]
    if (!place?.deck) return
    mapState.selectTier(place.deck)
    mapState.selectLocation(regionForLocation(place.location))
    onfocusplace()
    mapState.closeExplainPanel()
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
          {#each trip.path as id (id)}
            {@const place = atlas.places[Number(id)]}
            <li>
              <button type="button" onclick={() => focus(id)}
                >{fr ? place.nameFr : place.name}</button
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
