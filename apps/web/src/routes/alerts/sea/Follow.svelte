<script lang="ts">
  import { untrack } from 'svelte'
  import SceneView from '$lib/war/movements/SceneView.svelte'
  import { playClock, walkBetween } from '$lib/war/movements/travel'
  import type { Stage, Projection, View } from '$lib/war/movements/scene/scene'
  import type { Atlas, Stop } from '$lib/war/movements/model'
  import Icon from '../../community/Icon.svelte'
  let {
    atlas,
    fr,
    current,
    seek,
    paused,
    exit,
  }: {
    atlas: Atlas
    fr: boolean
    current: Stop
    seek: (s: Stop) => void
    paused: boolean
    exit: () => void
  } = $props()
  const trail = $derived(atlas.hits.filter((s) => s.id === current.id && s.pin))
  const index = $derived(trail.indexOf(current))
  const before = $derived(trail[index - 1])
  const after = $derived(trail[index + 1])
  const leg = $derived(walkBetween(current, after))
  const deck = $derived(current.pin!.deck)
  const route = $derived(trail.filter((s) => s.pin?.deck === deck))
  const color = '#f4cf77'
  const stage: Stage = $derived({
    plan: atlas.plans[deck],
    current,
    leg,
    color,
    pins: [],
    points: route.flatMap((s) => [s.pin!, ...s.via]),
    tracks: route.filter((s) => s.via.length).map((s) => ({ via: s.via, tint: color })),
  })
  let projection = $state.raw<Projection>()
  let view = $state.raw<View>({ mode: 'stop', detail: true, yaw: 0, pitch: 0.42, zoom: 1 })
  let w = $state(0),
    h = $state(0),
    progress = $state(0),
    playing = $state(false)
  const incoming = $derived(walkBetween(before, current))
  function play() {
    if (playing) {
      playing = false
      return
    }
    if (!leg.length && incoming.length) jump(before)
    if (progress === 1) progress = 0
    view = { ...view, mode: 'stop', yaw: 0, zoom: 1 }
    playing = true
  }
  export function jump(s: Stop) {
    playing = false
    progress = 0
    seek(s)
  }
  $effect(() => {
    if (!playing || paused) return
    const dest = after
    return playClock(
      { duration: leg.duration, speed: 1.75, progress: untrack(() => progress) },
      (v) => {
        progress = v
        if (v === 1 && dest) jump(dest)
      },
    )
  })
  const playLabel = $derived(playing ? 'Pause' : fr ? 'Lire le trajet' : 'Play route')
</script>

<div class="observation" bind:clientWidth={w} bind:clientHeight={h}>
  <SceneView
    {fr}
    {stage}
    viewport={{ w, h, inset: 0, top: 60, bottom: 40 }}
    bind:view
    bind:projection
    {progress}
    playing={playing && !paused}
    failed={exit}
  />
  {#if !projection}<span class="waiting" role="status"
      >{fr ? 'Ouverture du lieu…' : 'Opening location…'}</span
    >{/if}
  <div class="track-tools">
    <button onclick={exit} title={fr ? 'Revenir au plan' : 'Back to plan'}
      ><Icon name="map" />{fr ? 'Plan' : 'Map'}</button
    >
    <button
      disabled={!before}
      aria-label={fr ? 'Étape précédente' : 'Previous stop'}
      onclick={() => jump(before)}><span>←</span></button
    >
    <span>{index + 1} / {trail.length}</span>
    <button
      disabled={!after}
      aria-label={fr ? 'Étape suivante' : 'Next stop'}
      onclick={() => jump(after)}>→</button
    >
    {#if leg.length || incoming.length}<button
        class="play-leg"
        aria-label={playLabel}
        onclick={play}
        >{#if playing}Ⅱ{:else}<Icon name="play" size={16} />{/if}{playLabel}</button
      >{/if}
  </div>
  {#if leg.length}
    <input
      class="seek"
      aria-label={fr ? 'Trajet reconstitué' : 'Reconstructed route'}
      type="range"
      min="0"
      max="1"
      step=".001"
      bind:value={progress}
      oninput={() => (playing = false)}
    />
  {/if}
</div>
