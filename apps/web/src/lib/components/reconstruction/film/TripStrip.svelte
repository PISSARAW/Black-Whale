<script lang="ts">
  import { dialogTrigger } from '$lib/components/navigationDialog'
  import type { Player } from '$lib/reconstruction/film/player.svelte'
  import { elapsed, placeName } from '$lib/reconstruction/film/itinerary'
  let { player: p, fr, edit }: { player: Player; fr: boolean; edit: () => void } = $props()
  const trip = $derived(p.trip)
</script>

{#if trip}
  {@const stop = trip.stops[p.leg]}
  <button
    class="event-strip"
    onclick={dialogTrigger(edit)}
    aria-label={fr ? 'Ouvrir l’itinéraire' : 'Open itinerary'}
  >
    {#if stop.future}
      <small
        >+{stop.future.step} · Ch. {stop.future.frame.chapter} · {stop.future.absent.length ||
        stop.future.dependsOn.length
          ? fr
            ? 'Issue incertaine'
            : 'Uncertain outcome'
          : fr
            ? 'Hypothèse'
            : 'Hypothesis'}</small
      >
      <strong>{stop.future.frame.title}</strong>
    {:else}<small>Simulation · {Math.round(trip.metres)} m · +{elapsed(trip.arrival)}</small>
      <strong>{p.branch?.summary}</strong>{/if}
  </button>
  <div class="trip">
    <button onclick={() => p.seek(0)} disabled={p.progress === 0}>{fr ? 'Départ' : 'From'}</button>
    <div class="route">
      {#each trip.stops as step, i (step.start)}
        <button
          class:before={i < p.leg}
          class:here={step === stop}
          aria-current={step === stop ? 'step' : undefined}
          title={placeName(step, fr) + ' · +' + elapsed(step.start)}
          aria-label={(fr ? 'Étape ' : 'Stop ') + (i + 1) + ' · ' + placeName(step, fr)}
          onclick={() => p.seek(step.start)}><i></i></button
        >
      {/each}
    </div>
    <button onclick={() => p.seek(trip!.arrival)} disabled={!stop.future && stop.kind === null}
      >{fr ? 'Arrivée' : 'To'}</button
    >
  </div>
{/if}

<style>
  .trip,
  .route {
    display: flex;
    align-items: center;
    pointer-events: auto;
  }
  .trip {
    gap: 10px;
    align-self: center;
    max-width: 52%;
    white-space: nowrap;
  }
  .trip button {
    background: none;
    border: 0;
    height: 36px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    padding: 0 6px;
  }
  .trip button:hover {
    color: var(--gold);
  }
  .trip button:disabled {
    opacity: 0.55;
  }
  .route {
    min-width: 0;
    flex: 1;
  }
  :global(.reconstruction-workspace) .trip .route button {
    display: grid;
    place-items: center;
    min-width: 0;
    flex: 1 1 32px;
    width: 32px;
    position: relative;
    padding: 0;
  }
  .route button:before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: #54616b;
  }
  .route i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #697783;
    z-index: 1;
  }
  .route button.before:before,
  .route button.before i,
  .route button.here i,
  .route button:hover i {
    background: var(--gold);
  }
  .route button.here i {
    box-shadow:
      0 0 0 3px #0b0f13,
      0 0 0 4px var(--gold);
  }
  @media (max-width: 820px) {
    .route {
      display: none;
    }
    .trip {
      gap: 3px;
    }
    .trip button {
      font-size: 12px;
    }
  }
</style>
