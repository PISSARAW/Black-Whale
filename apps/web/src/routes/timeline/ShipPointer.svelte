<script lang="ts">
  import { locale, link, t } from '$lib/i18n'
  import { deckAt, roomAt, type Scene } from './navigation'
  import type { Person } from './tracks'
  import { readingSearch } from './readingPosition'
  import { mapPath } from './sceneIndex'
  import Portrait from './Portrait.svelte'
  let { active, tracks = [] }: { active: Scene; tracks?: Person[] } = $props()
  let event = $derived(active.event)
  let deck = $derived(deckAt(event.place?.slug))
  let room = $derived(roomAt(event.place?.slug))
  let fr = $derived($locale === 'fr')
  let place = $derived(
    deck ? (fr ? 'Pont ' : 'Tier ') + deck + (room ? ' · ' + room : '') : fr ? 'Carte' : 'Map',
  )
  let present = $derived(
    tracks.filter((track) => event.art?.participants.some((p) => p.id === track.id)),
  )
  let names = $derived(present.map((p) => p.name).join(' · '))
  let info = $derived([place, event.place?.name, names].filter(Boolean).join(' — '))
  const outlines = [
    'M26 2H66L76 9H19Z',
    'M19 11H78L86 18H12Z',
    'M12 20H87L94 27H5Z',
    'M5 29H95L89 36H11Z',
    'M12 38H88L79 45H22Z',
  ]
</script>

<a
  class="ship-pointer"
  data-hatsu-pass
  href={$link(mapPath(event, readingSearch()))}
  title={info}
  aria-label={$t.timeline.openOnMap(event.title) + ' · ' + info}
>
  <svg viewBox="0 0 100 48" aria-hidden="true">
    {#each outlines as path, i (path)}<path class:lit={i + 1 === deck} d={path} />{/each}
  </svg>
  <span
    ><strong>{place} ↗</strong>
    {#if event.place && !room}<small>{event.place.name}</small>{/if}
    {#if names}<span class="present"
        >{#each present as person (person.id)}<Portrait {person} />{/each}<small>{names}</small
        ></span
      >{/if}
  </span>
</a>

<style>
  a,
  .present {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }
  a {
    min-width: 0;
    max-width: 15rem;
    min-height: 44px;
    color: var(--text-secondary);
    text-decoration: none;
    padding-inline: 0.6rem;
    line-height: 1.15;
  }
  svg {
    width: 3.85rem;
    flex: none;
    fill: #16232a;
    stroke: #71838c;
    stroke-width: 1;
  }
  .lit,
  a:hover path.lit {
    fill: var(--accent-gold);
    stroke: var(--accent-gold-bright);
  }
  a:hover {
    color: var(--accent-gold-bright);
  }
  strong {
    font-size: 0.77rem;
    font-weight: 500;
    white-space: nowrap;
    color: var(--accent-gold-bright);
  }
  span,
  small {
    min-width: 0;
    display: block;
  }
  small {
    font-size: 0.7rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .present {
    gap: 0.15rem;
    --portrait: 1rem;
    margin-top: 0.12rem;
  }
  .present small {
    margin-left: 0.22rem;
  }
  @media (max-width: 900px) {
    a {
      max-width: 9rem;
    }
    svg {
      width: 2.9rem;
    }
    .present small {
      display: none;
    }
  }
  @media (max-width: 600px) {
    a {
      padding: 0 0.25rem;
      max-width: 4.7rem;
      gap: 0;
      flex-direction: column;
      justify-content: center;
    }
    svg {
      width: 2.6rem;
    }
    strong {
      font-size: 0.6rem;
    }
    small,
    .present {
      display: none;
    }
  }
</style>
