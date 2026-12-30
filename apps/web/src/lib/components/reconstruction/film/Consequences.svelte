<script lang="ts">
  import { reader } from '$lib/reconstruction/film/reader'
  import type { Player } from '$lib/reconstruction/film/player.svelte'
  import type { Journey } from '$lib/reconstruction/film/itinerary'
  import { simulateLater, extendTrip } from '$lib/reconstruction/film/cascade'
  import type { Venue } from '$lib/reconstruction/film/model'
  let {
    p,
    actor,
    room,
    trip,
    fr,
    compare,
  }: {
    p: Player
    actor: string
    room: Venue
    trip: Journey
    fr: boolean
    compare: (at: number, route: Journey) => void
  } = $props()
  const source = reader()
  let count = $state(8),
    stay = $state(8),
    expanded = $state(false)
  const remaining = $derived(p.entries.length - p.index - 1)
  const lengths = $derived([...new Set([3, 8, 16].map((n) => Math.min(n, remaining)))])
  const length = $derived(Math.min(count, remaining))
  const steps = $derived(
    expanded
      ? simulateLater(
          { events: p.entries, start: p.index, count: length, fr },
          {
            ids: [actor, trip.policy.companion].filter(Boolean),
            room,
            stay: Math.min(stay, length),
          },
          source,
        )
      : [],
  )
  function play(i: number) {
    const route = extendTrip(trip, steps)
    compare(route.stops[trip.stops.length + i].start, route)
  }
</script>

{#if remaining > 0}
  <details bind:open={expanded}>
    <summary>{fr ? 'Simuler la suite' : 'Simulate subsequent events'}</summary>
    {#if expanded}
      <div class="stack">
        <label
          >{fr ? 'Événements suivants' : 'Next events'}<select
            value={length}
            onchange={(e) => (count = Number(e.currentTarget.value))}
          >
            {#each lengths as n (n)}<option value={n}>{n}</option>{/each}
          </select></label
        >
        <label
          >{fr ? 'Rester sur place pendant' : 'Stay for'} · {Math.min(length, stay)}
          {fr ? 'événements' : 'events'}
          <input
            type="range"
            min="1"
            max={length}
            value={Math.min(length, stay)}
            oninput={(e) => (stay = Number(e.currentTarget.value))}
          />
        </label>
        <small
          >{fr
            ? 'Après ce délai, les voyageurs reprennent leur position d’origine dans le récit. Seuls les liens de causalité documentés propagent une incertitude.'
            : 'After this interval the travellers resume their canonical positions. Only documented causes propagate uncertainty.'}</small
        >
        <button class="primary" onclick={() => play(0)}
          >{fr ? 'Comparer la suite' : 'Compare outcomes'}</button
        >
        {#each steps as step, i (step.frame.id)}
          <button class="effect" onclick={() => play(i)}>
            <small>+{step.step} · Ch. {step.frame.chapter}</small>{step.frame.title}
            {#if step.absent.length}<strong
                >{fr ? 'Participation compromise' : 'Participation at risk'} · {step.absent.join(
                  ', ',
                )}</strong
              >{/if}
            {#each step.dependsOn as reason (reason)}<strong
                >{fr ? 'Conséquence incertaine' : 'Uncertain consequence'}</strong
              ><small>{reason}</small>{/each}
            {#if step.missed.length}<small>− {step.missed.join(', ')}</small>{/if}
            {#if step.gained.length}<small>+ {step.gained.join(', ')}</small>{/if}
            {#if !step.missed.length && !step.gained.length && !step.absent.length && !step.dependsOn.length}
              <small>{fr ? 'Aucun effet établi' : 'No established effect'}</small>
            {/if}
          </button>
        {/each}
        <small
          >{fr
            ? '− Présences qui ne seraient plus partagées. + Rencontres possibles. Chaque événement est présenté pendant quatre secondes.'
            : '− Lost co-presences. + Possible encounters. Each event is shown for four seconds.'}</small
        >
      </div>
    {/if}
  </details>
{/if}

<style>
  summary {
    cursor: pointer;
    padding: 9px 0;
  }
  .effect {
    display: grid;
    gap: 4px;
  }
  input {
    accent-color: var(--gold);
  }
</style>
