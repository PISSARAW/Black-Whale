<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import { link, locale } from '$lib/i18n'
  import { readingSearch } from './readingPosition'
  import { mapPath } from './sceneIndex'
  import type { Scene } from './navigation'

  let {
    event,
    following,
    follow,
  }: { event: Scene['event']; following: string; follow: (id: string) => void } = $props()
  let fr = $derived($locale === 'fr')
  let companions = $derived(
    event.art?.participants.filter((person) => person.id !== following) ?? [],
  )
</script>

<div class="journey-note">
  {#if event.place}
    <a data-hatsu-pass href={$link(mapPath(event, readingSearch()))}>
      <ShipIcon name="place" />{event.place.name} ↗
    </a>
  {:else if event.stops?.length}
    {#each event.stops as stop (stop)}
      {#if stop.place}
        <a data-hatsu-pass href={$link(mapPath({ ...event, place: stop.place }, readingSearch()))}>
          <ShipIcon name="place" />{stop.place.name} ↗
        </a>
      {/if}
    {/each}
  {:else}
    <span>{fr ? 'Lieu non précisé' : 'Location unknown'}</span>
  {/if}
  {#if companions.length}
    <div class="companions">
      <span>{fr ? 'Avec' : 'With'}</span>
      {#each companions as person (person.id)}
        {@const portrait = event.art?.cast.find((p) => p.name === person.name)}
        <button
          onclick={() => follow(person.id)}
          aria-label={(fr ? 'Suivre ' : 'Follow ') + person.name}
        >
          {#if portrait}<img src={portrait.src} alt="" width="24" height="24" loading="lazy" />{/if}
          {person.name}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .journey-note,
  .companions,
  a,
  button {
    display: flex;
    align-items: center;
  }
  .journey-note,
  .companions {
    flex-wrap: wrap;
    gap: 0.12rem 0.9rem;
  }
  .journey-note {
    margin-top: 0.45rem;
    color: var(--text-secondary);
    font: 400 0.86rem/1.4 var(--font-sans);
  }
  button,
  a {
    min-height: 40px;
    gap: 0.35rem;
    text-decoration: none;
  }
  button {
    background: none;
    border: 0;
    color: var(--text-primary);
    padding: 0;
    font: inherit;
    cursor: pointer;
  }
  a,
  button:hover {
    color: var(--accent-gold-bright);
  }
  a:hover {
    text-decoration: underline;
  }
  a :global(svg) {
    width: 16px;
    height: 16px;
  }
  img {
    border-radius: 50%;
    object-fit: cover;
  }
  @media (max-width: 760px) {
    .journey-note {
      font-size: 0.84rem;
      gap: 0.08rem 0.7rem;
    }
    .companions {
      gap: 0.15rem 0.65rem;
    }
  }
</style>
