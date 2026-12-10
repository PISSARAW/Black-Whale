import type { FootSurface, Footstep } from '../footsteps'
import { envelope } from './envelope'

type FootprintSound = {
  band: number
  q: number
  impact: number
  attack: number
  decay: number
  resonance: number
  weight: number
  sustain: number
  tone: OscillatorType
}

const soundOf: Record<FootSurface, FootprintSound> = {
  // A hollow knock from the plank beneath the short initial strike.
  wood: {
    band: 770,
    q: 0.91,
    impact: 0.25,
    attack: 0.005,
    decay: 0.068,
    resonance: 116,
    weight: 0.15,
    sustain: 0.13,
    tone: 'triangle',
  },
  // Loose grit blunts the attack and scatters under the heel.
  earth: {
    band: 1120,
    q: 0.44,
    impact: 0.28,
    attack: 0.012,
    decay: 0.146,
    resonance: 71,
    weight: 0.085,
    sustain: 0.077,
    tone: 'sine',
  },
  // A sharp sole strike with a short, hard return from the slab.
  stone: {
    band: 2430,
    q: 0.96,
    impact: 0.43,
    attack: 0.004,
    decay: 0.092,
    resonance: 192,
    weight: 0.123,
    sustain: 0.122,
    tone: 'triangle',
  },
}

function channel(context: AudioContext, destination: AudioNode, pan: number) {
  const output = context.createStereoPanner?.()
  if (!output) return destination

  output.pan.value = pan
  output.connect(destination)
  return output
}

export function makeFootstepPlayer(
  context: AudioContext,
  destination: AudioNode,
  noise: AudioBuffer,
) {
  const channels = {
    left: channel(context, destination, -0.17),
    right: channel(context, destination, 0.17),
  }

  return ({ foot, surface }: Footstep) => {
    const profile = soundOf[surface]
    const variation = 0.94 + Math.random() * 0.12
    const weight = variation * (foot === 'left' ? 1 : 0.91)
    const at = context.currentTime + 0.005
    const into = channels[foot]

    const sole = context.createBufferSource()
    sole.buffer = noise
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = profile.band * variation
    filter.Q.value = profile.q
    const strike = envelope(context, at, {
      hit: profile.impact * weight,
      attack: profile.attack,
      release: profile.decay,
    })
    sole.connect(filter)
    filter.connect(strike)
    strike.connect(into)
    sole.start(at, Math.random() * (noise.duration - 1), profile.attack + profile.decay + 0.012)
    sole.onended = () => {
      sole.disconnect()
      filter.disconnect()
      strike.disconnect()
    }

    const floor = context.createOscillator()
    floor.type = profile.tone
    const pitch = profile.resonance * variation
    floor.frequency.setValueAtTime(pitch, at)
    floor.frequency.exponentialRampToValueAtTime(pitch * 0.67, at + profile.sustain)
    const response = envelope(context, at, {
      hit: profile.weight * weight,
      attack: 0.006,
      release: profile.sustain,
    })
    floor.connect(response)
    response.connect(into)
    floor.start(at)
    floor.stop(at + profile.sustain + 0.021)
    floor.onended = () => {
      floor.disconnect()
      response.disconnect()
    }
  }
}
