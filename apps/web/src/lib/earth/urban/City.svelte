<script lang="ts">
  import { onMount } from 'svelte'
  import type Walker from '../ground/Walk.svelte'
  let Walk: typeof Walker | undefined
  import { prepareSite } from '../ground/shared'
  let room = ''
  let walking = false,
    target = 60
  async function descend() {
    Walk = (await import('../ground/Walk.svelte')).default
    walking = true
  }
  import { plan } from './cache'
  import { draw, marker, flags } from './draw'
  import type { Entry } from './powers.server'
  export let entry: Entry
  export let fr: boolean
  export let close: () => void
  const city = plan(entry.id)
  const labels = fr
    ? { station: 'Gare', airport: 'Aéroport', industry: 'Industrie', port: 'Port' }
    : { station: 'Station', airport: 'Airport', industry: 'Industry', port: 'Port' }
  let modal: HTMLDialogElement
  let el: HTMLCanvasElement
  let zoom = 1,
    dx = 0,
    dy = 0,
    k = 1
  let drag: [number, number] | undefined
  function paint() {
    const c = el.getContext('2d')
    if (!c) return
    const w = el.clientWidth,
      h = el.clientHeight,
      d = Math.min(devicePixelRatio, 2)
    el.width = w * d
    el.height = h * d
    k = Math.min(w / 900, h / 530) * zoom
    c.setTransform(k * d, 0, 0, k * d, (w / 2 - dx * k) * d, (h / 2 - dy * k) * d)
    draw(c, city, zoom)
  }
  function focus(i?: number) {
    target = i ?? 60
    zoom = i === undefined ? 1 : 3
    ;[dx, dy] = i === undefined ? [0, 0] : marker(city, i)
    paint()
  }
  function adjust(n: number) {
    zoom = Math.max(1, Math.min(5, zoom * n))
    if (zoom === 1) focus()
    else paint()
  }
  function start(e: PointerEvent) {
    el.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY]
  }
  function move(e: PointerEvent) {
    if (!drag || !k) return
    dx = Math.max(-410, Math.min(410, dx + (drag[0] - e.clientX) / k))
    dy = Math.max(-230, Math.min(230, dy + (drag[1] - e.clientY) / k))
    drag = [e.clientX, e.clientY]
    paint()
  }
  function keyboard(e: KeyboardEvent) {
    const delta: Record<string, number[]> = {
      ArrowLeft: [-40, 0],
      ArrowRight: [40, 0],
      ArrowUp: [0, -40],
      ArrowDown: [0, 40],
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
    const observer = new ResizeObserver(paint)
    observer.observe(el)
    return () => observer.disconnect()
  })
</script>

<dialog bind:this={modal} on:close={close} aria-label={entry.name}>
  <header>
    <strong>{entry.name}</strong><button on:click={() => modal.close()}
      >{fr ? 'Retour à la carte' : 'Back to map'} ×</button
    >
  </header>
  <p>
    {fr
      ? 'Simulation locale. Relief, rues et bâtiments imaginés.'
      : 'Local simulation. Terrain, streets and buildings are illustrative.'}
  </p>
  {#if Walk && walking}
    {#key room}{#await prepareSite(city.s.seed, room) then site}
        <svelte:component
          this={Walk}
          {room}
          {site}
          switchArena={(next) => (room = next)}
          {city}
          {target}
          {fr}
          back={() => (walking = false)}
        />
      {:catch}<p>{fr ? 'Rendu indisponible' : 'Rendering unavailable'}</p>{/await}{/key}{/if}
  <div hidden={walking}>
    <canvas
      bind:this={el}
      tabindex="0"
      aria-label={fr ? 'Plan urbain, flèches pour naviguer' : 'City plan, use arrows to pan'}
      on:keydown={keyboard}
      on:pointerdown={start}
      on:pointermove={move}
      on:lostpointercapture={() => (drag = undefined)}
    ></canvas>
    <footer>
      <button on:click={descend}>{fr ? 'Descendre dans la rue' : 'Street level'} ↓</button>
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
    background: #0a151d;
    color: #f0eee6;
    border: 1px solid #39515c;
    padding: 16px;
    border-radius: 16px;
    width: min(94vw, 1100px);
    max-height: 96svh;
  }
  dialog::backdrop {
    background: #02090dd9;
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
    height: min(58svh, 650px);
    touch-action: none;
    cursor: grab;
    background: radial-gradient(#20353e, #061016);
    margin: 10px 0;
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
