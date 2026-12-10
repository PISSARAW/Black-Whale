<script lang="ts">
  import { onMount } from 'svelte'
  import { createIslandAmbience, type IslandAmbience } from './audio/islandAmbience'
  import type { Footstep } from './footsteps'
  import type { IslandCue } from './interactionEffect'
  import type { Point } from './terrain'

  let {
    position,
    heading,
    playArea,
  }: {
    position: Point
    heading: number
    playArea: HTMLElement | undefined
  } = $props()

  const preference = 'explore-greed-island:ambience'
  const playKeys = [
    'z',
    'q',
    's',
    'd',
    'w',
    'a',
    'e',
    'arrowup',
    'arrowdown',
    'arrowleft',
    'arrowright',
  ]

  let context: AudioContext | undefined
  let mixer: IslandAmbience | undefined
  let resumeAttempt: Promise<void> | undefined
  let enabled = $state(false)
  let available = $state(true)
  let muted = false

  export function footstep(contact: Footstep) {
    mixer?.footstep(contact)
  }

  function cueClock(audio: AudioContext, target: IslandAmbience, cue: IslandCue) {
    const now = performance.now()
    const at = audio.currentTime + 0.026
    const stamp = audio.getOutputTimestamp?.()
    target.cue(cue, at)
    if (stamp?.performanceTime && stamp.contextTime !== undefined) {
      return Math.max(now, stamp.performanceTime + (at - stamp.contextTime) * 1000)
    }
    return now + (0.026 + (audio.outputLatency ?? audio.baseLatency ?? 0)) * 1000
  }

  export function playCue(cue: IslandCue, startVisual: (startsAt: number) => void) {
    engage()
    const target = mixer
    const audio = context
    if (!enabled || !target || !audio || document.hidden) {
      startVisual(performance.now())
      return
    }
    if (audio.state === 'running') {
      startVisual(cueClock(audio, target, cue))
      return
    }

    // Let a first gesture unlock audio, without ever making gameplay wait for it indefinitely.
    let waiting = true
    const timeout = window.setTimeout(() => {
      waiting = false
      startVisual(performance.now())
    }, 190)
    void resumeAttempt?.then(() => {
      if (!waiting) return
      window.clearTimeout(timeout)
      const audible = mixer === target && enabled && !document.hidden && audio.state === 'running'
      startVisual(audible ? cueClock(audio, target, cue) : performance.now())
    })
  }

  function initialize() {
    if (context) return context

    const Constructor =
      window.AudioContext ??
      (
        window as Window & {
          webkitAudioContext?: typeof AudioContext
        }
      ).webkitAudioContext
    if (!Constructor) {
      available = false
      return
    }

    let audio: AudioContext | undefined
    try {
      audio = new Constructor()
      mixer = createIslandAmbience(audio)
      context = audio
      return audio
    } catch {
      void audio?.close().catch(() => undefined)
      available = false
    }
  }

  function tick() {
    mixer?.update({ position, heading })
  }

  function syncVisibility() {
    const active = enabled && !document.hidden
    mixer?.setActive(active)
    const audio = context
    if (!active || !audio) return

    resumeAttempt = audio
      .resume()
      .then(tick)
      .catch(() => {
        if (context !== audio || audio.state === 'running') return
        enabled = false
        mixer?.setActive(false)
      })
  }

  function engage() {
    if (muted || enabled || !available || !initialize()) return
    enabled = true
    syncVisibility()
  }

  function engageByClick(event: MouseEvent) {
    if (event.isTrusted && event.target instanceof Node && playArea?.contains(event.target))
      engage()
  }

  function isPlayKey(event: KeyboardEvent) {
    return (
      event.isTrusted &&
      !event.repeat &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      playKeys.includes(event.key.toLowerCase())
    )
  }

  function engageByKey(event: KeyboardEvent) {
    if (isPlayKey(event)) engage()
  }

  function toggle() {
    muted = enabled
    try {
      localStorage.setItem(preference, muted ? 'off' : 'on')
    } catch {
      // The audio control also works when storage is disabled.
    }

    if (muted) {
      enabled = false
      mixer?.setActive(false)
    } else {
      engage()
    }
  }

  onMount(() => {
    try {
      muted = localStorage.getItem(preference) === 'off'
    } catch {
      muted = false
    }

    const ticker = window.setInterval(tick, 84)
    window.addEventListener('keydown', engageByKey)
    document.addEventListener('click', engageByClick)
    document.addEventListener('visibilitychange', syncVisibility)

    return () => {
      window.clearInterval(ticker)
      window.removeEventListener('keydown', engageByKey)
      document.removeEventListener('click', engageByClick)
      document.removeEventListener('visibilitychange', syncVisibility)
      const audio = context
      context = undefined
      mixer = undefined
      resumeAttempt = undefined
      void audio?.close().catch(() => undefined)
    }
  })
</script>

<button
  type="button"
  class="sound-toggle"
  disabled={!available}
  onclick={toggle}
  aria-label={available ? (enabled ? 'Couper le son' : 'Activer le son') : 'Son indisponible'}
>
  <span class="sound-icon" aria-hidden="true">{enabled ? '♪' : '♪̸'}</span>
  <span class="sound-label" aria-hidden="true"
    >{available ? (enabled ? 'Couper le son' : 'Activer le son') : 'Son indisponible'}</span
  >
</button>

<style>
  .sound-toggle {
    flex: none;
    min-height: 36px;
    padding: 5px 11px;
    border: 1px solid #e8d0a978;
    border-radius: 6px;
    background: #182323;
    color: #fff1d2;
    font-size: 0.76rem;
    cursor: pointer;
  }

  .sound-toggle:hover {
    border-color: var(--gold);
  }

  .sound-toggle:disabled {
    color: var(--muted);
    cursor: default;
  }
</style>
