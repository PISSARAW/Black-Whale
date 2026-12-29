<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { locale } from '$lib/i18n'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import { rooms, place, type Room } from './rooms'
  import type { start, Marker } from './scene/scene'
  import Presence from './Presence.svelte'
  import Icon from './Icon.svelte'
  let { room, enter, alias }: { room: Room; alias: string | null; enter: (id: Room) => void } =
    $props()
  const fs = new Fullscreen()
  const fr = $derived($locale === 'fr')
  let canvas = $state<HTMLCanvasElement>()
  let stage = $state.raw<ReturnType<typeof start>>()
  let status = $state<'loading' | 'ready' | 'fallback'>('loading')
  let markers = $state.raw<Marker[]>([])
  let map = $state(false)
  const full = $derived(
    fs.immersive ? (fr ? 'Réduire' : 'Exit full screen') : fr ? 'Plein écran' : 'Full screen',
  )
  const bird = $derived(
    map ? (fr ? 'Suivre mon avatar' : 'Follow my avatar') : fr ? 'Vue du dessus' : 'Overhead view',
  )
  const center = $derived(fr ? 'Recentrer' : 'Recenter')
  function fallback() {
    stage?.dispose()
    stage = undefined
    status = 'fallback'
  }
  onMount(() => {
    let stopped = false
    async function load() {
      try {
        const mod = await import('./scene/scene')
        if (stopped || !canvas) return
        canvas.addEventListener('webglcontextlost', fallback, { once: true })
        stage = mod.start(canvas, { enter, pins: (list) => (markers = list) })
        status = 'ready'
        if (room !== 'home') stage.fly(room)
      } catch (e) {
        if (!stopped) {
          console.warn('Community hall', e)
          fallback()
        }
      }
    }
    void load()
    return () => {
      stopped = true
      stage?.dispose()
    }
  })
  $effect(() => fs.watch())
  onDestroy(() => {
    if (fs.immersive) fs.leave()
  })
  export function travel(id: Room) {
    enter(id)
    stage?.fly(id)
  }
  function overhead() {
    map = !map
    stage?.mode(map)
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape' && fs.immersive) void fs.toggle()
  }}
/>
<section
  class="world"
  class:expanded={fs.immersive}
  data-state={status}
  aria-label={fr ? 'Grand salon 3D' : '3D grand lounge'}
>
  {#if status !== 'fallback'}
    <canvas
      bind:this={canvas}
      tabindex="0"
      aria-label={fr
        ? 'Marcher avec les flèches ou ZQSD. Glisser pour regarder autour de soi.'
        : 'Move with arrow keys or WASD. Drag to look around.'}
    ></canvas>
  {/if}
  {#if status !== 'ready'}
    <div class="splash" role="status">
      <Icon name="compass" size={40} />{status === 'loading'
        ? fr
          ? 'Ouverture du grand salon…'
          : 'Opening the grand lounge…'
        : fr
          ? 'Navigation par salons · 3D indisponible'
          : 'Browse rooms · 3D unavailable'}
    </div>
  {/if}
  <div class="heading">
    <small><span></span>Black Whale 01</small>
    <h1>{fr ? 'Communauté' : 'Community'}</h1>
  </div>
  {#if status === 'ready'}
    <div class="controls">
      <button onclick={overhead} title={bird} aria-label={bird} aria-pressed={map}
        ><Icon name={map ? 'compass' : 'map'} /></button
      >
      <button
        title={center}
        aria-label={center}
        onclick={() => {
          if (map) overhead()
          stage?.fly(room)
        }}><Icon name="reset" /></button
      >
      <button title={full} aria-label={full} onclick={() => fs.toggle()}
        ><Icon name={fs.immersive ? 'shrink' : 'expand'} /></button
      >
    </div>
    {#each markers.filter((m) => m.visible) as pin (pin.id)}
      {@const r = place(pin.id)}
      <button
        class="pin"
        aria-current={room === r.id}
        style:--tint={r.color}
        style:left={pin.x + 'px'}
        style:top={pin.y + 'px'}
        onclick={() => travel(r.id)}
      >
        <Icon name={r.id} size={16} />{r[$locale]}
      </button>
    {/each}
    {#if alias && stage}<Presence {stage} {alias} />{/if}
    <div class="zoom">
      <button aria-label="Zoom +" onclick={() => stage?.scale(0.8)}><Icon name="plus" /></button>
      <button aria-label="Zoom −" onclick={() => stage?.scale(1.25)}><Icon name="minus" /></button>
    </div>
  {/if}
  <div class="dock">
    {#if status === 'ready'}<p>
        {fr
          ? 'Clique pour marcher · Glisse pour tourner · Flèches ou ZQSD'
          : 'Click to walk · Drag to turn · Arrow keys or WASD'}
      </p>{/if}
    <nav aria-label={fr ? 'Salons' : 'Rooms'}>
      {#each rooms as r (r.id)}
        <button aria-pressed={room === r.id} onclick={() => travel(r.id)} style:--tint={r.color}>
          <Icon name={r.id} size={21} />{r[$locale]}
        </button>
      {/each}
    </nav>
  </div>
</section>

<style>
  .world {
    position: relative;
    min-width: 0;
    isolation: isolate;
    overflow: hidden;
    color: #f8f2e7;
    background: radial-gradient(ellipse at 50% 45%, #30575b, #0c1720);
  }
  .world:after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(#050f1bd1, transparent 23%, transparent 68%, #03101ce3);
    z-index: -1;
  }
  .expanded {
    position: fixed;
    inset: 0;
    z-index: 100;
    height: 100dvh !important;
  }
  canvas,
  .splash {
    display: block;
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
    z-index: -2;
    touch-action: none;
    cursor: grab;
  }
  canvas:active {
    cursor: grabbing;
  }
  .splash {
    background:
      linear-gradient(#0b1c29ae, #0b1c29e8),
      url('/photos/rooms/tier-1-banquet-hall.webp') center/cover;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 14px;
    color: #ffe0a2;
    font-size: 14px;
  }
  .heading {
    position: absolute;
    left: 30px;
    top: 24px;
    text-shadow: 0 2px 12px #02091388;
    pointer-events: none;
  }
  small,
  .controls,
  .pin,
  .zoom,
  .dock,
  nav,
  button {
    display: flex;
    align-items: center;
  }
  small {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 2.6px;
    text-transform: uppercase;
    gap: 10px;
    color: #ffe4ae;
  }
  small span {
    background: #ffdf9a;
    height: 1px;
    width: 26px;
  }
  h1 {
    font:
      400 clamp(34px, 3.3vw, 54px)/1.12 Georgia,
      serif;
    letter-spacing: -1.6px;
    margin-top: 6px;
  }
  .controls {
    position: absolute;
    right: 23px;
    top: 24px;
    gap: 7px;
  }
  button {
    justify-content: center;
    cursor: pointer;
  }
  .controls button,
  .zoom,
  .pin,
  nav {
    background: #071720dc;
    border: 1px solid #ffffff3b;
    box-shadow: 0 5px 16px #04101933;
    backdrop-filter: blur(15px);
  }
  .controls button,
  .zoom button {
    width: 39px;
    height: 39px;
    border-radius: 10px;
  }
  .controls button:hover,
  .zoom button:hover,
  .controls button[aria-pressed='true'] {
    color: #ffdc92;
  }
  .zoom {
    position: absolute;
    bottom: 140px;
    right: 23px;
    flex-direction: column;
    border-radius: 11px;
  }
  .zoom button + button {
    border-top: 1px solid #fff3;
    border-radius: 0;
  }
  .pin {
    position: absolute;
    gap: 8px;
    transform: translate(-50%, -100%);
    border-radius: 24px;
    color: white;
    font-size: 13px;
    font-weight: 560;
    padding: 8px 14px;
    box-shadow: 0 3px 15px #0005;
  }
  .pin :global(svg) {
    color: var(--tint);
  }
  .pin:before,
  .pin:after {
    position: absolute;
    content: '';
    left: 50%;
    top: 100%;
    pointer-events: none;
  }
  .pin:before {
    width: 1px;
    height: 24px;
    background: var(--tint);
  }
  .pin:after {
    top: calc(100% + 24px);
    width: 7px;
    height: 7px;
    transform: translateX(-45%);
    border-radius: 50%;
    background: var(--tint);
    box-shadow:
      0 0 0 4px #07111c80,
      0 0 14px 3px var(--tint);
  }
  .pin:hover,
  .pin[aria-current='true'] {
    border-color: var(--tint);
    color: var(--tint);
  }
  .dock {
    flex-direction: column;
    position: absolute;
    bottom: 26px;
    left: 0;
    right: 0;
    gap: 12px;
    pointer-events: none;
  }
  .dock p {
    font-size: 12px;
    color: #f3f1e7;
    text-shadow: 0 2px 6px #000;
  }
  nav {
    pointer-events: auto;
    border-radius: 20px;
    gap: 4px;
    padding: 7px;
    max-width: 96%;
  }
  nav button {
    border-radius: 14px;
    font-size: 12px;
    flex-direction: column;
    gap: 6px;
    height: 66px;
    width: clamp(72px, 6.85vw, 104px);
    color: #e3e8ea;
  }
  nav button[aria-pressed='true'] {
    background: var(--tint);
    color: #101d27;
    font-weight: 650;
  }
  nav button:hover:not([aria-pressed='true']) {
    background: #ffffff17;
    color: var(--tint);
  }
  @media (max-width: 950px) {
    .world {
      height: clamp(380px, 55dvh, 620px);
    }
    .dock {
      bottom: 13px;
    }
    .dock p,
    .zoom {
      display: none;
    }
    .controls {
      top: 14px;
      right: 14px;
    }
    .heading {
      left: 16px;
      top: 15px;
    }
    h1 {
      font-size: 30px;
      margin-top: 3px;
    }
    small {
      font-size: 9px;
    }
    .controls button {
      width: 34px;
      height: 34px;
    }
    .pin {
      font-size: 11px;
      gap: 5px;
      padding: 6px 9px;
    }
    .pin:before {
      height: 13px;
    }
    .pin:after {
      top: calc(100% + 13px);
    }
  }
  @media (max-width: 560px) {
    nav {
      width: calc(100% - 20px);
      padding: 4px;
      gap: 0;
      justify-content: space-between;
      border-radius: 13px;
    }
    nav button {
      font-size: 10px;
      width: auto;
      flex: 1;
      height: 52px;
      gap: 4px;
      border-radius: 10px;
      letter-spacing: -0.3px;
    }
    .pin :global(svg) {
      display: none;
    }
    .controls {
      gap: 4px;
    }
    h1 {
      font-size: 26px;
    }
    .pin {
      padding: 7px 8px;
    }
    nav button:last-child {
      padding-inline: 3px;
    }
  }
</style>
