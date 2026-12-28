<script lang="ts">
  import { onMount } from 'svelte'
  import type { Moment } from '../history/chronicle.server'
  import type { Viewer } from '../viewer'
  import type { Atlas } from '../types'
  import { frame } from './frame'
  import { sequence, step } from './order'
  export let atlas: Atlas
  export let viewer: Viewer | undefined
  export let rows: Moment[]
  export let index: number
  export let timed: boolean
  let enabled = false,
    playing = false,
    follow = false,
    delay = 3500,
    ready = false
  let root: HTMLDivElement
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  $: order = sequence(rows, timed)
  $: scene = frame(atlas, rows[index]!)
  $: if (ready && viewer) {
    viewer.synchronize(enabled ? scene : undefined)
    if (enabled && follow && scene.target) viewer.track(scene.target, scene.overlay?.route ? 9 : 6)
  }
  function play() {
    if (!playing) {
      enabled = true
      if (step(order, index, 1) === undefined) index = order[0] ?? index
    }
    playing = !playing
  }
  function stop() {
    playing = false
    enabled = false
  }
  function schedule(wait: number, current: number, list: number[]) {
    const id = window.setTimeout(() => {
      if (document.hidden || root.closest('[hidden]')) return stop()
      const next = step(list, current, 1)
      if (next === undefined) playing = false
      else index = next
    }, wait)
    return () => clearTimeout(id)
  }
  type Request = { active: boolean; wait: number; current: number; list: number[] }
  function playback(_node: HTMLElement, initial: Request) {
    let clear: (() => void) | undefined
    function update(request: Request) {
      clear?.()
      clear = request.active ? schedule(request.wait, request.current, request.list) : undefined
    }
    update(initial)
    return {
      update,
      destroy() {
        clear?.()
      },
    }
  }
  onMount(() => {
    ready = true
    const hide = () => {
      if (document.hidden || root.closest('[hidden]')) stop()
    }
    const observer = new MutationObserver(hide)
    const panel = root.closest('.panel')
    if (panel) observer.observe(panel, { attributes: true, attributeFilter: ['hidden'] })
    document.addEventListener('visibilitychange', hide)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', hide)
      if (enabled) viewer?.synchronize()
    }
  })
</script>

<div
  bind:this={root}
  use:playback={{ active: ready && playing, wait: delay, current: index, list: order }}
>
  <button disabled={order.length < 2} on:click={play}
    >{playing ? 'Pause' : tr('Play scenes', 'Lire les scènes')}</button
  >
  <select aria-label={tr('Seconds per scene', 'Secondes par scène')} bind:value={delay}>
    {#each [1500, 3500, 7000] as speed (speed)}<option value={speed}>{speed / 1000} s</option
      >{/each}
  </select>
  {#if viewer}
    <button aria-pressed={enabled} on:click={() => (enabled ? stop() : (enabled = true))}
      >{tr('Sync globe', 'Synchroniser le globe')}</button
    >
    <label
      ><input type="checkbox" bind:checked={follow} disabled={!enabled} />{tr(
        'Follow camera',
        'Suivre avec la caméra',
      )}</label
    >
  {/if}
  {#if enabled && viewer}
    <p role="status">
      {scene.target
        ? tr('Location synchronized', 'Position synchronisée')
        : tr('No known position', 'Position inconnue')}{#if scene.hours != null}
        · {tr(
          'Simulated light at the start of the time range',
          'Lumière simulée au début de la plage horaire',
        )}{/if}
    </p>
  {/if}
</div>

<style>
  button,
  select {
    margin: 0.2rem;
    padding: 0.45rem;
    background: #102129;
    color: #f2e7ca;
    border: 1px solid #38505c;
    border-radius: 8px;
  }
  button[aria-pressed='true'] {
    border-color: #edcd87;
  }
  label {
    display: block;
  }
  button {
    cursor: pointer;
  }
  p {
    font-size: 0.84rem;
  }
</style>
