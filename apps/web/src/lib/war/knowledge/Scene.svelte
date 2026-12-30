<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { placeLabels } from './room/labels'
  import { link } from '$lib/i18n'
  import type { Inquiry } from './inquiry.svelte'
  import type { Pin, theatre } from './room/theatre'
  import { stage, type Part } from './setting'
  import Icon from '../desk/Icon.svelte'
  import Face from './Face.svelte'
  let { book }: { book: Inquiry } = $props()
  const fr = $derived(book.fr)
  const set = $derived(stage(book.current, book.window, book.fr))
  let canvas: HTMLCanvasElement
  let engine = $state.raw<ReturnType<typeof theatre>>()
  let pins = $state.raw<Pin[]>([])
  let ready = $state(false),
    width = $state(0),
    height = $state(0),
    angle = $state(0.396),
    elevation = $state(0.407),
    scale = $state(1)
  let origin: { x: number; y: number; azimuth: number; tilt: number } | undefined
  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
  function begin(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    origin = { x: e.clientX, y: e.clientY, azimuth: angle, tilt: elevation }
    canvas.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!origin) return
    angle = clamp(origin.azimuth + (origin.x - e.clientX) * 0.006, -0.17, 1.29)
    elevation = clamp(origin.tilt + (e.clientY - origin.y) * 0.005, 0.183, 1.02)
  }
  function reset() {
    angle = 0.396
    scale = 1
    elevation = 0.407
  }
  function choose(w: Part) {
    if (!w.entry || w.id === book.person?.id) return book.inspect(book.current)
    if (!book.filtered.includes(w.entry)) return book.inspect(w.entry, 'source')
    book.jump(w.entry)
  }
  onMount(() => {
    let active = true
    function load() {
      void import('./room/theatre')
        .then((mod) => {
          if (active) engine = mod.theatre(canvas)
        })
        .catch(() => {
          ready = false
        })
    }
    function loss(e: Event) {
      e.preventDefault()
      ready = false
      engine?.release()
      engine = undefined
    }
    const element = canvas
    element.addEventListener('webglcontextlost', loss)
    element.addEventListener('webglcontextrestored', load)
    load()
    return () => {
      active = false
      element.removeEventListener('webglcontextlost', loss)
      element.removeEventListener('webglcontextrestored', load)
      engine?.release()
    }
  })
  $effect(() => {
    const subject = set,
      view = { angle, elevation, scale },
      renderer = engine
    if (!renderer || !width || !height) return
    const frame = requestAnimationFrame(() => {
      try {
        const next = renderer.show(subject, view)
        pins = next
        ready = true
        void tick().then(() => {
          if (canvas?.isConnected && pins === next) placeLabels(canvas)
        })
      } catch {
        ready = false
      }
    })
    return () => cancelAnimationFrame(frame)
  })
</script>

<div class="kw-scene" class:reconstructed={ready}>
  <div class="kw-place">
    {#if book.current.chapter >= 358}
      <a href={$link('/ship?eventId=' + book.current.eventId)}
        >{set.location.name}<Icon name="out" size={14} /></a
      >
    {:else}
      <span>{set.location.name}</span>
    {/if}
    <small>{fr ? 'Reconstitution' : 'Reconstruction'}</small>
  </div>
  <div class="kw-model" class:shown={ready}>
    {#if !ready}
      <img
        class="kw-fallback"
        src={'/photos/timeline/' + set.location.picture + '.webp'}
        alt={set.location.name}
      />
      <div class="kw-standins">
        {#each set.cast as w (w.id)}
          <button onclick={() => choose(w)}><Face person={w.person} /><span>{w.name}</span></button>
        {/each}
      </div>
    {/if}
    <canvas
      aria-hidden="true"
      bind:this={canvas}
      bind:clientWidth={width}
      bind:clientHeight={height}
      onpointerdown={begin}
      onpointermove={move}
      onlostpointercapture={() => (origin = undefined)}
      onpointerup={() => (origin = undefined)}
    ></canvas>
    {#if !set.cast.length && book.person}
      <button class="kw-collective" onclick={() => book.inspect(book.current, 'source')}
        ><Face person={book.person} /><span>{book.person.name}</span></button
      >
    {/if}
    {#if ready}
      {#each pins as pin (pin.actor.id)}
        {@const selected = pin.actor.id === book.person?.id}
        <button
          class="kw-name"
          class:current={selected}
          style:left={pin.x + '%'}
          style:top={pin.y + '%'}
          onclick={() => choose(pin.actor)}
          aria-label={(selected || !pin.actor.entry
            ? fr
              ? 'Qui le sait ? '
              : 'Who knows? '
            : fr
              ? 'Point de vue de '
              : 'Viewpoint of ') + pin.actor.name}
        >
          {pin.actor.name}
        </button>
        <button
          class="kw-body"
          tabindex="-1"
          aria-hidden="true"
          style:left={pin.x + '%'}
          style:top={pin.y + '%'}
          style:height={pin.feet - pin.y + '%'}
          onclick={() => choose(pin.actor)}
        ></button>
      {/each}
    {/if}
  </div>
  {#if ready}
    <div class="kw-lens">
      <button
        aria-label={fr ? 'Tourner la scène' : 'Rotate scene'}
        onclick={() => (angle = angle > 0.81 ? 0.08 : angle + 0.32)}
        ><Icon name="rotate" size={19} /></button
      >
      <button aria-label={fr ? 'Recentrer' : 'Recenter'} onclick={reset}
        ><Icon name="centre" size={17} /></button
      >
      <button
        aria-label={fr ? 'Réduire' : 'Zoom out'}
        disabled={scale <= 0.75}
        onclick={() => (scale = Math.max(0.75, scale - 0.15))}
        ><Icon name="minus" size={16} /></button
      >
      <button class="kw-ratio" onclick={reset}>{Math.round(scale * 100)}%</button>
      <button
        aria-label={fr ? 'Agrandir' : 'Zoom in'}
        disabled={scale >= 1.8}
        onclick={() => (scale = Math.min(1.8, scale + 0.15))}><Icon name="plus" size={16} /></button
      >
    </div>
  {/if}
</div>
