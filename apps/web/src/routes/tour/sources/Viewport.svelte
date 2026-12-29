<script lang="ts">
  import { onMount } from 'svelte'
  import type { createViewer, Pin } from './scene/viewer'
  import type { Scope } from './scene/model'
  import Icon from './Icon.svelte'
  import Plan from './Plan.svelte'
  let { scope, select, fr }: { scope: Scope; select: (id: string) => void; fr: boolean } = $props()
  let canvas = $state<HTMLCanvasElement>()
  let engine = $state.raw<ReturnType<typeof createViewer>>()
  let status = $state<'loading' | 'ready' | 'fallback'>('loading')
  let pins = $state.raw<Pin[]>([])
  let showPins = $state(true)
  const pinLabel = $derived(fr ? 'Repères' : 'Markers')
  const home = $derived(fr ? 'Recentrer' : 'Reset camera')
  onMount(() => {
    let stopped = false
    async function load() {
      try {
        const { createViewer } = await import('./scene/viewer')
        if (stopped || !canvas) return
        canvas.addEventListener(
          'webglcontextlost',
          () => {
            engine?.dispose()
            engine = undefined
            status = 'fallback'
          },
          { once: true },
        )
        engine = createViewer(canvas, {
          select: (id) => select(id),
          pins: (list) => (pins = list),
          state: (s) => (status = s),
        })
      } catch {
        if (!stopped) status = 'fallback'
      }
    }
    void load()
    return () => {
      stopped = true
      engine?.dispose()
    }
  })
  $effect(() => {
    void engine?.set(scope)
  })
  function keys(e: KeyboardEvent) {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => engine?.turn(-0.16),
      ArrowRight: () => engine?.turn(0.16),
      '+': () => engine?.zoom(0.8),
      '-': () => engine?.zoom(1.25),
      Home: () => engine?.reset(),
    }
    if (actions[e.key]) {
      e.preventDefault()
      actions[e.key]()
    }
  }
</script>

<div class="viewport" data-state={status}>
  {#if status === 'fallback'}
    <Plan {scope} {fr} {select} />
  {:else}
    <canvas
      bind:this={canvas}
      tabindex="0"
      onkeydown={keys}
      aria-label={fr
        ? 'Maquette 3D. Flèches pour pivoter, plus et moins pour zoomer.'
        : '3D model. Arrow keys rotate, plus and minus zoom.'}
    ></canvas>
    {#if status === 'loading'}
      <div class="loader" role="status">
        <Icon name="room" size={34} />{fr ? 'Chargement de la maquette…' : 'Loading model…'}
      </div>
    {:else}
      {#if showPins}
        {#each pins as pin (pin.id)}
          <button
            class="marker"
            class:selected={pin.selected}
            style:left={pin.x + 'px'}
            style:top={pin.y + 'px'}
            aria-label={pin.label}
            onclick={() => select(pin.id)}
          >
            <span>{pin.label}</span>
          </button>
        {/each}
      {/if}
      <div class="tools">
        <button
          title={pinLabel}
          aria-label={pinLabel}
          aria-pressed={showPins}
          onclick={() => (showPins = !showPins)}><Icon name="pin" /></button
        >
        <button title="Zoom +" aria-label="Zoom +" onclick={() => engine?.zoom(0.8)}
          ><Icon name="plus" /></button
        >
        <button title="Zoom −" aria-label="Zoom −" onclick={() => engine?.zoom(1.25)}
          ><Icon name="minus" /></button
        >
        <button title={home} aria-label={home} onclick={() => engine?.reset()}
          ><Icon name="reset" /></button
        >
      </div>
      <small
        >{fr
          ? 'Glisser pour pivoter · Pincer ou défiler pour zoomer'
          : 'Drag to rotate · Pinch or scroll to zoom'}</small
      >
    {/if}
  {/if}
</div>

<style>
  .viewport {
    position: relative;
    min-height: 0;
    isolation: isolate;
    overflow: hidden;
  }
  .viewport:before {
    content: '';
    position: absolute;
    inset: 23% 10% 12%;
    background: radial-gradient(closest-side, #01050899, transparent);
    transform: translateY(17%);
    z-index: -1;
  }
  canvas {
    width: 100%;
    height: 100%;
    display: block;
    cursor: grab;
    outline-offset: -3px;
  }
  .loader {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 14px;
    color: #c5d6d9;
    font-size: 13px;
  }
  .tools {
    position: absolute;
    bottom: 15px;
    right: 17px;
    display: grid;
    border: 1px solid #fff2;
    background: #09121bd9;
    border-radius: 12px;
    box-shadow: 0 6px 25px #0002;
  }
  .tools button {
    width: 37px;
    height: 38px;
    display: grid;
    place-items: center;
  }
  .tools button + button {
    border-top: 1px solid #ffffff1a;
  }
  .tools button:hover,
  .tools button[aria-pressed='true'] {
    color: var(--gold);
  }
  small {
    position: absolute;
    bottom: 12px;
    left: 22px;
    color: #9daeb9;
    font-size: 11px;
    pointer-events: none;
  }
  .marker {
    position: absolute;
    transform: translate(-50%, -88%);
    width: 32px;
    height: 35px;
    display: grid;
    justify-items: center;
  }
  .marker:before {
    content: '';
    display: block;
    width: 15px;
    height: 15px;
    background: #ffe4a6;
    box-shadow:
      0 0 0 1px #ffda84,
      0 0 0 5px #fabe4338,
      0 3px 8px #0008;
    border: 3px solid #2b261e;
    border-radius: 50%;
  }
  .marker:after {
    content: '';
    height: 19px;
    width: 1px;
    position: absolute;
    top: 15px;
    background: linear-gradient(#ffda84, #fff5);
  }
  .marker:is(:hover, :focus-visible, .selected) {
    z-index: 2;
  }
  .marker:is(:hover, :focus-visible, .selected):before {
    background: white;
    box-shadow:
      0 0 0 2px #ffc55a,
      0 0 15px #feba56;
  }
  .marker span {
    display: none;
    position: absolute;
    bottom: calc(100% + 6px);
    font-size: 11px;
    line-height: 1.3;
    background: #07101bee;
    color: #fff4d9;
    border: 1px solid #ffd37766;
    border-radius: 7px;
    padding: 6px 9px;
    width: max-content;
    max-width: 145px;
  }
  .marker:is(:hover, :focus-visible, .selected) span {
    display: block;
  }
  @media (max-width: 950px) {
    small {
      display: none;
    }
    .tools {
      right: 9px;
      bottom: 8px;
    }
    .tools button {
      width: 33px;
      height: 34px;
    }
  }
</style>
