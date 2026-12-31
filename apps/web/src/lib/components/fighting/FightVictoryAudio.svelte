<script lang="ts">
  import { onMount } from 'svelte'
  import { sharedAudioContext } from '@black-whale/scene-kit/audio/context'
  import { audioLevels, outputBus } from '@black-whale/scene-kit/audio/output'
  import { victoryTrack } from '$lib/fighting/audio/victoryTrack'
  import type { VictoryFrame } from '$lib/fighting/victory/playback'
  import type { FightAudioSettings } from '@black-whale/clash/audio/settings'

  export let frame: VictoryFrame | null
  export let settings: FightAudioSettings
  export let language: 'fr' | 'en' = 'fr'
  export let paused = false
  export let ducked = false
  let element: HTMLAudioElement
  let token = ''
  let trackLanguage = language
  let fallback = false
  let hidden = false
  let source: MediaElementAudioSourceNode | undefined
  let gain: GainNode | undefined
  let waiting = false

  $: if (element)
    synchronize(frame, paused || hidden, {
      audio: settings,
      master: $audioLevels.effects,
      ducked,
      locale: language,
    })

  onMount(() => {
    const visibility = () => {
      hidden = document.hidden
    }
    visibility()
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      element?.pause()
      source?.disconnect()
      gain?.disconnect()
    }
  })

  function load(current: VictoryFrame) {
    waiting = true
    element.src = victoryTrack(current, fallback, trackLanguage).url
    element.load()
  }

  function failed() {
    if (
      !frame?.active ||
      frame.token !== token ||
      fallback ||
      victoryTrack(frame, false, trackLanguage).url === victoryTrack(frame, true, trackLanguage).url
    )
      return
    fallback = true
    load(frame)
  }

  function connect() {
    const context = sharedAudioContext()
    const output = outputBus('effects')
    if (gain || !context || !output || context.state !== 'running') return
    gain = context.createGain()
    source = context.createMediaElementSource(element)
    source.connect(gain).connect(output)
    element.volume = 1
  }

  function level(audio: FightAudioSettings, master: number, trim: number) {
    if (!gain) {
      element.volume = Math.min(1, audio.cinematics * master * trim)
      return
    }
    gain.channelCount = audio.mono ? 1 : 2
    gain.channelCountMode = 'explicit'
    gain.gain.setTargetAtTime(audio.cinematics * trim, gain.context.currentTime, 0.025)
  }

  function synchronize(
    current: VictoryFrame | null,
    stopped: boolean,
    levels: { audio: FightAudioSettings; master: number; ducked: boolean; locale: 'fr' | 'en' },
  ) {
    const { audio, master } = levels
    if (!current?.active) {
      if (!current) token = ''
      element.pause()
      return
    }
    selectTrack(current, levels.locale)
    connect()
    element.muted = audio.muted
    level(
      audio,
      master,
      victoryTrack(current, fallback, trackLanguage).gain * (levels.ducked ? 0.3 : 1),
    )
    if (!shouldPlay(current.elapsed, stopped || audio.muted)) {
      element.pause()
      return
    }
    if (Math.abs(element.currentTime - current.elapsed) > 0.22)
      element.currentTime = current.elapsed
    if (element.paused) void element.play().catch(() => {})
  }

  function selectTrack(current: VictoryFrame, locale: 'fr' | 'en') {
    const localeChanged =
      (current.fighter === 'basho' || current.fighter === 'lynch') && locale !== trackLanguage
    if (current.token === token && !localeChanged) return
    token = current.token
    trackLanguage = locale
    fallback = false
    load(current)
  }

  function shouldPlay(elapsed: number, stopped: boolean) {
    return !waiting && !stopped && elapsed > 0 && elapsed < element.duration
  }

  function loaded() {
    waiting = false
    synchronize(frame, paused || hidden, {
      audio: settings,
      master: $audioLevels.effects,
      ducked,
      locale: language,
    })
  }
</script>

<audio bind:this={element} preload="none" onloadedmetadata={loaded} onerror={failed}></audio>
