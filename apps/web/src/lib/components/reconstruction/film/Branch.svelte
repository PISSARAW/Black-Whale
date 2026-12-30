<script lang="ts">
  import Consequences from './Consequences.svelte'
  import { link } from '$lib/i18n'
  import { theShip } from '$lib/tour/blueprint'
  import { mainSceneSpace } from '$lib/reconstruction/sceneEntry'
  import { movePreview, scenarioLink } from '$lib/reconstruction/film/branch'
  import {
    simulate,
    elapsed,
    placeName,
    speeds,
    type Pace,
  } from '$lib/reconstruction/film/itinerary'
  import type { Player } from '$lib/reconstruction/film/player.svelte'
  import type { Frame, Venue } from '$lib/reconstruction/film/model'
  import { untrack } from 'svelte'
  let {
    player: p,
    frame,
    venues,
    fr,
    fallback,
  }: { player: Player; frame: Frame; venues: Venue[]; fr: boolean; fallback: boolean } = $props()
  const saved = untrack(() => (p.branch?.event === frame.id ? p.branch : undefined))
  let subject = $state(saved?.actor ?? ''),
    destination = $state(saved?.location.id ?? '')
  let companion = $state(saved?.trip.policy.companion ?? '')
  let blocked = $state(saved?.trip.policy.blocked ?? '')
  let pace = $state<Pace>(saved?.trip.policy.pace ?? 'normal')
  const actors = $derived(frame.actors.filter((a) => a.shown))
  const actor = $derived(actors.find((a) => a.entityId === (subject || p.picks[0])) ?? actors[0])
  const companions = $derived(
    actors.filter((a) => a !== actor && a.locationId === actor?.locationId),
  )
  const rooms = $derived(
    venues.filter((v) => v.type === 'ROOM' && mainSceneSpace(theShip(), v.slug)),
  )
  const available = $derived(rooms.filter((v) => v.id !== actor?.locationId))
  const room = $derived(available.find((v) => v.id === destination) ?? available[0])
  const preview = $derived(actor && room ? movePreview(frame, actor, { ...room, companion }) : null)
  const direct = $derived(
    preview ? simulate(frame, { actor, room }, { pace, blocked: '', companion }) : null,
  )
  const alternatives = $derived(direct?.stops.slice(1, -1) ?? [])
  const trip = $derived(
    blocked ? simulate(frame, { actor, room }, { pace, blocked, companion }) : direct,
  )
  const names = $derived(new Map(actors.map((a) => [a.entityId, a.name])))
  function compare(at = 0, route = trip) {
    if (!preview || !route) return
    p.stopEdit()
    p.camera = 'director'
    p.direction = 1
    p.branch = {
      event: frame.id,
      actor: actor.entityId,
      location: room,
      trip: route,
      source: actor.locationLabel ?? '',
      summary: actor.name + ' → ' + room.name,
    }
    p.show('compare')
    p.seek(at)
  }
</script>

{#if frame.subjective}
  <p>
    {fr
      ? 'Revenez au point de vue canonique pour comparer deux scénarios.'
      : 'Switch back to the canonical perspective to compare scenarios.'}
  </p>
{:else if !preview}
  <p>
    {fr
      ? 'Aucun déplacement ne peut être simulé avec les positions connues à cet instant.'
      : 'There are no known positions to simulate at this point.'}
  </p>
{:else}
  <small class="meta"
    >{fr ? 'Déplacement hypothétique' : 'Hypothetical move'} · {frame.chapter}</small
  >
  <h3>{frame.title}</h3>
  <label
    >{fr ? 'Qui change de pièce ?' : 'Who moves?'}<select
      value={actor.entityId}
      onchange={(e) => {
        subject = e.currentTarget.value
        companion = ''
        blocked = ''
      }}
    >
      {#each actors as person (person.entityId)}<option value={person.entityId}
          >{person.name}</option
        >{/each}
    </select></label
  >
  <p>{fr ? 'Départ' : 'From'} · {actor.locationLabel}</p>
  <label
    >{fr ? 'Destination' : 'To'}<select
      value={room.id}
      onchange={(e) => {
        destination = e.currentTarget.value
        blocked = ''
      }}
    >
      {#each available as place (place.id)}<option value={place.id}>{place.name}</option>{/each}
    </select></label
  >
  {#if companions.length}
    <label
      >{fr ? 'Accompagnement' : 'Companion'}<select bind:value={companion}>
        <option value="">{fr ? 'En solo' : 'Alone'}</option>
        {#each companions as person (person.entityId)}<option value={person.entityId}
            >{person.name}</option
          >{/each}
      </select></label
    >
  {/if}
  <label
    >{fr ? 'Allure' : 'Pace'}<select bind:value={pace}>
      <option value="careful">{fr ? 'Prudente' : 'Careful'} · {speeds.careful} m/s</option>
      <option value="normal">{fr ? 'Marche' : 'Walking'} · {speeds.normal} m/s</option>
      <option value="brisk">{fr ? 'Rapide' : 'Brisk'} · {speeds.brisk} m/s</option>
    </select></label
  >
  {#if alternatives.length}
    <label
      >{fr ? 'Passage fermé' : 'Blocked passage'}<select bind:value={blocked}>
        <option value="">{fr ? 'Aucun' : 'None'}</option>
        {#each alternatives as stop (stop.space)}<option value={stop.space}
            >{placeName(stop, fr)}</option
          >{/each}
      </select></label
    >
  {/if}
  {#if trip}
    <div class="summary">
      <strong>{fr ? 'Arrivée estimée' : 'Estimated arrival'} · +{elapsed(trip.arrival)}</strong>
      <span>≈ {Math.round(trip.metres)} m</span>
    </div>
    {#if blocked && direct}<small
        >{fr ? 'Détour' : 'Detour'} · +{elapsed(trip.arrival - direct.arrival)}</small
      >{/if}
    <button
      class="primary"
      disabled={fallback || !preview.changes.length}
      onclick={() => compare()}
    >
      {fr ? 'Comparer les deux scènes' : 'Compare scenes'}
    </button>
    {#if !fallback}<Consequences {p} actor={actor.entityId} {room} {trip} {fr} {compare} />{/if}
    <details>
      <summary
        >{fr ? 'Itinéraire' : 'Route'} · {trip.stops.length} {fr ? 'étapes' : 'stops'}</summary
      >
      {#each trip.stops as stop (stop.start)}
        <button class="stop" disabled={fallback} onclick={() => compare(stop.start)}>
          <time>+{elapsed(stop.start)}</time>
          <span
            >{placeName(stop, fr)}
            {#if stop.contacts.length}<small
                >{stop.contacts.map((id) => names.get(id)).join(' · ')}</small
              >{/if}
          </span>
        </button>
      {/each}
    </details>
    <div class="stack">
      <strong>{fr ? 'Personnes quittées' : 'Left behind'} · {preview.left.length}</strong>
      <p>{preview.left.join(', ') || '—'}</p>
    </div>
    <div class="stack">
      <strong
        >{fr ? 'Rencontres possibles à l’arrivée' : 'Possible encounters on arrival'} · {preview
          .joined.length}</strong
      >
      <p>{preview.joined.join(', ') || '—'}</p>
    </div>
    <small
      >{fr
        ? 'Trajet estimé d’après les ouvertures du plan. Les autres personnes gardent leur position à cet instant du récit.'
        : 'Travel estimated from the deck plan. Everyone else stays at their location at this point in the story.'}</small
    >
    <a href={$link(scenarioLink(frame.id, actor, { ...room, companion }))}
      >{fr ? 'Simuler l’arrivée avec le Nen' : 'Simulate arrival with Nen'} →</a
    >
  {:else}
    <p role="status">
      {fr
        ? 'Aucun trajet continu sur le plan avec ces contraintes. Modifiez le passage fermé ou la destination.'
        : 'No connected route on the plan with these constraints. Change the closure or destination.'}
    </p>
  {/if}
{/if}

<style>
  .summary {
    display: flex;
    justify-content: space-between;
    font-variant-numeric: tabular-nums;
  }
  summary {
    cursor: pointer;
    padding: 9px 0;
  }
  :global(.film-panel) button.stop {
    display: flex;
    gap: 12px;
    width: 100%;
    text-align: left;
    background: none;
    border: 0;
    border-bottom: 1px solid #ffffff1a;
    border-radius: 0;
    padding: 10px 0;
  }
  time {
    color: var(--gold);
    font-variant-numeric: tabular-nums;
  }
  small {
    display: block;
  }
</style>
