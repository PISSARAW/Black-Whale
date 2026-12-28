<script lang="ts">
  import Evidence from '../Evidence.svelte'
  import { SvelteMap } from 'svelte/reactivity'
  import { onMount } from 'svelte'
  import type Walker from '../ground/Walk.svelte'
  let Walk: typeof Walker | undefined
  let walking = false,
    target = 60
  let aerial = false
  async function descend(fromSky = false) {
    aerial = fromSky
    Walk = (await import('../ground/Walk.svelte')).default
    walking = true
  }
  import { located, plan } from './cache'
  import { activity } from '../life/plan'
  import type { Atlas } from '../types'
  export let atlas: Atlas | undefined = undefined
  import { draw, marker, flags } from './draw'
  import type { Entry } from './powers.server'
  export let entry: Entry
  export let fr: boolean
  export let close: () => void
  const pin = atlas?.pins.find((p) => p.id === entry.id)
  const city = atlas && pin ? located(atlas, pin) : plan(entry.id)
  const events = activity(city)
  const labels = fr
    ? { station: 'Gare', airport: 'Aéroport', industry: 'Industrie', port: 'Port' }
    : { station: 'Station', airport: 'Airport', industry: 'Industry', port: 'Port' }
  let modal: HTMLDialogElement
  let el: HTMLCanvasElement
  let zoom = 1,
    dx = 0,
    dy = 0,
    k = 1
  const touches = new SvelteMap<number, [number, number]>()
  function paint() {
    const c = el.getContext('2d')
    if (!c) return
    const w = el.clientWidth,
      h = el.clientHeight,
      d = Math.min(devicePixelRatio, 2)
    if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
      el.width = Math.round(w * d)
      el.height = Math.round(h * d)
    } else {
      c.resetTransform()
      c.clearRect(0, 0, el.width, el.height)
    }
    k = Math.min(w / 900, h / 530) * zoom
    c.setTransform(k * d, 0, 0, k * d, (w / 2 - dx * k) * d, (h / 2 - dy * k) * d)
    draw(c, city, zoom)
    events(c, zoom)
  }
  function focus(i?: number) {
    target = i ?? 60
    zoom = i === undefined ? 1 : 3
    ;[dx, dy] = i === undefined ? [0, 0] : marker(city, i)
    paint()
  }
  let lastWheel = performance.now()
  function wheel(e: WheelEvent) {
    e.preventDefault()
    const paused = performance.now() - lastWheel > 260
    lastWheel = performance.now()
    if (zoom === 1 && e.deltaY > 0 && paused) modal.close()
    else if (zoom >= 5 && e.deltaY < 0 && paused) descend()
    else adjust(Math.exp(Math.max(-0.4, Math.min(0.4, -e.deltaY * 0.003))))
  }
  function adjust(n: number) {
    zoom = Math.max(1, Math.min(5, zoom * n))
    if (zoom === 1) focus()
    else paint()
  }
  function start(e: PointerEvent) {
    el.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, [e.clientX, e.clientY])
  }
  function move(e: PointerEvent) {
    const drag = touches.get(e.pointerId)
    if (!drag || !k) return
    touches.set(e.pointerId, [e.clientX, e.clientY])
    const other = [...touches].find(([id]) => id !== e.pointerId)?.[1]
    if (other) {
      const before = Math.hypot(drag[0] - other[0], drag[1] - other[1])
      adjust(Math.hypot(e.clientX - other[0], e.clientY - other[1]) / Math.max(1, before))
      return
    }
    dx = Math.max(-410, Math.min(410, dx + (drag[0] - e.clientX) / k))
    dy = Math.max(-230, Math.min(230, dy + (drag[1] - e.clientY) / k))
    paint()
  }
  function keyboard(e: KeyboardEvent) {
    const delta: Record<string, number[]> = {
      ArrowLeft: [-40, 0],
      ArrowRight: [40, 0],
      ArrowUp: [0, -40],
      ArrowDown: [0, 40],
    }
    if (['+', '=', '-'].includes(e.key)) {
      if (e.key === '-' && zoom === 1) modal.close()
      else if (e.key !== '-' && zoom >= 5) descend()
      else adjust(e.key === '-' ? 1 / 1.65 : 1.65)
      return
    }
    const pair = delta[e.key]
    if (!pair) return
    e.preventDefault()
    dx = Math.max(-410, Math.min(410, dx + pair[0]!))
    dy = Math.max(-230, Math.min(230, dy + pair[1]!))
    paint()
  }
  onMount(() => {
    modal.showModal()
    el.focus()
    el.addEventListener('wheel', wheel, { passive: false })
    const observer = new ResizeObserver(paint)
    observer.observe(el)
    const timer = window.setInterval(() => {
      if (!document.hidden && !walking && pin) paint()
    }, 180)
    return () => {
      clearInterval(timer)
      observer.disconnect()
      el.removeEventListener('wheel', wheel)
    }
  })
</script>

<dialog bind:this={modal} on:close={close} aria-label={entry.name}>
  <header>
    <strong>{entry.name}</strong><button on:click={() => modal.close()}
      >{fr ? 'Retour à la carte' : 'Back to map'} ×</button
    >
  </header>
  <Evidence id={entry.id} label={entry.name} />
  <p>
    {fr
      ? 'Simulation locale. Relief, rues et bâtiments imaginés.'
      : 'Local simulation. Terrain, streets and buildings are illustrative.'}
  </p>
  {#if Walk && walking}<svelte:component
      this={Walk}
      {city}
      {target}
      {aerial}
      {fr}
      back={() => (walking = false)}
    />{/if}
  <div class="plan" hidden={walking}>
    <canvas
      bind:this={el}
      tabindex="0"
      aria-label={fr ? 'Plan urbain, flèches pour naviguer' : 'City plan, use arrows to pan'}
      on:keydown={keyboard}
      on:pointerdown={start}
      on:pointermove={move}
      on:lostpointercapture={(e) => touches.delete(e.pointerId)}
    ></canvas>
    <footer>
      <button on:click={() => descend(true)}>{fr ? 'Survol 3D' : '3D flyover'}</button>
      <button on:click={() => descend()}>{fr ? 'Descendre dans la rue' : 'Street level'} ↓</button>
      <button on:click={() => adjust(1 / 1.65)} aria-label={fr ? 'Réduire' : 'Zoom out'}>−</button>
      <button on:click={() => focus()}>{fr ? 'Ensemble' : 'Full plan'} ×{zoom.toFixed(1)}</button>
      <button on:click={() => adjust(1.65)} aria-label={fr ? 'Agrandir' : 'Zoom in'}>+</button>
      {#each [...city.hubs] as [i, f] (i)}<button on:click={() => focus(i)}
          >{flags[f]} · {labels[f]}</button
        >{/each}
    </footer>
  </div>
</dialog>

<style>
  dialog {
    box-sizing: border-box;
    background: #07152099;
    color: #f0eee6;
    border: none;
    padding: 0;
    inset: 0;
    width: 100vw;
    max-width: none;
    height: 100dvh;
    max-height: none;
    overflow: auto;
  }
  dialog::backdrop {
    background: #02090d55;
    backdrop-filter: blur(8px);
  }
  header,
  dialog > p,
  footer {
    position: absolute;
    z-index: 2;
    left: 12px;
    right: 12px;
    padding: 8px 12px;
    background: #071520ed;
    border-radius: 14px;
  }
  header {
    top: 10px;
  }
  dialog > p {
    top: 73px;
    width: fit-content;
    max-width: 90%;
    pointer-events: none;
  }
  footer {
    bottom: 12px;
    width: fit-content;
    max-width: calc(100% - 24px);
  }
  header,
  footer {
    display: flex;
    align-items: center;
    gap: 7px;
    flex-wrap: wrap;
  }
  header {
    justify-content: space-between;
  }
  strong {
    font:
      26px Georgia,
      serif;
  }
  p {
    font-size: 14px;
    color: #bbccc8;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100dvh;
    touch-action: none;
    cursor: grab;
    background: transparent;
    margin: 0;
  }
  @media (max-width: 600px) {
    strong {
      font-size: 18px;
    }
    dialog > p {
      font-size: 11px;
      top: 66px;
    }
    footer {
      padding: 6px;
      gap: 4px;
    }
    footer button {
      font-size: 12px;
      padding: 6px;
    }
  }
  button {
    color: #edd39c;
    background: #14232a;
    border: 1px solid #38505c;
    padding: 9px;
    border-radius: 7px;
    cursor: pointer;
  }
</style>
