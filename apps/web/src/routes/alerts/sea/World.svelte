<script lang="ts">
  import { onMount } from 'svelte'
  import type { Deck } from '../watch'
  import type { Frame, start, Shot } from './scene'
  let {
    decks,
    shot,
    choose,
    fail,
    ready,
    picture = $bindable(),
    fr,
  }: {
    decks: Deck[]
    shot: Shot
    choose: (n: number) => void
    fail: () => void
    ready: () => void
    picture: Frame | undefined
    fr: boolean
  } = $props()
  let canvas: HTMLCanvasElement
  let engine = $state.raw<ReturnType<typeof start>>()
  export function zoom(factor: number) {
    engine?.scale(factor)
  }
  export function reset() {
    engine?.home()
  }
  $effect(() => engine?.update(shot))
  onMount(() => {
    let cancelled = false
    canvas.addEventListener('webglcontextlost', fail)
    void import('./scene')
      .then(({ start }) => {
        if (cancelled) return
        engine = start(canvas, decks, {
          choose,
          project: (frame) => {
            picture = frame
            ready()
          },
        })
      })
      .catch((e) => {
        if (!cancelled) {
          console.warn('Hunter Alerts', e)
          fail()
        }
      })
    return () => {
      cancelled = true
      canvas.removeEventListener('webglcontextlost', fail)
      engine?.dispose()
    }
  })
</script>

<canvas
  bind:this={canvas}
  inert={shot.paused}
  tabindex="0"
  aria-label={fr
    ? 'Black Whale 3D · Fais glisser pour tourner, défile pour zoomer'
    : '3D Black Whale · Drag to orbit, scroll to zoom'}
></canvas>
