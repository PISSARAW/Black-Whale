<script lang="ts">
  import { frameInterval } from '../budget'
  import { SvelteSet } from 'svelte/reactivity'
  import { onMount } from 'svelte'
  import { WalkingCamera, easeWalkingGround } from '../../walking/camera'
  import type { City } from '../urban/city'
  import { local, node } from './metres'
  import { arrive, descent } from './arrival'
  import { streetscape, contains } from './doors'
  import { move } from './move'
  import { traffic } from './traffic'
  import { district, activity } from './scene'
  import { renderStreet } from './render'
  import { ambience } from './ambience'
  import { originalView } from './originalView'
  import type { SiteBuilder } from './shared'
  export let site: SiteBuilder | undefined
  export let room: string
  export let switchArena: (next: string) => void
  export let city: City
  export let target: number
  export let fr: boolean
  export let back: () => void
  const arena = [44, 45, 46].includes(city.s.seed)
  const island = city.s.seed >= 14 && city.s.seed <= 18
  const inRing = room === 'ring' || (!room && city.s.seed === 45)
  let look = 0
  const homes = local(city),
    v = arrive(homes, node(target)),
    space = streetscape(homes, city.s.maritime)
  const agents = traffic(city),
    camera = new WalkingCamera()
  const keys = new SvelteSet<string>()
  let canvas: HTMLCanvasElement,
    inside = false,
    rain = false,
    run = false,
    failed = false
  let audio: ReturnType<typeof ambience> | undefined
  let height = 0,
    metres = 0
  function sound() {
    if (audio) {
      audio.stop()
      audio = undefined
    } else audio = ambience()
  }
  $: audio?.set(rain, inside)
  function key(e: KeyboardEvent, down: boolean) {
    if (
      ![
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'w',
        's',
        'a',
        'd',
        'z',
        'q',
        'Shift',
      ].includes(e.key)
    )
      return
    e.preventDefault()
    if (down) keys.add(e.key)
    else keys.delete(e.key)
  }
  function held(...names: string[]) {
    return Number(names.some((k) => keys.has(k)))
  }
  function step(dt: number, seconds: number, calm: boolean) {
    const old = { ...v }
    move(space, v, {
      dt,
      run: run || keys.has('Shift'),
      forward: held('ArrowUp', 'w', 'z') - held('ArrowDown', 's'),
      turn: held('ArrowLeft', 'a', 'q') - held('ArrowRight', 'd'),
    })
    const head = camera.update({
      covered: [v.x - old.x, v.z - old.z],
      walked: v.walked,
      yaw: v.yaw,
      amplitude: 1,
      speedScale: 1,
      seconds,
      delta: dt,
      enabled: !calm,
    })
    height = easeWalkingGround(height, space.floor(v), dt)
    inside = site ? inRing : homes.some((h) => contains(h.box, v))
    metres = Math.floor(v.walked)
    const rise = site ? 0 : descent(seconds, calm)
    return {
      ...v,
      height: 1.65 + height + head.bob.rise + head.breath + rise,
      pitch: look + Math.atan(rise / 14),
      roll: head.bob.roll,
      rain,
    }
  }
  onMount(() => {
    let view: ReturnType<typeof renderStreet>
    try {
      const original = site && originalView(canvas, city.s.seed, { late: false, v, space, site })
      if (original) height = space.floor(v)
      look = original?.look ?? 0
      view = original ?? renderStreet(canvas, district(city, homes))
    } catch {
      failed = true
      return
    }
    let raf = 0,
      last = performance.now(),
      seconds = 0
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const interval = frameInterval(navigator.hardwareConcurrency, innerWidth)
    function frame(now: number) {
      if (document.hidden || now - last < interval - 1) {
        raf = requestAnimationFrame(frame)
        return
      }
      const dt = Math.max(0, Math.min(0.08, (now - last) / 1000))
      seconds += dt
      last = now
      view.paint(step(dt, seconds, calm), site ? [] : activity(agents(calm ? 0 : seconds)))
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      view.destroy()
      audio?.stop()
    }
  })
</script>

<svelte:window
  on:keydown={(e) => key(e, true)}
  on:keyup={(e) => key(e, false)}
  on:blur={() => keys.clear()}
/>
<div class="street">
  <canvas bind:this={canvas} aria-label={fr ? 'Marche en ville' : 'Street walk'}></canvas>
  <small
    >{inside
      ? fr
        ? 'Intérieur'
        : 'Indoors'
      : island
        ? fr
          ? 'Au sol'
          : 'On foot'
        : fr
          ? 'Rue'
          : 'Street'} · {metres} m</small
  >
</div>
{#if failed}<p>{fr ? 'Rendu indisponible' : 'Rendering unavailable'}</p>{/if}
<footer>
  <button on:click={back}>{fr ? 'Plan urbain' : 'City plan'}</button>
  {#if site && arena}
    <button on:click={() => switchArena(inRing ? 'outside' : 'ring')}>
      {inRing ? (fr ? 'Voir la tour' : 'View tower') : fr ? 'Entrer dans l’arène' : 'Enter arena'}
    </button>
  {/if}
  {#each ['Left', 'Up', 'Down', 'Right'] as axis, i (axis)}
    <button
      aria-label={['←', '↑', '↓', '→'][i]}
      on:pointerdown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        keys.add('Arrow' + axis)
      }}
      on:lostpointercapture={() => keys.delete('Arrow' + axis)}>{['←', '↑', '↓', '→'][i]}</button
    >
  {/each}
  <button aria-pressed={run} on:click={() => (run = !run)}>{fr ? 'Courir' : 'Sprint'}</button>
  <button aria-pressed={rain} on:click={() => (rain = !rain)}>{fr ? 'Brume' : 'Mist'}</button>
  <button aria-pressed={!!audio} on:click={sound}>{fr ? 'Son' : 'Sound'}</button>
</footer>
<p>
  {fr
    ? 'Flèches pour marcher et tourner. Maj pour courir. Avance dans l’ouverture pour entrer.'
    : 'Arrows to walk and turn. Shift to run. Walk through the doorway to enter.'}
</p>

<style>
  .street {
    position: relative;
  }
  canvas {
    width: 100%;
    height: 53vh;
    height: min(53svh, 600px);
    display: block;
    border-radius: 10px;
  }
  small {
    position: absolute;
    top: 10px;
    left: 10px;
    background: #102129dc;
    padding: 8px;
    color: white;
    border-radius: 8px;
  }
  footer {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 8px;
  }
  button {
    color: #f2e5b7;
    background: #162933;
    border: 1px solid #38505c;
    padding: 10px;
    min-width: 44px;
    min-height: 44px;
    border-radius: 8px;
    touch-action: none;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    border-color: #edc56e;
  }
  p {
    font-size: 13px;
    color: #b1bfbe;
  }
</style>
