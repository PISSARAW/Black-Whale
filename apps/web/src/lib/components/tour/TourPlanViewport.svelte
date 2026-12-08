<script lang="ts">
  import type { ComponentProps } from 'svelte'
  import panzoom from 'panzoom'
  import { tourWords } from '$lib/tour/workspaceWords'
  import TourMinimap from './TourMinimap.svelte'

  let props: ComponentProps<typeof TourMinimap> = $props()
  let viewport: HTMLDivElement
  let controller: ReturnType<typeof panzoom> | undefined
  let scale = $state(1)
  const percent = $derived(Math.round(scale * 100))
  const directions = [
    { key: 'ArrowLeft', label: 'panLeft', glyph: '←', x: -1, y: 0 },
    { key: 'ArrowUp', label: 'panUp', glyph: '↑', x: 0, y: -1 },
    { key: 'ArrowDown', label: 'panDown', glyph: '↓', x: 0, y: 1 },
    { key: 'ArrowRight', label: 'panRight', glyph: '→', x: 1, y: 0 },
  ] as const
  let origin = { x: 0, y: 0 }
  let dragged = false

  function reset() {
    if (!controller) return
    controller.zoomTo(0, 0, 1 / controller.getTransform().scale)
    controller.moveTo(0, 0)
  }

  function zoom(factor: number) {
    controller?.zoomTo(viewport.clientWidth / 2, viewport.clientHeight / 2, factor)
  }

  function pan({ x, y }: (typeof directions)[number]) {
    if (!controller || controller.getTransform().scale <= 1) return
    // Move the drawing opposite to the part of the plan the visitor is seeking.
    controller.moveBy(-x * viewport.clientWidth * 0.35, -y * viewport.clientHeight * 0.35, false)
  }

  function panWithKey(event: KeyboardEvent) {
    const direction = directions.find(({ key }) => key === event.key)
    if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    event.stopPropagation()
    pan(direction)
  }

  function attach(element: HTMLDivElement) {
    const instance = panzoom(element, {
      minZoom: 1,
      maxZoom: 8,
      bounds: true,
      boundsPadding: 1,
      zoomDoubleClickSpeed: 1,
      filterKey: () => true,
      disableKeyboardInteraction: true,
    })
    controller = instance
    instance.on('transform', () => (scale = instance.getTransform().scale))
    const observer = new ResizeObserver(reset)
    // The action mounts before the parent bind:this assignment is flushed.
    observer.observe(element.parentElement ?? element)
    return {
      destroy() {
        observer.disconnect()
        instance.dispose()
        controller = undefined
      },
    }
  }

  function start(event: PointerEvent) {
    origin = { x: event.clientX, y: event.clientY }
    dragged = false
  }

  function move(event: PointerEvent) {
    if (!event.buttons && event.pointerType !== 'touch') return
    if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 6) dragged = true
  }
</script>

<div class="plan-viewport">
  <div
    bind:this={viewport}
    class="drawing"
    onpointerdowncapture={start}
    onpointermovecapture={move}
    onclickcapture={(event) => {
      if (dragged && event.detail !== 0) {
        event.preventDefault()
        event.stopPropagation()
      }
    }}
    role="group"
    aria-label={props.label}
  >
    <div class="pan-surface" use:attach><TourMinimap {...props} fill /></div>
  </div>
  <div class="plan-controls">
    <div class="control-group" role="group" aria-label={$tourWords.mapControls}>
      <button
        type="button"
        onclick={() => zoom(1 / 1.4)}
        aria-label={$tourWords.zoomOut}
        disabled={scale <= 1}>−</button
      >
      <button
        type="button"
        class="reset"
        onclick={reset}
        title={$tourWords.reset}
        aria-label={$tourWords.reset}>{percent}% <span aria-hidden="true">↺</span></button
      >
      <button
        type="button"
        onclick={() => zoom(1.4)}
        aria-label={$tourWords.zoomIn}
        disabled={scale >= 8}>+</button
      >
    </div>
    <div class="control-group" role="group" aria-label={$tourWords.panControls}>
      {#each directions as direction (direction.key)}
        <button
          type="button"
          aria-label={$tourWords[direction.label]}
          title={$tourWords[direction.label]}
          disabled={scale <= 1}
          onclick={() => pan(direction)}
          onkeydown={panWithKey}><span aria-hidden="true">{direction.glyph}</span></button
        >
      {/each}
    </div>
  </div>
</div>

<style>
  .plan-viewport {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    min-width: 0;
    min-height: 0;
    height: 100%;
    overflow: hidden;
    border: 1px solid var(--line-default);
    border-radius: 5px;
    background: #08090c;
  }
  .drawing {
    width: 100%;
    height: 100%;
    overflow: hidden;
    touch-action: none;
  }
  .pan-surface {
    width: 100%;
    height: 100%;
  }
  .drawing :global(figure) {
    border: 0;
    border-radius: 0;
    background: transparent;
    margin: 0;
  }
  .drawing :global(figcaption) {
    visibility: hidden;
    height: 0;
    padding: 0;
  }
  .plan-controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.3rem 0.6rem;
    padding: 0.3rem;
    background: #101115;
    border-top: 1px solid var(--line-default);
  }
  .control-group {
    display: flex;
    align-items: center;
    border: 1px solid #454136;
    border-radius: 5px;
    background: #18191d;
  }
  .control-group button + button {
    border-inline-start: 1px solid var(--line-default);
  }
  button {
    min-width: 44px;
    min-height: 44px;
    padding: 0.5rem;
    color: var(--text-primary);
    font-size: 1.1rem;
  }
  button:focus-visible {
    outline-offset: -3px;
  }
  button:hover {
    background: #2b2a25;
    color: var(--accent-gold-bright);
  }
  button:disabled {
    opacity: 0.35;
  }
  .reset {
    min-width: 90px;
    font-size: 0.75rem;
  }
  .reset span {
    margin-left: 0.5rem;
  }
</style>
