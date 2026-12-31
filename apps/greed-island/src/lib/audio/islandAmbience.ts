import type { Footstep } from '../footsteps'
import type { IslandCue } from '../interactionEffect'
import { aspect } from '@black-whale/island-kit/geography'
import { islandShelter } from '../islandShelter'
import { islandWeather, smooth } from '../islandWeather'
import { coastDistance } from '../terrainField'
import { places } from '../island'
import { distance, type Point } from '../terrain'
import { envelope } from './envelope'
import { makeIslandCuePlayer } from './islandCues'
import { makeFootstepPlayer } from './islandFootsteps'

export type ListeningPose = { position: Point; heading: number }

const chimes = { x: places.shrine.x + 0.35, y: places.shrine.y - 3.2 }
const pitches = [474, 561, 643, 746, 861]

function panToward({ position, heading }: ListeningPose, source: Point) {
  const x = source.x - position.x
  const z = (source.y - position.y) / aspect
  const length = Math.max(1, Math.hypot(x, z))
  return (-Math.cos(heading) * x + Math.sin(heading) * z) / length
}

function noiseBuffer(context: AudioContext) {
  const count = Math.floor(context.sampleRate * 13.1)
  const buffer = context.createBuffer(1, count, context.sampleRate)
  const samples = buffer.getChannelData(0)
  let slow = 0
  let fast = 0

  for (let index = 0; index < count; index += 1) {
    const white = Math.random() * 2 - 1
    slow += (white - slow) * 0.018
    fast += (white - fast) * 0.16
    samples[index] = white * 0.32 + fast * 0.57 + slow * 1.09
  }

  const overlap = Math.floor(context.sampleRate * 0.04)
  for (let index = 0; index < overlap; index += 1) {
    const end = count - overlap + index
    const weight = index / (overlap - 1)
    samples[end] = samples[end] * (1 - weight) + samples[index] * weight
  }

  return { buffer, loopStart: overlap / context.sampleRate }
}

function spatialBus(context: AudioContext, into: AudioNode) {
  const level = context.createGain()
  level.gain.value = 0
  const stereo = context.createStereoPanner?.()
  if (stereo) {
    level.connect(stereo)
    stereo.connect(into)
  } else {
    level.connect(into)
  }
  return { level, pan: stereo?.pan }
}

type NoiseLayer = {
  noise: ReturnType<typeof noiseBuffer>
  offset: number
  type: BiquadFilterType
  frequency: number
  q: number
}

function noiseLayer(context: AudioContext, into: AudioNode, options: NoiseLayer) {
  const bus = spatialBus(context, into)
  const filter = context.createBiquadFilter()
  filter.type = options.type
  filter.frequency.value = options.frequency
  filter.Q.value = options.q
  const source = context.createBufferSource()
  source.buffer = options.noise.buffer
  source.loop = true
  source.loopStart = options.noise.loopStart
  source.connect(filter)
  filter.connect(bus.level)
  source.start(0, options.offset)
  return { ...bus, filter }
}

type Partial = {
  hz: number
  at: number
  level: number
  decay: number
}

function ringPartial(context: AudioContext, into: AudioNode, { hz, at, level, decay }: Partial) {
  const oscillator = context.createOscillator()
  const gain = envelope(context, at, { hit: level, attack: 0.012, release: decay - 0.012 })
  const end = at + decay
  oscillator.frequency.value = hz
  oscillator.connect(gain)
  gain.connect(into)
  oscillator.start(at)
  oscillator.stop(end + 0.02)
  oscillator.onended = () => {
    oscillator.disconnect()
    gain.disconnect()
  }
}

function strikeChime(context: AudioContext, into: AudioNode, at: number) {
  const pitch = pitches[Math.floor(Math.random() * pitches.length)]
  const strength = 0.68 + Math.random() * 0.32
  ringPartial(context, into, { hz: pitch, at, level: 0.116 * strength, decay: 2.15 })
  ringPartial(context, into, { hz: pitch * 2.67, at, level: 0.046 * strength, decay: 0.93 })
  ringPartial(context, into, { hz: pitch * 4.07, at, level: 0.025 * strength, decay: 0.49 })
}

function updateSea(
  sea: { swell: ReturnType<typeof noiseLayer>; foam: ReturnType<typeof noiseLayer> },
  pose: ListeningPose,
  { time, sheltered }: { time: number; sheltered: boolean },
) {
  const { x, y } = pose.position
  const coast = sheltered ? 0 : 1 - smooth(1.6, 8.5, Math.abs(coastDistance(pose.position)))
  const dx = coastDistance({ x: x - 1, y }) - coastDistance({ x: x + 1, y })
  const dz = coastDistance({ x, y: y - aspect }) - coastDistance({ x, y: y + aspect })
  const wave = smooth(-1.1, 0.95, Math.sin(time * 0.97) + 0.34 * Math.sin(time * 1.66 + 1.4))
  const wash = smooth(-0.74, 0.96, Math.sin(time * 0.97 - 0.67) + 0.26 * Math.sin(time * 1.66))
  const pan = panToward(pose, { x: x + dx, y: y + dz * aspect })
  sea.swell.level.gain.setTargetAtTime(coast * (0.12 + 0.24 * wave), time, 0.24)
  sea.swell.filter.frequency.setTargetAtTime(320 + 370 * wave, time, 0.22)
  sea.foam.level.gain.setTargetAtTime(coast * (0.02 + 0.21 * wash), time, 0.24)
  sea.swell.pan?.setTargetAtTime(pan * 0.62, time, 0.13)
  sea.foam.pan?.setTargetAtTime(pan * 0.73, time, 0.13)
}

function updateWind(
  wind: { body: ReturnType<typeof noiseLayer>; air: ReturnType<typeof noiseLayer> },
  { sheltered, overcast }: { sheltered: boolean; overcast: number },
  time: number,
) {
  const gust = smooth(-1.12, 1.08, Math.sin(time * 0.64 + 0.3) + Math.sin(time * 1.43) * 0.38)
  const exposure = sheltered ? 0.04 : 0.24 + 0.42 * overcast
  wind.body.level.gain.setTargetAtTime(exposure * (0.105 + 0.24 * gust), time, 0.29)
  wind.body.filter.frequency.setTargetAtTime(250 + 310 * gust, time, 0.29)
  wind.air.level.gain.setTargetAtTime(exposure * (0.028 + 0.1 * gust), time, 0.34)
  wind.body.pan?.setTargetAtTime(-0.29 + Math.sin(time * 0.28) * 0.27, time, 0.2)
  wind.air.pan?.setTargetAtTime(0.4 + Math.sin(time * 0.16 + 1.5) * 0.24, time, 0.2)
}

export function createIslandAmbience(context: AudioContext) {
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = -16
  limiter.knee.value = 11
  limiter.ratio.value = 5
  limiter.connect(context.destination)

  const master = context.createGain()
  master.gain.value = 0
  master.connect(limiter)

  const noise = noiseBuffer(context)
  const sea = {
    swell: noiseLayer(context, master, {
      noise,
      offset: 0.5,
      type: 'lowpass',
      frequency: 480,
      q: 0.48,
    }),
    foam: noiseLayer(context, master, {
      noise,
      offset: 5.9,
      type: 'bandpass',
      frequency: 1550,
      q: 0.66,
    }),
  }
  const rain = noiseLayer(context, master, {
    noise,
    offset: 8.3,
    type: 'lowpass',
    frequency: 4800,
    q: 0.52,
  })
  const wind = {
    body: noiseLayer(context, master, {
      noise,
      offset: 2.7,
      type: 'bandpass',
      frequency: 420,
      q: 0.46,
    }),
    air: noiseLayer(context, master, {
      noise,
      offset: 10.1,
      type: 'bandpass',
      frequency: 1160,
      q: 0.77,
    }),
  }
  const shrine = spatialBus(context, master)
  const chimeAir = context.createBiquadFilter()
  chimeAir.type = 'lowpass'
  chimeAir.Q.value = 0.52
  chimeAir.connect(shrine.level)
  const playStep = makeFootstepPlayer(context, master, noise.buffer)
  const playCue = makeIslandCuePlayer(context, master, noise.buffer)
  let active = false
  let nextChime: number | undefined

  function updateChimes(pose: ListeningPose, time: number) {
    const proximity = 1 - smooth(2.3, 21.5, distance(pose.position, chimes))
    shrine.level.gain.setTargetAtTime(proximity * 0.87, time, 0.19)
    shrine.pan?.setTargetAtTime(panToward(pose, chimes) * 0.87, time, 0.13)
    chimeAir.frequency.setTargetAtTime(940 + proximity * 6200, time, 0.21)
    if (proximity < 0.065) return
    if (nextChime !== undefined && time < nextChime) return

    const at = time + 0.09
    strikeChime(context, chimeAir, at)
    strikeChime(context, chimeAir, at + 0.28 + Math.random() * 0.21)
    if (Math.random() > 0.38) strikeChime(context, chimeAir, at + 0.79)
    nextChime = time + 3.3 + Math.random() * 2.7
  }

  return {
    footstep(contact: Footstep) {
      if (active && context.state === 'running') playStep(contact)
    },
    cue(event: IslandCue, at: number) {
      if (active && context.state === 'running') playCue(event, at)
    },
    setActive(next: boolean) {
      if (next === active) return
      active = next
      master.gain.setTargetAtTime(active ? 0.82 : 0, context.currentTime, 0.065)
      if (!active) nextChime = undefined
    },
    update(pose: ListeningPose) {
      if (!active || context.state !== 'running') return
      const time = context.currentTime
      const sheltered = islandShelter(pose.position)
      const weather = islandWeather(Date.now())
      updateSea(sea, pose, { time, sheltered })
      updateWind(wind, { sheltered, overcast: weather.overcast }, time)
      rain.filter.frequency.setTargetAtTime(sheltered ? 930 : 5100, time, 0.23)
      rain.level.gain.setTargetAtTime(weather.rain * (sheltered ? 0.075 : 0.36), time, 0.25)
      updateChimes(pose, time)
    },
  }
}

export type IslandAmbience = ReturnType<typeof createIslandAmbience>
