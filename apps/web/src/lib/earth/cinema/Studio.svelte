<script lang="ts">
  import { onMount } from 'svelte'
  import type { Atlas } from '../types'
  import type { Viewer } from '../viewer'
  import type { Bundle } from '../journey/bundle.server'
  import { timeline, type Options } from './shot'
  import { session, type Light } from './session'
  import { record, format, type Clip } from './capture'
  import Setup from './Setup.svelte'
  export let atlas: Atlas
  export let viewer: Viewer
  export let journey: Bundle
  const tr = (a: string, b: string) => (atlas.fr ? b : a)
  let settings: Options = {
    style: 'orbit',
    zoom: 6,
    duration: 15,
    hold: 0.4,
    rough: false,
    labels: false,
    journeys: true,
    coordinates: false,
  }
  let light: Light = 'day',
    speed = 1,
    ids: string[] = []
  let box: HTMLDetailsElement, active: ReturnType<typeof session> | undefined
  let stop: ReturnType<typeof record> | undefined, clip: Clip | undefined
  let playing = false,
    failed = false,
    ready = false,
    elapsed = 0,
    encoding = false,
    destroyed = false
  let pending = 0
  $: track = timeline(atlas, ids, settings)
  function release() {
    if (clip) URL.revokeObjectURL(clip.url)
    clip = undefined
  }
  function done(value?: Clip) {
    if (destroyed) {
      if (value) URL.revokeObjectURL(value.url)
      return
    }
    encoding = false
    failed = !value
    release()
    clip = value
  }
  function pause() {
    cancelAnimationFrame(pending)
    active?.pause()
    playing = false
    if (stop) {
      encoding = true
      stop()
      stop = undefined
    }
  }
  function end() {
    pause()
    active?.close()
    active = undefined
    elapsed = 0
  }
  function progress(t: number, finished: boolean) {
    elapsed = t
    if (finished) pause()
  }
  function run(capture: boolean) {
    if (!track) return
    failed = false
    if (elapsed >= settings.duration || capture) elapsed = 0
    active ??= session(atlas, viewer, light)
    viewer.direct(track(elapsed))
    playing = true
    const render = track
    pending = requestAnimationFrame(() => {
      try {
        if (capture) stop = record(viewer.canvas, done)
        active?.play(render, { duration: settings.duration, speed, start: elapsed }, progress)
      } catch {
        failed = true
        end()
      }
    })
  }
  function seek(t: number) {
    if (!track) return
    pause()
    active ??= session(atlas, viewer, light)
    elapsed = t
    viewer.direct(track(t))
  }
  function still() {
    viewer.canvas.toBlob((blob) => {
      if (!blob || destroyed) return
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'Hunter-Earth.png'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    })
  }
  onMount(() => {
    ready = !!format() && typeof viewer.canvas.captureStream === 'function'
    const hide = () => {
      if (document.hidden || box.closest('[hidden]') || !box.open) end()
    }
    const panel = box.closest('.panel')
    const observer = new MutationObserver(hide)
    if (panel) observer.observe(panel, { attributes: true, attributeFilter: ['hidden'] })
    document.addEventListener('visibilitychange', hide)
    box.addEventListener('toggle', hide)
    return () => {
      destroyed = true
      observer.disconnect()
      box.removeEventListener('toggle', hide)
      document.removeEventListener('visibilitychange', hide)
      end()
      release()
    }
  })
</script>

<details bind:this={box}>
  <summary>{tr('Cinema studio', 'Studio cinématique')}</summary>
  <p>
    {tr(
      'North up. Silent capture of the map canvas, without menus. Use a relief layer for lighting.',
      'Nord en haut. Capture silencieuse de la carte sans menus. Choisis un calque de relief pour l’éclairage.',
    )}
  </p>
  <fieldset disabled={!!active}>
    <Setup {atlas} {journey} bind:ids bind:settings bind:speed bind:light />
  </fieldset>
  <input
    aria-label={tr('Playhead', 'Tête de lecture')}
    type="range"
    min="0"
    max={settings.duration || 2}
    step=".05"
    value={elapsed}
    disabled={!track || !!stop}
    on:input={(e) => seek(e.currentTarget.valueAsNumber)}
  />
  <p>
    {elapsed.toFixed(1)} / {settings.duration} s · {viewer.canvas.width} × {viewer.canvas.height} px
  </p>
  <button disabled={!track} on:click={() => (playing ? pause() : run(false))}
    >{playing ? 'Pause' : tr('Preview', 'Aperçu')}</button
  >
  {#if active}<button on:click={end}>{tr('Return to editing', 'Retour au montage')}</button>
    <button on:click={still}>PNG</button>
    {#if viewer.canvas.requestFullscreen}<button
        on:click={() => viewer.canvas.requestFullscreen().catch(() => (failed = true))}
        >{tr('Full screen', 'Plein écran')}</button
      >{/if}
  {/if}
  {#if ready}
    <button disabled={!track || playing || encoding} on:click={() => run(true)}
      >{tr('Record video', 'Enregistrer la vidéo')}</button
    >
  {:else}<p>
      {tr(
        'Video capture unavailable in this browser.',
        'Capture vidéo indisponible sur ce navigateur.',
      )}
    </p>{/if}
  {#if clip}<a href={clip.url} download={'Hunter-Earth.' + clip.extension}
      >{tr('Save clip', 'Télécharger la vidéo')} · {clip.extension}</a
    >{/if}
  {#if failed}<p role="alert">
      {tr('Capture or fullscreen unavailable.', 'Capture ou plein écran indisponible.')}
    </p>{/if}
</details>

<style>
  summary {
    cursor: pointer;
  }
  details {
    margin: 0.65rem 0;
    font-size: 0.86rem;
  }
  fieldset {
    border: 0;
    padding: 0;
  }
  button {
    margin: 0.2rem;
  }
  input[type='range'] {
    width: 100%;
  }
  a {
    display: block;
    color: #89e3d6;
    margin: 0.5rem;
  }
</style>
