import { base } from '$app/paths'
import { envelope } from '../audio/envelope'
import type { CreatureCue, CreatureId, CreatureMotion } from './creatures'
import { reactionBeats, type BeatKind } from './motionTiming'

type PlaybackOptions = Pick<CreatureCue, 'action' | 'pops'> & {
  durationMs?: number
  onStart?: (startsAt: number) => void
}

type NotePattern = {
  wave: OscillatorType
  pitch: number
  intervals: readonly number[]
  pace: number
  cutoff: number
}

const profiles = {
  cook: { wave: 'triangle', pitch: 265, intervals: [0, 7, 3], pace: 0.13, cutoff: 2700 },
  cyclops: { wave: 'triangle', pitch: 63, intervals: [0, -4, -7], pace: 0.19, cutoff: 420 },
  lizard: { wave: 'triangle', pitch: 88, intervals: [0, -3, -8], pace: 0.19, cutoff: 980 },
  puffball: { wave: 'sine', pitch: 480, intervals: [0, 10, 5, 12], pace: 0.07, cutoff: 3600 },
  horse: { wave: 'triangle', pitch: 234, intervals: [0, 4, 12, 7], pace: 0.11, cutoff: 2400 },
  rat: { wave: 'sine', pitch: 740, intervals: [0, 5, -2], pace: 0.085, cutoff: 3100 },
  oneEye: { wave: 'triangle', pitch: 171, intervals: [0, 1, 6], pace: 0.15, cutoff: 540 },
  slime: { wave: 'sine', pitch: 134, intervals: [0, -6, 3], pace: 0.14, cutoff: 730 },
  worm: { wave: 'triangle', pitch: 48, intervals: [0, 3, -7], pace: 0.23, cutoff: 360 },
  swarm: { wave: 'triangle', pitch: 375, intervals: [0, 2, -1, 3, 0], pace: 0.07, cutoff: 1600 },
  wolfPack: { wave: 'triangle', pitch: 168, intervals: [0, 7, 10, 3], pace: 0.14, cutoff: 1200 },
  wolfChief: { wave: 'triangle', pitch: 112, intervals: [0, 4, 9, -5], pace: 0.19, cutoff: 920 },
  beetle: { wave: 'square', pitch: 286, intervals: [0, -1, 2], pace: 0.075, cutoff: 3200 },
  owl: { wave: 'sine', pitch: 312, intervals: [0, -5], pace: 0.24, cutoff: 950 },
  angel: { wave: 'sine', pitch: 440, intervals: [0, 7, 12, 16], pace: 0.18, cutoff: 3800 },
  galgaida: { wave: 'sine', pitch: 117, intervals: [0, 5, -4, 3], pace: 0.11, cutoff: 800 },
  genie: { wave: 'triangle', pitch: 207, intervals: [0, 1, 6, 12], pace: 0.14, cutoff: 1150 },
  fairyKing: { wave: 'sine', pitch: 494, intervals: [0, 5, 9, 12], pace: 0.16, cutoff: 3800 },
  imp: { wave: 'square', pitch: 293, intervals: [0, 6, 1, 8], pace: 0.085, cutoff: 1800 },
  mermaid: { wave: 'sine', pitch: 392, intervals: [0, 4, 7, 11, 9, 4], pace: 0.19, cutoff: 1700 },
  dino: { wave: 'triangle', pitch: 249, intervals: [0, -5, 3], pace: 0.16, cutoff: 850 },
  dragon: { wave: 'triangle', pitch: 221, intervals: [0, 2, 7, 5], pace: 0.13, cutoff: 1400 },
  locust: { wave: 'square', pitch: 540, intervals: [0, 0, 4, 0, -2], pace: 0.061, cutoff: 4100 },
  butterfly: { wave: 'sine', pitch: 698, intervals: [0, 3, 8], pace: 0.18, cutoff: 5200 },
  silverDog: { wave: 'triangle', pitch: 196, intervals: [0, 5, -3], pace: 0.11, cutoff: 1800 },
  panda: { wave: 'triangle', pitch: 155, intervals: [0, 5, 0, 3], pace: 0.17, cutoff: 2200 },
  exorcismBeast: {
    wave: 'sawtooth',
    pitch: 52,
    intervals: [0, 6, -2, -7],
    pace: 0.21,
    cutoff: 580,
  },
  whiteGorilla: { wave: 'triangle', pitch: 104, intervals: [0, 7, 12], pace: 0.12, cutoff: 1350 },
  blackGorilla: { wave: 'triangle', pitch: 79, intervals: [0, -5, -12], pace: 0.14, cutoff: 960 },
  razorDevils: { wave: 'square', pitch: 93, intervals: [0, 6, 0, 6, -2], pace: 0.1, cutoff: 770 },
  cookie: { wave: 'sine', pitch: 349, intervals: [0, 4, 9, 7, 4], pace: 0.14, cutoff: 2000 },
} satisfies Record<CreatureId, NotePattern>

type Tone = {
  at: number
  frequency: number
  glide: number
  wave?: OscillatorType
  hit: number
  attack: number
  release: number
}

type AudioGraph = { context: AudioContext; output: AudioNode; noise: AudioBuffer }

function tone({ context, output }: AudioGraph, shape: Tone) {
  const { at, frequency, glide, attack, release, wave = 'sine' } = shape
  const end = at + attack + release
  const source = context.createOscillator()
  const level = envelope(context, at, shape)
  source.type = wave
  source.frequency.setValueAtTime(frequency, at)
  source.frequency.exponentialRampToValueAtTime(Math.max(28, frequency * glide), end)
  source.connect(level).connect(output)
  source.start(at)
  source.stop(end)
  source.onended = () => {
    source.disconnect()
    level.disconnect()
  }
}

function noiseBuffer(context: AudioContext) {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return buffer
}

function texture(
  graph: AudioGraph,
  at: number,
  cutoff: number,
  duration: number,
  hit: number,
  attack = 0.018,
) {
  const { context, output, noise } = graph
  const source = context.createBufferSource()
  source.buffer = noise
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 0.85
  filter.frequency.setValueAtTime(cutoff, at)
  filter.frequency.exponentialRampToValueAtTime(cutoff * 0.58, at + duration)
  const level = envelope(context, at, { hit, attack, release: duration })
  source.connect(filter).connect(level).connect(output)
  source.start(at, Math.random() * 0.8, duration + attack)
  source.onended = () => {
    source.disconnect()
    filter.disconnect()
    level.disconnect()
  }
}

const accents = {
  lunge: { glide: 0.58, attack: 0.01, release: 0.2, texture: 0.18 },
  hide: { glide: 0.74, attack: 0.025, release: 0.11, texture: 0.12 },
  hop: { glide: 1.49, attack: 0.007, release: 0.09, texture: 0.065 },
  bubbles: { glide: 1.9, attack: 0.007, release: 0.16, texture: 0.045 },
  decoy: { glide: 0.4, attack: 0.003, release: 0.15, texture: 0.25 },
  hover: { glide: 1.04, attack: 0.1, release: 0.35, texture: 0.1 },
  flap: { glide: 0.86, attack: 0.025, release: 0.18, texture: 0.18 },
  swim: { glide: 0.62, attack: 0.06, release: 0.23, texture: 0.17 },
  swarm: { glide: 1.12, attack: 0.032, release: 0.16, texture: 0.14 },
  pack: { glide: 1.21, attack: 0.08, release: 0.28, texture: 0.12 },
  heal: { glide: 1, attack: 0.085, release: 0.46, texture: 0.048 },
  gesture: { glide: 1.03, attack: 0.035, release: 0.19, texture: 0.06 },
  still: { glide: 0.92, attack: 0.045, release: 0.23, texture: 0.075 },
  faint: { glide: 0.36, attack: 0.012, release: 0.22, texture: 0.15 },
  stun: { glide: 0.5, attack: 0.008, release: 0.26, texture: 0.21 },
  sing: { glide: 0.997, attack: 0.095, release: 0.45, texture: 0.045 },
} satisfies Record<
  CreatureMotion,
  { glide: number; attack: number; release: number; texture: number }
>

type AccentSound = Pick<Tone, 'frequency' | 'glide' | 'hit' | 'wave' | 'release'> & {
  cutoff: number
  noise: number
}

const reactionSounds = {
  impact: {
    frequency: 95,
    glide: 0.48,
    hit: 0.15,
    wave: 'triangle',
    release: 0.19,
    cutoff: 560,
    noise: 0.21,
  },
  step: { frequency: 115, glide: 0.58, hit: 0.1, release: 0.13, cutoff: 910, noise: 0.18 },
  wing: { frequency: 245, glide: 0.78, hit: 0.032, release: 0.11, cutoff: 2100, noise: 0.17 },
  bubble: { frequency: 570, glide: 0.48, hit: 0.15, release: 0.082, cutoff: 1200, noise: 0.15 },
  armor: {
    frequency: 1090,
    glide: 0.91,
    hit: 0.105,
    wave: 'triangle',
    release: 0.23,
    cutoff: 2700,
    noise: 0.2,
  },
  surge: {
    frequency: 390,
    glide: 0.4,
    hit: 0.1,
    wave: 'triangle',
    release: 0.23,
    cutoff: 1170,
    noise: 0.17,
  },
  pulse: { frequency: 365, glide: 1.22, hit: 0.064, release: 0.185, cutoff: 1460, noise: 0.07 },
} satisfies Record<BeatKind, AccentSound>

const whiteBubble: AccentSound = {
  frequency: 1570,
  glide: 0.38,
  hit: 0.125,
  release: 0.095,
  cutoff: 3600,
  noise: 0.17,
}
const ricochet: AccentSound = {
  frequency: 495,
  glide: 1.63,
  hit: 0.11,
  release: 0.098,
  cutoff: 2300,
  noise: 0.16,
}

function playPattern(
  graph: AudioGraph,
  id: CreatureId,
  motion: CreatureMotion,
  speech: boolean,
  at: number,
  { durationMs, pops, action }: PlaybackOptions,
) {
  const profile = profiles[id]
  const accent = accents[motion]
  const beats = reactionBeats(motion, action, pops)
  const duration = (durationMs ?? 1800) / 1000
  const level = speech ? 0.28 : beats.length ? 0.52 : 1
  let end = (profile.intervals.length - 1) * profile.pace + accent.attack + accent.release
  for (const [index, step] of profile.intervals.entries()) {
    const when = at + index * profile.pace
    const frequency = profile.pitch * 2 ** (step / 12)
    tone(graph, {
      ...accent,
      at: when,
      frequency,
      wave: profile.wave,
      hit: (profile.wave === 'square' || profile.wave === 'sawtooth' ? 0.039 : 0.105) * level,
    })
    texture(graph, when, profile.cutoff, Math.min(0.27, accent.release), accent.texture * level)
  }
  for (const [index, { phase, kind }] of beats.entries()) {
    let sound: AccentSound = reactionSounds[kind]
    if (kind === 'bubble' && pops === 'white') sound = whiteBubble
    if (kind === 'impact' && id === 'puffball') sound = ricochet

    const when = at + phase * duration
    const frequency = sound.frequency * (index % 2 ? 0.87 : 1)
    const volume = speech ? 0.42 : 1
    const attack = kind === 'wing' || kind === 'pulse' ? 0.025 : 0.004
    tone(graph, { ...sound, at: when, frequency, attack, hit: sound.hit * volume })
    texture(graph, when, sound.cutoff, sound.release, sound.noise * volume, attack)
    if (kind === 'armor') {
      tone(graph, {
        at: when + 0.008,
        frequency: frequency * 2.53,
        glide: 0.93,
        hit: 0.047 * volume,
        attack: 0.004,
        release: 0.16,
      })
    }
    end = Math.max(end, phase * duration + attack + sound.release)
  }
  if (motion === 'sing' || motion === 'heal') {
    tone(graph, {
      at: at + 0.09,
      frequency: profile.pitch * 2,
      glide: 1,
      hit: 0.043 * level,
      attack: 0.18,
      release: 0.86,
    })
    end = Math.max(end, 1.13)
  }
  return Math.max(end, durationMs ? duration : 0.6)
}

function audibleTime(context: AudioContext, at: number) {
  const now = performance.now()
  const stamp = context.getOutputTimestamp?.()
  if (stamp?.performanceTime && stamp.contextTime !== undefined) {
    return Math.max(now, stamp.performanceTime + (at - stamp.contextTime) * 1000)
  }
  const latency = context.outputLatency ?? context.baseLatency ?? 0
  return now + (at - context.currentTime + latency) * 1000
}

function voiceHash(text: string) {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  return (hash >>> 0).toString(16)
}

export function createCreatureAudio() {
  let context: AudioContext | undefined
  let noise: AudioBuffer | undefined
  let active: GainNode | undefined
  let speech: HTMLAudioElement | undefined
  let cancelPlayback: (() => void) | undefined

  function stop() {
    cancelPlayback?.()
    cancelPlayback = undefined
    if (speech) {
      speech.pause()
      speech = undefined
    }
    if (active && context) {
      const previous = active
      previous.gain.setTargetAtTime(0, context.currentTime, 0.008)
      window.setTimeout(() => previous.disconnect(), 45)
      active = undefined
    }
  }

  return {
    async play(
      id: CreatureId,
      motion: CreatureMotion = 'still',
      voice?: string,
      options: PlaybackOptions = {},
    ) {
      stop()
      let interrupt: () => void = () => undefined
      let timeout: number | undefined
      const interruption = new Promise<void>((resolve) => {
        interrupt = resolve
      })
      cancelPlayback = interrupt

      try {
        context ??= new AudioContext()
        const audio = context
        const effect = audio.resume().then(() => {
          if (cancelPlayback !== interrupt) return
          noise ??= noiseBuffer(audio)
          active = audio.createGain()
          active.gain.value = 0.74
          active.connect(audio.destination)
          const at = audio.currentTime + 0.028
          const duration = playPattern(
            { context: audio, output: active, noise },
            id,
            motion,
            Boolean(voice),
            at,
            options,
          )
          const startsAt = audibleTime(audio, at)
          options.onStart?.(startsAt)
          if (cancelPlayback !== interrupt) return
          return new Promise<void>((resolve) => {
            timeout = window.setTimeout(
              resolve,
              startsAt - performance.now() + (duration + 0.04) * 1000,
            )
          })
        })
        const spoken =
          voice &&
          new Promise<void>((resolve, reject) => {
            const clip = new Audio(`${base}/bestiary/voices/${id}-${voiceHash(voice)}.mp3`)
            speech = clip
            clip.volume = 0.74
            clip.onended = () => resolve()
            clip.onerror = () => reject(new Error('La voix de la créature est indisponible.'))
            void clip.play().catch(reject)
          })
        await Promise.race([Promise.all([effect, spoken]), interruption])
      } finally {
        window.clearTimeout(timeout)
        if (cancelPlayback === interrupt) stop()
      }
    },
    stop,
    dispose() {
      stop()
      void context?.close().catch(() => undefined)
      context = undefined
      noise = undefined
    },
  }
}
