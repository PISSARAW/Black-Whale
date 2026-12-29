<script lang="ts">
  import { t } from '$lib/i18n'
  import type { VisitWalk, WalkFrame } from '$lib/tour/visitWalk.svelte'
  import { visitName } from '$lib/tour/visitWords'
  import { walkWords } from '$lib/tour/walkWords'
  import { type Guide, type Mark, projectGuides, preview } from '$lib/tour/groundProjection'
  import type { primaryDirection } from '$lib/tour/visitDirections'

  let { walk, arrows }: { walk: VisitWalk; arrows: ReturnType<typeof primaryDirection> } = $props()
  const destinationKey = $derived(
    arrows.map(({ exit, range, bearing }) => [exit.room.id, range, bearing].join('/')).join('|'),
  )
  let width = $state(0),
    height = $state(0)
  let guides = $state.raw<Guide[]>([])
  let ring = $state.raw<Mark | null>(null)
  $effect(() => {
    const size = { width, height }
    if (!size.width || !size.height) return
    let pose = '',
      aim = '',
      last = 0
    const paint = (frame: WalkFrame) => {
      // The canvas and overlay receive separate resize notifications on rotation.
      // Wait until their aspect ratios agree before projecting a new footprint.
      if (Math.abs(frame.camera.aspect - size.width / size.height) > 0.03) {
        guides = []
        ring = null
        pose = ''
        return
      }
      const now = performance.now()
      const key = [
        frame.room,
        frame.heading.toFixed(3),
        frame.pitch.toFixed(3),
        frame.at[0].toFixed(2),
        frame.at[1].toFixed(2),
        frame.camera.fov.toFixed(2),
        frame.camera.aspect.toFixed(4),
        walk.showArrows,
        destinationKey,
      ].join('/')
      const cursor = walk.cursor
      const point = cursor ? cursor.x + ',' + cursor.y : ''
      if (key === pose && aim === point) return
      if (now - last < 50) return
      frame.camera.updateMatrixWorld()
      if (key !== pose) guides = walk.showArrows ? projectGuides(frame, size, arrows) : []
      ring = cursor ? preview(frame, size, cursor) : null
      pose = key
      aim = point
      last = now
    }
    walk.paint = paint
    return () => {
      if (walk.paint === paint) walk.paint = null
    }
  })
</script>

<div class="ground-layer" bind:clientWidth={width} bind:clientHeight={height}>
  {#if ring}
    <svg
      class="destination-ring"
      width="2"
      height="2"
      viewBox="-1 -1 2 2"
      aria-hidden="true"
      style:left={ring.x + 'px'}
      style:top={ring.y + 'px'}
    >
      <path d={ring.ring} stroke="white" fill="#ffffff38" stroke-width="2.5" />
    </svg>
  {/if}
  {#if walk.showArrows}
    <div role="group" aria-label={$walkWords.exits} class="directions">
      {#each guides as guide, i (guide.item.exit)}
        {@const item = guide.item}
        {@const name = $visitName(item.exit.room)}
        {@const meters = Math.round(item.range) + ' m'}
        <button
          class="exit"
          style:left={guide.x + 'px'}
          style:top={guide.y + 'px'}
          aria-label={$t.tour.goTo(name) + ' · ' + meters}
          title={name + ' · ' + meters}
          onclick={() => walk.exit(item.exit)}
        >
          <svg width="2" height="2" viewBox="-1 -1 2 2" aria-hidden="true">
            <path d={guide.ring} stroke="#ffffffbf" fill="#11181b99" stroke-width="1.4" />
            <path
              class="tip"
              d={guide.arrow}
              stroke="#11181b88"
              fill="#fffdf3"
              stroke-width="1"
              stroke-linejoin="round"
            />
          </svg>
          {#if walk.prefs.labels}
            <b class:secondary={i !== 0}><span>{name}</span><small>{meters}</small></b>
          {/if}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .ground-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 6;
    overflow: hidden;
    container-type: inline-size;
  }
  button,
  svg {
    position: absolute;
    transform: translate(-50%, -50%);
  }
  button {
    width: 64px;
    height: 48px;
    cursor: pointer;
    pointer-events: auto;
    border-radius: 22px;
  }
  svg {
    overflow: visible;
    filter: drop-shadow(0 3px 4px #0007);
    pointer-events: none;
  }
  button svg {
    left: 50%;
    top: 50%;
  }
  button:is(:hover, :focus-visible) .tip {
    fill: #ffda80;
  }
  button:is(:hover, :focus-visible) {
    z-index: 2;
    outline-color: #ffda80;
  }
  b {
    position: absolute;
    bottom: calc(100% + 4px);
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    display: flex;
    align-items: baseline;
    gap: 7px;
    width: max-content;
    max-width: min(180px, 42cqw);
    font-size: 12px;
    padding: 5px 9px;
    border-radius: 9px;
    color: #fffbf0;
    background: #101519e8;
    box-shadow: 0 2px 6px #0003;
    pointer-events: none;
  }
  span {
    white-space: normal;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    line-height: 1.26;
  }
  small {
    color: #ffda80;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
  }
  @container (max-width:680px) {
    b.secondary {
      display: none;
    }
    button:is(:hover, :focus-visible) b.secondary {
      display: flex;
    }
    b {
      bottom: 100%;
      font-size: 11px;
      width: 42cqw;
      justify-content: center;
    }
  }
  @media (max-height: 520px) {
    b {
      display: none;
    }
    button:is(:hover, :focus-visible) b {
      display: flex;
    }
  }
</style>
