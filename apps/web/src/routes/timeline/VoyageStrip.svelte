<script lang="ts">
  import ShipPointer from './ShipPointer.svelte'
  import { t, locale } from '$lib/i18n'
  import { TERRITORIAL_WATERS_DAYS, VOYAGE_DURATION_DAYS } from '$lib/voyageTime'
  import { anchors, sceneDay, type Scene } from './navigation'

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
  let day = $derived(sceneDay(active.event))
  let dates = $derived(anchors(items))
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
  <ShipPointer {active} />
</section>

<style>
  section,
  .route {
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
  select {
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
  @media (prefers-reduced-motion: no-preference) {
    .ship {
      transition: left 0.35s ease;
    }
    .wake {
      transition: width 0.35s ease;
    }
  }
  @media (max-width: 850px) {
    .latest {
      display: none;
    }
    section,
    .route {
      gap: 0.4rem;
    }
  }
  @media (max-width: 540px) {
    select {
      max-width: 6.25rem;
    }

    .track {
      margin: 0 0.8rem;
    }
    .ship {
      width: 1.75rem;
    }
  }
</style>
