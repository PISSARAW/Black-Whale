<script lang="ts">
  import { t, locale, link } from '$lib/i18n'
  import { TERRITORIAL_WATERS_DAYS, VOYAGE_DURATION_DAYS } from '$lib/voyageTime'
  import { anchors, deckAt, roomAt, voyageDay, type Scene } from './navigation'

  let {
    items,
    active,
    jump,
    latest,
  }: {
    items: Scene[]
    active: Scene
    jump: (id: string) => void
    latest: number | undefined
  } = $props()
  let fr = $derived($locale === 'fr')
  let day = $derived(voyageDay(active.event.occurredAtHours))
  let dates = $derived(anchors(items))
  let location = $derived(active.event.art?.location ?? active.event.locationId)
  let deck = $derived(deckAt(location))
  let room = $derived(roomAt(location))
  const percent = (value: number) => ((value - 1) / (VOYAGE_DURATION_DAYS - 1)) * 100 + '%'
</script>

<section aria-label={$t.voyage.label}>
  <div class="route">
    <select
      aria-label={fr ? 'Aller au jour' : 'Jump to day'}
      value={day ?? ''}
      onchange={(e) => {
        const target = dates.find(([d]) => d === Number(e.currentTarget.value))
        if (target) jump(target[1].event.id)
      }}
    >
      <option value="" disabled>{fr ? 'Jour ?' : 'Day ?'}</option>
      {#each dates as [d] (d)}
        <option value={d}>{$t.voyage.day(d)}</option>
      {/each}
    </select>
    <div class="track" aria-hidden="true">
      {#if latest}
        <i style:left={percent(latest)}></i>
      {/if}
      {#if day}
        <span class="wake" style:width={percent(day)}></span>
        <svg class="ship" viewBox="0 0 64 29" style:left={percent(day)}>
          <path
            fill="currentColor"
            d="M1 12 9 15 15 12H47Q59 12 63 18L57 24Q35 30 12 24ZM15 11V8H20V5H26V2H36V6H42V11Z"
          />
          <path stroke="var(--surface-void)" stroke-width="1.5" d="M14 17H56M18 21H53" />
        </svg>
      {/if}
      <small style:left={percent(TERRITORIAL_WATERS_DAYS)}>{TERRITORIAL_WATERS_DAYS}</small>
      <small class="end">{VOYAGE_DURATION_DAYS}</small>
    </div>
    {#if latest}
      <span class="latest" title={$t.voyage.shipTime}>
        {fr ? 'Dernier jour daté' : 'Last dated day'} · {latest}
      </span>
    {/if}
  </div>
  <a href={$link('/ship?eventId=' + active.event.id)} title={active.event.title}>
    <svg class="section" viewBox="0 0 100 48" aria-hidden="true">
      {#each [1, 2, 3, 4, 5] as n (n)}
        <path
          class:lit={n === deck}
          d={[
            'M26 2H66L76 9H19Z',
            'M4 11H88L96 18H9Z',
            'M9 20H96L92 27H13Z',
            'M14 29H91L84 36H20Z',
            'M22 38H82L71 45H34Z',
          ][n - 1]}
        />
      {/each}
    </svg>
    <span>
      {deck ? (fr ? 'Pont ' : 'Tier ') + deck : fr ? 'Carte' : 'Map'}{room ? ' · ' + room : ''} →
    </span>
  </a>
</section>

<style>
  section,
  .route,
  a {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  section {
    max-width: 1180px;
    margin: auto;
    background: var(--surface-void);
    border-block: 1px solid var(--line-subtle);
    min-height: 3.75rem;
    padding: 0.3rem 0;
    color: var(--text-secondary);
  }
  .route {
    flex: 1;
    min-width: 0;
  }
  .track {
    position: relative;
    flex: 1;
    margin: 0 1.3rem;
    height: 1px;
    background: var(--line-default);
  }
  .ship {
    position: absolute;
    width: 2.5rem;
    bottom: 0;
    transform: translateX(-50%);
    color: var(--accent-gold-bright);
  }
  .wake {
    position: absolute;
    inset: 0 auto 0 0;
    background: var(--accent-gold);
  }
  i {
    position: absolute;
    top: -3px;
    height: 7px;
    width: 2px;
    background: var(--accent-cyan);
  }
  small {
    position: absolute;
    top: 3px;
    transform: translateX(-50%);
    font: 0.7rem var(--font-mono);
  }
  .end {
    left: 100%;
  }
  select,
  a {
    font: 500 0.84rem var(--font-sans);
    color: var(--accent-gold-bright);
    min-height: 44px;
    background: var(--surface-void);
    border: none;
    cursor: pointer;
    text-decoration: none;
  }
  .latest {
    font-size: 0.78rem;
  }
  .section {
    width: 5.25rem;
    fill: var(--surface-raised);
    stroke: var(--text-muted);
    stroke-width: 0.7;
  }
  .lit {
    fill: var(--accent-gold);
    stroke: var(--accent-gold-bright);
  }
  @media (prefers-reduced-motion: no-preference) {
    .ship {
      transition: left 0.35s ease;
    }
    .wake {
      transition: width 0.35s ease;
    }
    path {
      transition: fill 0.25s ease;
    }
  }
  @media (max-width: 850px) {
    .latest {
      display: none;
    }
    section,
    .route,
    a {
      gap: 0.4rem;
    }
    .section {
      width: 3.5rem;
    }
  }
  @media (max-width: 540px) {
    select {
      max-width: 6.25rem;
    }
    .section {
      width: 2.7rem;
    }
    a {
      font-size: 0.75rem;
    }
    .track {
      margin: 0 0.8rem;
    }
    .ship {
      width: 1.75rem;
    }
  }
  @media (max-width: 365px) {
    .section {
      display: none;
    }
  }
</style>
