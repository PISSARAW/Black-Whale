import { MathUtils, Vector3, type PerspectiveCamera, type Scene } from 'three'
import { footfalls, type ListenerFrame, type Impact } from './footfalls'
import { relativeVoice, roomOutput } from './spatialVoice'

type Sound = { at: Vector3; level: number; range: number; clip: string; loop: boolean }
type Playing = { source: AudioBufferSourceNode; gain: GainNode; pan: PannerNode; sound: Sound }

function grove(x: number, z: number) {
  return { at: new Vector3(x, 5, z), level: 0.105, range: 21, clip: 'canopy', loop: true }
}
const trees = [
  grove(-6, 52),
  grove(7, 61),
  grove(-8, 72),
  grove(4.7, 79),
  grove(-5, 94),
  grove(7, 101),
  grove(-16, 112),
  grove(4, 123),
  grove(-10, 136),
  grove(-23, -24),
]
for (const x of [-21, 21]) for (const z of [54, 75, 94, 121]) trees.push(grove(x, z))
const heaps = [
  [8.7, 2, 19.9],
  [-9.6, 3, 20.6],
  [9.6, 4, 32.7],
  [-9.5, 4, 38.7],
  [17, 5, 45],
  [23, 3, -23],
].map(([x, y, z]) => new Vector3(x, y, z))

export function levelAt(distance: number, range: number) {
  return (
    (1 - MathUtils.smoothstep(distance, range * 0.58, range)) /
    (1 + Math.max(0, distance - 1.6) * 0.23)
  )
}

function bank(ctx: AudioContext) {
  const samples = new Map<string, AudioBuffer>()
  async function load(name: string) {
    try {
      const res = await fetch('/audio/meteor-ambience/' + name + '.mp3')
      if (!res.ok) throw new Error(name)
      samples.set(name, await ctx.decodeAudioData(await res.arrayBuffer()))
    } catch (error) {
      console.warn('Meteor City · ambiance', error)
    }
  }
  for (const name of ['draft', 'canopy']) void load(name)
  for (let i = 0; i < 4; i++)
    for (const type of ['scrap', 'soil', 'wood', 'gravel', 'leaves', 'stone', 'metal'])
      void load(type + i)
  return samples
}

function field(ctx: AudioContext) {
  const output = ctx.createGain(),
    room = roomOutput(ctx, output)
  output.connect(ctx.destination)
  const samples = bank(ctx)
  const playing = new Set<Playing>()
  const loops = new Map<Sound, Playing>()
  function start(sound: Sound) {
    const buffer = samples.get(sound.clip)
    if (!buffer) return
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      pan = ctx.createPanner()
    const item = { sound, source, gain, pan }
    pan.panningModel = 'HRTF'
    pan.rolloffFactor = 0
    gain.gain.value = 0
    source.buffer = buffer
    source.loop = sound.loop
    source.playbackRate.value = 0.91 + Math.random() * 0.18
    source.connect(gain).connect(pan).connect(output)
    if (!sound.loop) gain.connect(room.send)
    source.onended = () => {
      playing.delete(item)
      gain.disconnect()
      pan.disconnect()
      source.disconnect()
    }
    playing.add(item)
    if (sound.loop) loops.set(sound, item)
    source.start(0, sound.loop ? Math.random() * buffer.duration : 0)
  }
  function loop(s: Sound, on: boolean) {
    const old = loops.get(s)
    if (on && !old) start(s)
    if (!on && old) {
      loops.delete(s)
      playing.delete(old)
      old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.065)
      old.source.stop(ctx.currentTime + 0.35)
    }
  }
  function update(camera: PerspectiveCamera) {
    const now = ctx.currentTime
    for (const { pan, gain, sound } of playing) {
      const p = relativeVoice(sound.at, camera, false)
      const level = levelAt(p.length(), sound.range) * sound.level
      gain.gain.setTargetAtTime(level, now, sound.loop ? 0.18 : 0.002)
      pan.positionX.setTargetAtTime(p.x, now, 0.012)
      pan.positionY.setTargetAtTime(p.y, now, 0.012)
      pan.positionZ.setTargetAtTime(p.z, now, 0.012)
    }
  }
  function clear() {
    for (const item of playing) item.source.stop()
    playing.clear()
    loops.clear()
    room.enter('')
  }
  return { start, loop, clear, update, room, output }
}

export function soundscape(ctx: AudioContext, scene: Scene) {
  const mix = field(ctx),
    steps = footfalls(scene)
  const draft = { at: new Vector3(), clip: 'draft', range: 15, level: 0.085, loop: true }
  let next = 0,
    previous = -1
  const last = new Map<string, number>()
  function variant(name: string) {
    const index = ((last.get(name) ?? 0) + 1 + Math.floor(Math.random() * 3)) % 4
    last.set(name, index)
    return name + index
  }
  function impact(step: Impact) {
    mix.start({ ...step, clip: variant(step.kind), loop: false, range: 12 })
  }
  function clatter(p: Vector3) {
    if (ctx.currentTime < next) return
    const near = heaps.filter((at) => at.distanceTo(p) < 18)
    if (!near.length) return
    const index =
      (previous + 1 + Math.floor(Math.random() * Math.max(1, near.length - 1))) % near.length
    previous = index
    mix.start({ at: near[index], clip: variant('scrap'), level: 0.36, range: 21, loop: false })
    next = ctx.currentTime + 3.6 + Math.random() * 6.2
  }
  let ducked = false
  function update(v: ListenerFrame, talking: boolean) {
    if (talking !== ducked) {
      ducked = talking
      mix.output.gain.setTargetAtTime(talking ? 0.54 : 1, ctx.currentTime, talking ? 0.06 : 0.32)
    }
    mix.room.enter(v.place)
    const outdoors = v.area === 'city' && v.place !== 'eglise'
    const p = v.camera.position
    draft.at.copy(p).add(new Vector3(3, 3, -2))
    mix.loop(draft, outdoors)
    for (const tree of trees) mix.loop(tree, outdoors && tree.at.distanceTo(p) < tree.range)
    if (outdoors) clatter(p)
    if (v.walking !== false) steps.update(v, impact)
    mix.update(v.camera)
  }
  function reset() {
    mix.clear()
    steps.reset()
    next = ctx.currentTime + 1.25
  }
  reset()
  return { update, reset }
}
