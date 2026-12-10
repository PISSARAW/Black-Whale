import { collectionTiming, sealTiming, type IslandCue } from '../interactionEffect'
import { envelope } from './envelope'

type Tone = {
  at: number
  hz: number
  releaseHz?: number
  hit: number
  attack: number
  release: number
  wave: OscillatorType
}

function tone(context: AudioContext, into: AudioNode, options: Tone) {
  const { at, hz, releaseHz, attack, release, wave } = options
  const end = at + attack + release
  const oscillator = context.createOscillator()
  oscillator.type = wave
  if (releaseHz === undefined) {
    oscillator.frequency.value = hz
  } else {
    oscillator.frequency.setValueAtTime(hz, at)
    oscillator.frequency.exponentialRampToValueAtTime(releaseHz, end)
  }
  const level = envelope(context, at, options)
  oscillator.connect(level)
  level.connect(into)
  oscillator.start(at)
  oscillator.stop(end + 0.01)
  oscillator.onended = () => {
    oscillator.disconnect()
    level.disconnect()
  }
}

function collectCard(context: AudioContext, into: AudioNode, at: number) {
  // Brief, ascending notes with a glassy overtone on the last strike.
  tone(context, into, { at, hz: 784, hit: 0.13, attack: 0.005, release: 0.16, wave: 'sine' })
  tone(context, into, {
    at: at + collectionTiming.rise,
    hz: 1046.5,
    hit: 0.125,
    attack: 0.005,
    release: 0.18,
    wave: 'sine',
  })
  tone(context, into, {
    at: at + collectionTiming.burst,
    hz: 1318.5,
    hit: 0.12,
    attack: 0.008,
    release: 0.27,
    wave: 'sine',
  })
  tone(context, into, {
    at: at + collectionTiming.burst,
    hz: 2760,
    hit: 0.033,
    attack: 0.004,
    release: 0.12,
    wave: 'sine',
  })
}

function openSeal(
  context: AudioContext,
  into: AudioNode,
  source: { noise: AudioBuffer; at: number },
) {
  const { noise, at } = source
  // Low stone friction, a heavy release, then a short trailing resonance.
  const grit = context.createBufferSource()
  grit.buffer = noise
  const band = context.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = 0.8
  band.frequency.setValueAtTime(970, at)
  band.frequency.exponentialRampToValueAtTime(260, at + 0.68)
  const level = envelope(context, at, { hit: 0.44, attack: 0.084, release: 0.68 })
  grit.connect(band)
  band.connect(level)
  level.connect(into)
  grit.start(at, 3.34, 0.8)
  grit.onended = () => {
    grit.disconnect()
    band.disconnect()
    level.disconnect()
  }

  tone(context, into, {
    at,
    hz: 178,
    releaseHz: 71,
    hit: 0.18,
    attack: 0.016,
    release: 0.59,
    wave: 'triangle',
  })
  tone(context, into, {
    at: at + sealTiming.release,
    hz: 317,
    releaseHz: 143,
    hit: 0.115,
    attack: 0.012,
    release: 0.34,
    wave: 'triangle',
  })
}

export function makeIslandCuePlayer(context: AudioContext, into: AudioNode, noise: AudioBuffer) {
  return (cue: IslandCue, at: number) => {
    if (cue === 'card-collected') collectCard(context, into, at)
    else if (cue === 'seal-opened') openSeal(context, into, { noise, at })
    else {
      const mermaid = cue === 'mermaid-song'
      const melody = mermaid
        ? [659.25, 783.99, 880, 783.99, 698.46, 659.25]
        : [523.25, 587.33, 659.25, 587.33]
      for (const [index, hz] of melody.entries()) {
        tone(context, into, {
          at: at + index * (mermaid ? 0.21 : 0.13),
          hz,
          hit: 0.095,
          attack: mermaid ? 0.095 : 0.05,
          release: mermaid ? 0.33 : 0.17,
          wave: 'sine',
        })
      }
    }
  }
}
