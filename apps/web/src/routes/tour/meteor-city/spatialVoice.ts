import { MathUtils, Vector3, type PerspectiveCamera } from 'three'

const rooms: Record<string, { decay: number; delay: number; wet: number }> = {
  eglise: { decay: 2.65, delay: 0.048, wet: 0.36 },
  auditorium: { decay: 1.55, delay: 0.032, wet: 0.23 },
  usine: { decay: 1.9, delay: 0.04, wet: 0.28 },
  repetition: { decay: 0.72, delay: 0.015, wet: 0.14 },
  audiovisuel: { decay: 0.46, delay: 0.012, wet: 0.09 },
}

export function voiceGain(distance: number) {
  const taper = 1 - MathUtils.smoothstep(distance, 6, 8)
  return taper / (1 + 0.38 * Math.max(0, distance - 1.25))
}

// The listener stays at Web Audio's origin looking down -Z. Express the
// speaker relative to the walker's ears, even when the chase camera pulls back.
export function relativeVoice(mouth: Vector3, camera: PerspectiveCamera, self: boolean) {
  if (self) return new Vector3(0, 0, -1)
  return mouth.clone().sub(camera.position).applyQuaternion(camera.quaternion.clone().invert())
}

// Discrete wall reflections followed by a diffuse stereo tail. The envelope
// falls by 60 dB in the room's decay time. Each ear gets a different pattern.
export function response(rate: number, place: string, channel: number) {
  const { delay, decay } = rooms[place]
  const data = new Float32Array(Math.ceil(rate * (delay + decay)))
  let seed = 43 + channel * 199
  let energy = 0,
    filtered = 0
  for (let i = Math.round(rate * delay); i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const age = (i / rate - delay) / decay
    filtered = filtered * 0.68 + (seed / 2147483648 - 1) * 0.32
    data[i] = filtered * Math.exp(-6.908 * age) * Math.min(1, age * 65)
    energy += data[i] ** 2
  }
  const scale = 0.56 / Math.sqrt(energy)
  for (let i = 0; i < data.length; i++) data[i] *= scale
  for (const [i, t] of [1, 1.64, 2.38, 3.2].entries()) {
    data[Math.round(rate * (delay * t + (i % 2 === channel ? 0 : 0.004)))] = 0.58 / (i + 1)
  }
  return data
}

export function roomOutput(ctx: BaseAudioContext, output: AudioNode) {
  const send = ctx.createGain()
  const tone = ctx.createBiquadFilter()
  tone.type = 'lowpass'
  tone.frequency.value = 4900
  send.connect(tone)
  let current = '',
    reverb: ConvolverNode | undefined
  function enter(place: string) {
    if (place === current) return
    current = place
    tone.disconnect()
    reverb?.disconnect()
    reverb = undefined
    const room = rooms[place]
    if (!room) return
    const left = response(ctx.sampleRate, place, 0)
    const ir = ctx.createBuffer(2, left.length, ctx.sampleRate)
    ir.getChannelData(0).set(left)
    ir.getChannelData(1).set(response(ctx.sampleRate, place, 1))
    reverb = ctx.createConvolver()
    reverb.normalize = false
    reverb.buffer = ir
    send.gain.value = room.wet
    tone.connect(reverb).connect(output)
  }
  return { send, enter }
}

export function spatialVoice(ctx: BaseAudioContext) {
  const input = ctx.createGain()
  const panner = ctx.createPanner()
  panner.panningModel = 'HRTF'
  // Apply distance once, before splitting the dry voice and the reflections.
  panner.rolloffFactor = 0
  const room = roomOutput(ctx, ctx.destination)
  input.connect(panner).connect(ctx.destination)
  input.connect(room.send)
  let first = true
  function move(param: AudioParam, value: number) {
    if (first) {
      param.cancelScheduledValues(ctx.currentTime)
      param.setValueAtTime(value, ctx.currentTime)
    } else param.setTargetAtTime(value, ctx.currentTime, 0.023)
  }
  function position(point: Vector3, place: string) {
    room.enter(place)
    move(input.gain, voiceGain(point.length()))
    move(panner.positionX, point.x)
    move(panner.positionY, point.y)
    move(panner.positionZ, point.z)
    first = false
  }
  return {
    input,
    position,
    reset() {
      first = true
    },
    silence() {
      room.enter('')
    },
  }
}
