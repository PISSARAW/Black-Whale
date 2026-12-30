<script lang="ts">
  import { onMount } from 'svelte'
  import { stretch, type Cast } from './catalogue'
  let {
    stage,
    deck,
    mobile,
    single,
    cast = $bindable(),
  }: {
    stage: HTMLElement
    deck: HTMLElement
    mobile: boolean
    single: boolean
    cast: Cast
  } = $props()
  let path = $state(''),
    x = $state(0),
    y = $state(0)
  let handle: SVGSVGElement
  let drag: { id: number; x: number; y: number; initial: number } | undefined
  let bend = 0,
    velocity = 0,
    frame = 0,
    last = 0,
    followUntil = 0
  let reduce = false
  function box(scope: HTMLElement, selector: string) {
    return scope.querySelector(selector)?.getBoundingClientRect()
  }
  function place() {
    const fighter = box(deck, '.fighter')
    const origin = stage.getBoundingClientRect()
    const panel = box(deck, '.archive-list')
    const row = box(deck, '.chosen')
    const anchor = mobile ? box(stage, '[data-anchor="catalogue"]') : box(deck, '.reopen')
    if (!fighter || !fighter.width) return
    const endX = fighter.left - origin.left + 1,
      endY = fighter.top - origin.top + fighter.height * 0.334
    const sag = (7 - cast.metres) * 3
    if ((mobile || single) && anchor) {
      x = anchor.left - origin.left + anchor.width * 0.3
      y = anchor.bottom - origin.top
      const gutter = Math.max(2, endX - 22)
      path =
        'M' +
        x +
        ' ' +
        y +
        ' C' +
        (gutter + bend * 0.55) +
        ' ' +
        (y + 22 + sag) +
        ' ' +
        (gutter - 12 + bend * 0.55) +
        ' ' +
        (endY - 15 + bend) +
        ' ' +
        endX +
        ' ' +
        endY
    } else if (panel && row) {
      x = panel.right - origin.left - 1
      y = row.top + row.height / 2 - origin.top
      const width = endX - x
      const curl = Math.min(width * 0.2, 36) - sag - bend
      path =
        'M' +
        x +
        ' ' +
        y +
        ' C' +
        (x + width * 0.34) +
        ' ' +
        (y - curl) +
        ' ' +
        (endX - width * 0.3) +
        ' ' +
        (endY - curl * 0.85) +
        ' ' +
        endX +
        ' ' +
        endY
    }
  }
  function update(t: number) {
    const dt = Math.min(0.025, (t - last) / 1000 || 0.016)
    last = t
    if (!drag) {
      velocity += (-230 * bend - 17 * velocity) * dt
      bend += velocity * dt
      if (reduce || Math.abs(bend) + Math.abs(velocity) < 0.15) {
        bend = 0
        velocity = 0
      }
    }
    place()
    frame = (!drag && bend !== 0) || t < followUntil ? requestAnimationFrame(update) : 0
  }
  function follow() {
    followUntil = performance.now() + (reduce ? 32 : 480)
    if (!frame) frame = requestAnimationFrame(update)
  }
  onMount(() => {
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const observer = new ResizeObserver(place)
    for (const node of [
      stage,
      deck,
      ...deck.querySelectorAll('.archive-list,.power-detail,.fighter,.chosen'),
    ])
      observer.observe(node)
    stage.addEventListener('scroll', place, true)
    place()
    return () => {
      stage.removeEventListener('scroll', place, true)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  })
  $effect(() => {
    // The anchors can move without resizing while the two panels retract.
    if (handle && cast.metres && stage && deck) {
      void mobile
      void single
      void cast.contracted
      follow()
    }
  })
  function grab(e: PointerEvent) {
    if (e.button !== 0 || drag) return
    e.preventDefault()
    handle.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, initial: cast.metres }
    velocity = 0
  }
  function move(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    bend = Math.max(-140, Math.min(140, dy * 1.22))
    cast.metres = stretch(drag.initial + Math.hypot(dx, dy) / 36)
    place()
  }
  function drop(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return
    if (e.type === 'pointerup' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) {
      cast.contracted = !cast.contracted
      cast.metres = cast.contracted ? 3 : 7
    } else cast.metres = drag.initial
    drag = undefined
    follow()
  }
</script>

<svg
  class="gum-line"
  aria-hidden="true"
  bind:this={handle}
  onpointermove={move}
  onpointerup={drop}
  onpointercancel={drop}
  onlostpointercapture={drop}
>
  {#if path}
    <path d={path} stroke="#8d2b5b" stroke-opacity=".23" stroke-width="5" />
    <path d={path} stroke="#e378aa" stroke-width="3.3" />
    <path d={path} stroke="#ffcee5" stroke-width="1" transform="translate(0,-.8)" />
    <circle cx={x} cy={y} r="5" fill="#ec91bc" stroke="#ffe2ed" stroke-width="1.2" />
    <path
      role="presentation"
      class="thread"
      d={path}
      stroke="transparent"
      stroke-width="32"
      onpointerdown={grab}
    />
  {/if}
</svg>

<style>
  .gum-line {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 3;
    pointer-events: none;
    fill: none;
    stroke-linecap: round;
    overflow: hidden;
  }
  .thread {
    pointer-events: stroke;
    cursor: grab;
    touch-action: none;
  }
  .thread:active {
    cursor: grabbing;
  }
</style>
