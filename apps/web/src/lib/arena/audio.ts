import { playNenTechniqueSound } from '../audio/nenSounds'
import type { ArenaHatsuEffect, Impact, CombatAction } from '../combat/types'
import type { HatsuProfile } from '../nen/hatsuRegistry'
import { HATSU_VISUAL_SIGNATURE_BY_KIND } from '../nen/hatsuRegistry'
import { audioLevel } from '@black-whale/scene-kit/audio/output'
import { currentGraph } from '@black-whale/scene-kit/audio/steps/graph'
import { soundedFrom, emissionTarget, type Place } from '@black-whale/scene-kit/audio/space'
import { hatsuAudioGraph } from '$lib/audio/ambient'

/** One decaying tone. Named fields: four positional numbers say nothing. */
interface Pulse {
  frequency: number
  duration: number
  gain: number
  type: OscillatorType
  delay?: number
}

function pulse({ frequency, duration, gain, type, delay = 0 }: Pulse) {
  if (!currentGraph() || !audioLevel('effects') || document.hidden) return
  const graph = hatsuAudioGraph()
  if (!graph) return
  const audio = graph.context
  const at = audio.currentTime + delay
  const oscillator = audio.createOscillator()
  const volume = audio.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, at)
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, frequency * 0.55), at + duration)
  volume.gain.setValueAtTime(gain, at)
  volume.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  oscillator.connect(volume).connect(emissionTarget(graph))
  oscillator.start(at)
  oscillator.stop(at + duration)
}

export function playArenaImpact(impact: Impact, place: Place | null) {
  if (place) soundedFrom(place, () => impactSound(impact))
}

function impactSound(impact: Impact) {
  if (impact === 'miss') return
  if (impact === 'blocked')
    return pulse({ frequency: 180, duration: 0.12, gain: 0.025, type: 'triangle' })
  if (impact === 'ko') return pulse({ frequency: 62, duration: 0.7, gain: 0.06, type: 'sawtooth' })
  pulse({
    frequency: impact === 'clean' ? 110 : 82,
    duration: impact === 'clean' ? 0.2 : 0.38,
    gain: 0.045,
    type: 'square',
  })
}

export function playArenaHatsu(
  effect: ArenaHatsuEffect,
  profile: HatsuProfile | null,
  place: Place | null,
) {
  soundedFrom(place, () => cast(effect, profile))
}

function cast(effect: ArenaHatsuEffect, profile: HatsuProfile | null) {
  const frequencies: Record<ArenaHatsuEffect, number> = {
    bind: 240,
    impact: 72,
    barrage: 150,
    restore: 420,
    enhance: 310,
  }
  if (!profile)
    return pulse({
      frequency: frequencies[effect],
      duration: 0.55,
      gain: 0.04,
      type: effect === 'restore' ? 'sine' : 'sawtooth',
    })
  const sound = arenaHatsuAudioSignature(profile)
  pulse({ frequency: sound.base, duration: sound.duration, gain: sound.gain, type: sound.wave })
  pulse({
    frequency: sound.accent,
    duration: sound.duration * 0.7,
    gain: 0.025,
    type: sound.accentWave,
    delay: sound.delay / 1000,
  })
}

export function playAuraChange(mode: 'ten' | 'ren' | 'zetsu', place: Place | null) {
  const frequency = { ten: 294, ren: 147, zetsu: 587 }[mode]
  soundedFrom(place, () =>
    pulse({
      frequency,
      duration: mode === 'zetsu' ? 0.12 : 0.35,
      gain: 0.023,
      type: mode === 'ren' ? 'triangle' : 'sine',
    }),
  )
}

export interface ArenaHatsuAudioSignature {
  base: number
  accent: number
  duration: number
  delay: number
  gain: number
  wave: OscillatorType
  accentWave: OscillatorType
}

export function arenaHatsuAudioSignature(profile: HatsuProfile): ArenaHatsuAudioSignature {
  const signature = HATSU_VISUAL_SIGNATURE_BY_KIND[profile.kind]
  const hash = [...profile.id].reduce(
    (value, character) => (value * 31 + character.charCodeAt(0)) >>> 0,
    7,
  )
  const motion = ['pulse', 'orbit', 'strike', 'drift', 'coil', 'bloom', 'scan', 'flicker'].indexOf(
    signature.motion,
  )
  const base = 92 + (hash % 420)
  const wave: OscillatorType =
    signature.form === 'beast' || signature.form === 'organic'
      ? 'sawtooth'
      : signature.form === 'field'
        ? 'sine'
        : 'triangle'
  return {
    base,
    accent: base * (1.15 + (hash % 7) / 20),
    duration: 0.3 + motion * 0.055,
    delay: 55 + (hash % 90),
    gain: 0.035 + (hash % 4) * 0.006,
    wave,
    accentWave: signature.motion === 'strike' ? 'square' : wave,
  }
}

/** Modes are already voiced by the soundtrack. Gyo changes the perception bed. */
export function playArenaTechnique(action: CombatAction) {
  if (!currentGraph() || !audioLevel('effects') || document.hidden) return
  switch (action.type) {
    case 'KEN':
    case 'IN':
    case 'SHU':
    case 'EN':
    case 'KO':
      return playNenTechniqueSound(action)
    case 'RYU':
      return playNenTechniqueSound({ type: 'RYU', distribution: { hands: action.attackShare } })
  }
}
