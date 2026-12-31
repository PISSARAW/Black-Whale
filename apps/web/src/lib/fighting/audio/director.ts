import { createMelodyVoices } from '@black-whale/clash/audio/melody'
import { createBonolenovVoices } from './bonolenov'
import { NEN_PRESENTATION } from '@black-whale/nen-engine'
import { sharedAudioContext } from '@black-whale/scene-kit/audio/context'
import type { ArcadeFighter, FightSide, FightState } from '@black-whale/clash/types'
import { saiyuAudioEnabled } from '@black-whale/clash/saiyuSenses'
import {
  activeSoundNen,
  fightSoundEvents,
  newSoundRound,
  type FightSoundEvent,
} from '@black-whale/clash/audio/events'
import { createClashMusic, stageMusicUrl } from './clashMusic'
import {
  continuousVoice,
  createFightMix,
  type ContinuousVoice,
  type FightMix,
} from '@black-whale/clash/audio/mixer'
import { createBoardVoice, playCombatVoice } from './combatDialogue'
import type { VoiceLocale } from './speechSamples'
import { playFightSound } from './play'
import { FIGHTER_SOUNDS } from './profiles'
import { combatPressure } from '@black-whale/clash/audio/stages'

import type { CombatVoiceStyle, FightAudioSettings } from '@black-whale/clash/audio/settings'
export { DEFAULT_FIGHT_AUDIO, type FightAudioSettings } from '@black-whale/clash/audio/settings'

export interface FightAudioDirector {
  update: (
    state: FightState,
    options: {
      paused: boolean
      settings: FightAudioSettings
      viewer?: FightSide
      seek?: number
      locale?: VoiceLocale
      cinematic?: boolean
    },
  ) => void
  dispose: () => void
}

interface AuraVoices {
  hum: ContinuousVoice
  beating: ContinuousVoice
  air: ContinuousVoice
}

function auraVoices(mix: FightMix): AuraVoices {
  return {
    hum: continuousVoice(mix, { target: mix.channels.techniques, hz: 110, level: 0 }),
    beating: continuousVoice(mix, {
      target: mix.channels.techniques,
      hz: 111,
      type: 'triangle',
      level: 0,
    }),
    air: continuousVoice(mix, { target: mix.channels.techniques, hz: 500, noise: true, level: 0 }),
  }
}

function stageVoices(mix: FightMix): ContinuousVoice[] {
  const { profile, ambience, pressure, channels } = mix
  return [
    continuousVoice(mix, {
      target: ambience,
      hz: profile.noiseHz,
      noise: true,
      // A little air gives the room a body; at the old full level it read as
      // a permanent electrical crackle once aura and pressure were added.
      level: profile.air * 0.2,
    }),
    continuousVoice(mix, { target: channels.music, hz: profile.droneHz, level: 0.018 }),
    continuousVoice(mix, {
      target: channels.music,
      hz: profile.droneHz * 2.006,
      type: 'triangle',
      level: 0.008,
    }),
    continuousVoice(mix, { target: pressure, hz: 73.42, type: 'triangle', level: 0.018 }),
    continuousVoice(mix, { target: pressure, hz: 74.2, type: 'triangle', level: 0.016 }),
    continuousVoice(mix, { target: pressure, hz: 450, noise: true, level: 0.004 }),
  ]
}

function updateMusic(
  music: ReturnType<typeof createClashMusic> | undefined,
  mix: FightMix,
  options: { active: boolean; state: FightState; settings: FightAudioSettings },
): boolean {
  if (options.settings.battleTrack === 'off') return true
  if (!music) return false
  const audible = options.active && options.state.phase !== 'finished' && options.settings.music > 0
  music.setTarget(audible ? mix.channels.music : null)
  return music.playing
}

function audioTransition(previous: FightState | null, state: FightState, seeking: boolean) {
  if (!previous) return null
  if (seeking || previous.environment.stageId !== state.environment.stageId) return 'track'
  return newSoundRound(previous, state) ? 'mix' : null
}

/** No timers drive combat cues: simulation frames own time, hitstop and pause. */
export function createFightAudioDirector(initial: FightState): FightAudioDirector | null {
  const context = sharedAudioContext()
  if (!context) return null
  let mix = createFightMix(context, initial.environment.stageId)
  let stages = stageVoices(mix)
  let music: ReturnType<typeof createClashMusic> | undefined
  let track: string | undefined
  let melodies = createMelodyVoices(mix)
  let bodyMusic = createBonolenovVoices(mix)
  let auras = { player: auraVoices(mix), opponent: auraVoices(mix) }
  let previous: FightState | null = null
  let disposed = false
  let lastSeek = 0
  const board = createBoardVoice()
  const stop = () => {
    melodies.stop()
    bodyMusic.stop()
    stages.forEach((voice) => voice.stop())
    Object.values(auras).forEach((voices) => Object.values(voices).forEach((voice) => voice.stop()))
    mix.dispose()
  }
  const rebuild = (state: FightState) => {
    stop()
    mix = createFightMix(context, state.environment.stageId)
    stages = stageVoices(mix)
    melodies = createMelodyVoices(mix)
    bodyMusic = createBonolenovVoices(mix)
    auras = { player: auraVoices(mix), opponent: auraVoices(mix) }
  }
  const synchronizeRound = (
    state: FightState,
    options: { seeking: boolean; settings: FightAudioSettings },
  ) => {
    const transition = audioTransition(previous, state, options.seeking)
    const next = stageMusicUrl(state.environment.stageId, options.settings.battleTrack)
    if (next !== track || transition === 'track') {
      music?.dispose()
      music = next ? createClashMusic(context, next) : undefined
      track = next
    }
    if (transition) rebuild(state)
  }
  const update: FightAudioDirector['update'] = (state, options) => {
    if (disposed) return
    const seek = options.seek ?? 0
    const seeking = seek !== lastSeek
    lastSeek = seek
    synchronizeRound(state, { seeking, settings: options.settings })
    const active =
      !options.paused && !options.settings.muted && saiyuAudioEnabled(state, options.viewer)
    mix.setActive(active)
    const scored = updateMusic(music, mix, { active, state, settings: options.settings })
    melodies.update(state, active)
    bodyMusic.update(state, active)
    const locale = options.locale ?? 'fr'
    const enabled = !seeking && active && context.state === 'running'
    const events = enabled ? fightSoundEvents(previous, state, options.viewer) : []
    board.update(mix, {
      before: previous,
      state,
      locale,
      events,
      active: enabled,
      announcer: announcementVolume(options),
      commentary: options.settings.commentary,
      voiceStyle: options.settings.voiceStyle,
    })
    updateLevels(mix, {
      state,
      settings: options.settings,
      viewer: options.viewer,
      announcing: board.announcing(context.currentTime),
    })
    updateStageDrone(mix, { voices: stages, scored })
    updateStagePressure(mix, stages, state)
    for (const side of ['player', 'opponent'] as const)
      updateAura(mix, { voices: auras[side], state, side })
    playConfirmedCues(mix, events, {
      state,
      scored,
      locale,
      voices: options.settings.voices,
      voiceStyle: options.settings.voiceStyle,
    })
    previous = state
  }
  return {
    update,
    dispose: () => {
      if (!disposed) {
        disposed = true
        music?.dispose()
        board.dispose()
        stop()
      }
    },
  }
}

function announcementVolume(options: { cinematic?: boolean; settings: FightAudioSettings }) {
  return options.cinematic && options.settings.description > 0 ? 0 : options.settings.announcer
}

function playConfirmedCues(
  mix: FightMix,
  events: readonly FightSoundEvent[],
  options: {
    state: FightState
    scored: boolean
    locale: VoiceLocale
    voices: number
    voiceStyle: CombatVoiceStyle
  },
): void {
  for (const event of events) {
    if (event.kind !== 'windup' && (!options.scored || event.kind !== 'stage'))
      playFightSound(mix, event, options.state)
    if (options.voices > 0) playCombatVoice(mix, event, options)
  }
}

function ambienceDuck(state: FightState): number {
  if (state.phase === 'finished') return 0.1
  if (state.hitstop > 0) return 0.45
  return state.player.kurapika?.emperorTime || state.opponent.kurapika?.emperorTime ? 0.65 : 1
}

function updateLevels(
  mix: FightMix,
  options: {
    state: FightState
    settings: FightAudioSettings
    viewer?: FightSide
    announcing: boolean
  },
): void {
  const { state, settings } = options
  const now = mix.context.currentTime
  const pressure = combatPressure(state)
  // Action has priority: ambience ducks during impacts and Emperor Time.
  const duck = ambienceDuck(state) * (options.announcing ? 0.6 : 1)
  mix.effects.gain.setTargetAtTime(settings.effects, now, 0.025)
  mix.configure(settings, duck)
  mix.ambience.gain.setTargetAtTime(settings.ambience * duck * 0.7, now, 0.09)
  mix.pressure.gain.setTargetAtTime(settings.tension * pressure * duck, now, 0.12)
  const listener = state.mode === 'versus-local' ? (options.viewer ?? 'player') : 'player'
  for (const cutoff of mix.hearing)
    cutoff.setTargetAtTime(state[listener].coveringEars ? 420 : 18000, now, 0.12)
}

function updateStageDrone(
  mix: FightMix,
  { voices, scored }: { voices: ContinuousVoice[]; scored: boolean },
): void {
  const now = mix.context.currentTime
  voices[1].level.setTargetAtTime(scored ? 0 : 0.018, now, 0.08)
  voices[2].level.setTargetAtTime(scored ? 0 : 0.008, now, 0.08)
}

function updateStagePressure(mix: FightMix, voices: ContinuousVoice[], state: FightState): void {
  const pressure = combatPressure(state)
  const now = mix.context.currentTime
  // Two close partials beat faster as the stakes rise, without raising a shrill pitch.
  voices[4].frequency.setTargetAtTime(73.42 + 0.5 + pressure * 2.4, now, 0.2)
  voices[5].frequency.setTargetAtTime(300 + pressure * 1400, now, 0.2)
}

interface AuraUpdate {
  voices: AuraVoices
  state: FightState
  side: 'player' | 'opponent'
}

function updateAura(mix: FightMix, options: AuraUpdate): void {
  const { state, side, voices } = options
  const fighter = state[side]
  const tone = auraTone(state, side)
  const hush = auraSilent(state, fighter)
  const level = hush ? 0 : tone.level
  const now = mix.context.currentTime
  voices.hum.frequency.setTargetAtTime(tone.hz, now, 0.07)
  voices.beating.frequency.setTargetAtTime(tone.hz + tone.beat, now, 0.07)
  voices.air.frequency.setTargetAtTime(tone.cutoff, now, 0.08)
  voices.hum.level.setTargetAtTime(level, now, 0.08)
  voices.beating.level.setTargetAtTime(level * 0.3, now, 0.08)
  voices.air.level.setTargetAtTime(hush ? 0 : tone.air, now, 0.08)
  for (const voice of Object.values(voices))
    voice.pan.setTargetAtTime((fighter.x - 50) / 75, now, 0.04)
}

function auraSilent(state: FightState, fighter: ArcadeFighter): boolean {
  const technique = activeSoundNen(fighter)
  return (
    technique === 'zetsu' || technique === 'in' || fighter.health <= 0 || state.phase !== 'fighting'
  )
}

function auraTone(state: FightState, side: 'player' | 'opponent') {
  const fighter = state[side]
  const special = specialSustain(state, side)
  if (special) return special
  const technique = activeSoundNen(fighter)
  const sound = NEN_PRESENTATION[technique].sound
  const profile = FIGHTER_SOUNDS[fighter.id]
  const colour = Math.max(0.7, Math.min(1.3, profile.root / 146.83))
  return {
    hz: sound.lowHz * colour * (technique === 'gyo' ? 0.25 : 1),
    level: 0.004 + sound.volume * 0.015,
    beat: 0.7,
    cutoff: Math.min(1600, sound.highHz * 2),
    air: sound.noise * 0.008,
  }
}

function specialSustain(state: FightState, side: 'player' | 'opponent') {
  const fighter = state[side]
  if (fighter.kurapika?.emperorTime)
    return { hz: 146.83, level: 0.028, beat: 0.85, cutoff: 740, air: 0.009 }
  if (fighter.nen.on) return { hz: 42, level: 0.035, beat: 3.3, cutoff: 380, air: 0.038 }
  if (fighter.hatsuEffects.painPacker?.sun)
    return { hz: 61, level: 0.03, beat: 2.2, cutoff: 1500, air: 0.055 }
  if (fighter.hatsuEffects.blinkyFrames > 0)
    return { hz: 96, level: 0.028, beat: 96, cutoff: 1500, air: 0.055 }
  if (fighter.hanzoProjection) return { hz: 155, level: 0.009, beat: 1.2, cutoff: 850, air: 0.012 }
  if (fighter.drainingChain) return { hz: 70, level: 0.016, beat: 2.4, cutoff: 420, air: 0.02 }
  return null
}
