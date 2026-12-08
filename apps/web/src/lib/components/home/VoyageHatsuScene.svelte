<script lang="ts">
  import { base } from '$app/paths'
  import { onMount } from 'svelte'
  import { locale } from '$lib/i18n'
  import { voyageCopy } from './voyageCopy'
  import VoyageStrike from './VoyageStrike.svelte'
  import {
    drawVoyageReaction,
    voyageTether,
    type VoyageSubject,
    type VoyageReaction,
    type VoyageTrack,
  } from './voyageReactions'

  let {
    name,
    color,
    reaction,
    subject,
  }: { name: string; color: string; reaction: VoyageReaction; subject: VoyageSubject } = $props()

  const media = $derived(`${base}/voyage/la-traversee-hatsu${subject === 'ship' ? '-navire' : ''}`)
  let player: HTMLVideoElement
  let canvas: HTMLCanvasElement
  let track = $state.raw<VoyageTrack>()
  let time = $state(0)
  let paused = $state(true)
  let failed = $state(false)
  let castTime = $state<number | null>(null)
  const copy = $derived(voyageCopy[$locale])
  const frame = $derived(
    track?.frames[Math.floor(Math.min(track.frames.length - 1, time * track.fps + 0.0001))],
  )
  const target = $derived(frame?.at(-1))
  const targetOnscreen = $derived(
    Boolean(target?.[2] && target[0] > 28 && target[0] < 1252 && target[1] > 28 && target[1] < 692),
  )
  const age = $derived(castTime === null ? 0 : Math.max(0, time - castTime))
  const tether = $derived(frame ? voyageTether(frame, Math.min(1, age / 0.34)) : '')

  $effect(() => {
    if (canvas && target && castTime !== null) {
      drawVoyageReaction(canvas, player, { target, subject, reaction, age })
    } else {
      canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
    }
  })

  function cast() {
    castTime = player.currentTime
    if (reaction === 'scan') player.playbackRate = 0.6
    if (reaction === 'resonance') player.volume = 0.38
    void player.play().catch(() => {})
  }

  function replay() {
    castTime = null
    player.currentTime = 0
    player.playbackRate = 1
    player.volume = 1
    time = 0
    void player.play().catch(() => {})
  }

  function toggle() {
    if (player.paused) void player.play().catch(() => {})
    else player.pause()
  }

  onMount(() => {
    const request = new AbortController()
    void fetch(`${media}.json`, { signal: request.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status))
        track = (await response.json()) as VoyageTrack
      })
      .catch(() => {
        if (!request.signal.aborted) failed = true
      })

    let update: number
    if (typeof player.requestVideoFrameCallback === 'function') {
      function sync(_: number, frame: { mediaTime: number }) {
        time = frame.mediaTime
        update = player.requestVideoFrameCallback(sync)
      }
      update = player.requestVideoFrameCallback(sync)
    }
    return () => {
      request.abort()
      if (update !== undefined) player.cancelVideoFrameCallback(update)
    }
  })
</script>

<p class="instructions">{copy.instructions}</p>
<div class="stage">
  <!-- The controls below operate a dialogue-free clip. -->
  <!-- svelte-ignore a11y_media_has_caption -->
  <video
    bind:this={player}
    bind:paused
    src={`${media}.mp4`}
    playsinline
    preload="auto"
    ontimeupdate={() => {
      if (typeof player.requestVideoFrameCallback !== 'function') time = player.currentTime
    }}
    onerror={() => (failed = true)}
  ></video>
  <canvas bind:this={canvas} width="1280" height="720" aria-hidden="true"></canvas>
  {#if castTime !== null && target}
    <VoyageStrike {target} {color} {reaction} {tether} {age} />
  {/if}
  {#if target && targetOnscreen && castTime === null}
    <button
      class="target"
      style:left={`${(target[0] / 1280) * 100}%`}
      style:top={`${(target[1] / 720) * 100}%`}
      type="button"
      aria-label={copy.cast(name)}
      onclick={cast}><span aria-hidden="true"></span></button
    >
  {/if}
</div>

<div class="controls" role="group" aria-label={copy.controls}>
  <button
    class="cast"
    type="button"
    disabled={!targetOnscreen || castTime !== null || failed}
    onclick={cast}>{copy.cast(name)}</button
  >
  <button type="button" disabled={failed} onclick={toggle}>{paused ? copy.play : copy.pause}</button
  >
  <button type="button" disabled={failed} onclick={replay}>{copy.replay}</button>
</div>
{#if failed}
  <p role="status">{copy.unavailable}</p>
{:else if castTime !== null}
  <p class="feedback" role="status">{copy.reactions[reaction]}</p>
{/if}

<style>
  .instructions,
  .feedback {
    margin: 0.65rem 0;
    color: var(--text-secondary);
    font-size: 0.875rem;
  }
  .stage {
    position: relative;
    aspect-ratio: 16 / 9;
    background: #070d15;
    overflow: hidden;
  }
  video,
  canvas {
    pointer-events: none;
  }
  .target {
    position: absolute;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    transform: translate(-50%, -50%);
    border: 0;
    border-radius: 50%;
    background: transparent;
    cursor: crosshair;
  }
  .target span {
    display: block;
    width: 24px;
    height: 24px;
    border: 1px solid #ffc7ed;
    border-radius: 50%;
    box-shadow:
      0 0 7px #fc73be,
      inset 0 0 7px #fc73be;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    margin-top: 0.8rem;
  }
  .controls button {
    min-height: 44px;
    padding: 0.45rem 0.75rem;
    border: 1px solid var(--line-default);
    background: var(--surface-void);
    color: var(--text-primary);
    font: inherit;
    cursor: pointer;
  }
  button.cast {
    color: #ffceef;
    border-color: #b982a7;
  }
  button:disabled {
    opacity: 0.54;
    cursor: default;
  }
</style>
