<script lang="ts">
  import { locale } from '$lib/i18n'
  import { mapState } from '$lib/state/mapState.svelte'
  import { shipSession } from '../ship/shipSession.svelte'

  let {
    drawing,
    fit,
    zoomPercent,
  }: { drawing?: HTMLElement; zoomPercent: number; fit: (full: boolean) => void } = $props()
  const session = shipSession()
  let bounds = $derived(session.bounds)
  let hull = $state<{ points: string; box: DOMRect } | null>(null)
  $effect(() => {
    const deck = mapState.selectedTier
    const node = drawing
    if (!node || !deck) return
    const frame = requestAnimationFrame(() => {
      const shape = node.querySelector<SVGPolygonElement>(':scope > svg polygon.hull')
      hull = shape ? { points: shape.getAttribute('points')!, box: shape.getBBox() } : null
    })
    return () => cancelAnimationFrame(frame)
  })
  let full = $derived(
    !!bounds &&
      !!hull &&
      bounds.x <= hull.box.x &&
      bounds.x + bounds.width >= hull.box.x + hull.box.width &&
      bounds.y <= hull.box.y &&
      bounds.y + bounds.height >= hull.box.y + hull.box.height,
  )
  let label = $derived(
    full
      ? $locale === 'fr'
        ? 'Recentrer le pont'
        : 'Centre deck'
      : $locale === 'fr'
        ? 'Voir tout le pont'
        : 'Fit entire deck',
  )
</script>

{#if hull && bounds && mapState.selectedTier && !session.route && !session.pick && (!full || zoomPercent < 100)}
  <button class="deck-locator" aria-label={label} title={label} onclick={() => fit(!full)}>
    <svg viewBox="0 0 1000 600" aria-hidden="true">
      <polygon points={hull.points} />
      {#if !full}
        <rect
          x={bounds.x}
          y={Math.max(hull.box.y - 18, bounds.y)}
          width={bounds.width}
          height={Math.max(
            0,
            Math.min(hull.box.y + hull.box.height + 18, bounds.y + bounds.height) -
              Math.max(hull.box.y - 18, bounds.y),
          )}
        />
      {/if}
    </svg>
    <svg class="toggle" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d={full
          ? 'M8 3A5 5 0 1 0 8 13A5 5 0 1 0 8 3M8 6V10M6 8H10M12 12L17 17'
          : 'M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12'}
      />
    </svg>
  </button>
{/if}

<style>
  button {
    display: none;
  }
  @container (max-width:600px) {
    @media (orientation: portrait) and (min-height: 640px) {
      button {
        position: absolute;
        z-index: 12;
        bottom: 4rem;
        right: var(--edge);
        border: 1px solid #aacdd327;
        border-radius: 0.6rem;
        display: flex;
        align-items: center;
        height: 44px;
        padding: 0.1rem 0.5rem 0.1rem 0.15rem;
        color: var(--paper);
        background: #0e2029ef;
        cursor: pointer;
      }
    }
  }
  :global(.routing) button,
  :global(.ship-canvas:has(.trail-log, .layer-keys button)) button {
    display: none;
  }
  svg {
    width: 70px;
    height: 40px;
    fill: none;
    stroke: currentColor;
  }
  polygon {
    fill: #345462;
    stroke: #a8bfc2;
    stroke-width: 16;
  }
  rect {
    fill: #f4cd813b;
    stroke: #f5d485;
    stroke-width: 20;
  }
  .toggle {
    width: 17px;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
