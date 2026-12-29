<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import { shipSession } from '../ship/shipSession.svelte'
  let { overview }: { overview: boolean } = $props()
  const session = shipSession()
  let width = $state(0)
  // Metres per drawing unit differ between the longitudinal section and the deck plans.
  let metresPerPixel = $derived(((session.bounds?.width ?? 0) * (overview ? 0.415 : 0.35)) / width)
  let distance = $derived(
    [500, 200, 100, 50, 20, 10, 5, 2, 1].find((m) => m / metresPerPixel <= 110),
  )
</script>

<div class="chart-scale" bind:clientWidth={width} title={$t.mapUi.canonNoteTitle}>
  {#if distance && metresPerPixel > 0 && width > 0}
    <strong>
      <svg viewBox="0 0 42 18" width="38" height="18" aria-hidden="true">
        <path d="M1 9 23 1l17 8-17 8Z" stroke="currentColor" fill="none" />
        <path d="M1 9 23 1v16Z" fill="currentColor" />
        <path d="M1 9h39" stroke="currentColor" />
      </svg>
      {$locale === 'fr' ? 'Proue' : 'Bow'}
    </strong>
    <span style:width={distance / metresPerPixel + 'px'}>{distance} m</span>
    {#if overview}
      <small class="hatch">{$locale === 'fr' ? 'Ponts non reconstitués' : 'Unmapped decks'}</small>
    {:else}
      <small>{$t.mapUi.canonNote}</small>
    {/if}
  {/if}
</div>

<style>
  .chart-scale {
    position: absolute;
    inset: auto 0 1.6rem;
    padding-left: var(--edge);
    display: flex;
    align-items: flex-end;
    gap: 0.85rem;
    color: #b3c9cc;
    text-shadow: 0 1px 3px #08161e;
    pointer-events: none;
    font: 0.75rem/1.1 var(--font-sans);
    font-variant-numeric: tabular-nums;
  }
  strong {
    display: flex;
    gap: 0.35rem;
    align-items: center;
    color: var(--paper);
    font-weight: 500;
  }
  strong svg {
    color: #e5ca87;
  }
  span {
    text-align: center;
    white-space: nowrap;
  }
  span::after {
    content: '';
    display: block;
    height: 6px;
    background: linear-gradient(to right, currentColor 1px, transparent 1px) left bottom / 25% 4px
      repeat-x;
    border: 1px solid;
    border-top: 0;
  }
  small {
    font-size: inherit;
  }
  .hatch::before {
    content: '';
    display: inline-block;
    width: 1.3rem;
    height: 0.75rem;
    vertical-align: middle;
    margin-right: 0.4rem;
    background: repeating-linear-gradient(135deg, #82a8ad 0 1px, transparent 1px 5px);
  }
  @container (max-width:760px) {
    .chart-scale {
      bottom: 4.15rem;
      font-size: 0.7rem;
    }
    small {
      display: none;
    }
    :global(.routing) .chart-scale {
      display: none;
    }
  }
  :global(.ship-canvas:has(.trail-log)) .chart-scale {
    display: none;
  }
  @media (max-height: 570px) {
    .chart-scale {
      display: none;
    }
  }
</style>
