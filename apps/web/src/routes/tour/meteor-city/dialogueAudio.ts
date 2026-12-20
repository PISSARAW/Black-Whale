import { Vector3, type Object3D, type Scene, type PerspectiveCamera } from 'three'
import { soundtrack } from './soundtrack'
import { soundscape } from './soundscape'
import type { ListenerFrame } from './footfalls'
import { relativeVoice, spatialVoice } from './spatialVoice'
import { expression, speakingFace } from './speakingFace'
import { voiceKey } from './voiceKey'
import type { ChildId } from './roaming'

type Line = { id: ChildId; text: string; language: 'fr' | 'en' }
type Face = ReturnType<typeof speakingFace>

function meter(context: AudioContext) {
  const node = context.createAnalyser()
  node.fftSize = 1024
  node.smoothingTimeConstant = 0.25
  const space = spatialVoice(context)
  node.connect(space.input)
  const samples = new Float32Array(node.fftSize)
  const spectrum = new Uint8Array(node.frequencyBinCount)
  function shape(time: number) {
    node.getFloatTimeDomainData(samples)
    node.getByteFrequencyData(spectrum)
    let energy = 0,
      low = 0,
      high = 0
    for (const sample of samples) energy += sample * sample
    const hz = context.sampleRate / node.fftSize
    for (let i = 1; i * hz < 4000 && i < spectrum.length; i++) {
      if (i * hz < 950) low += spectrum[i]
      else high += spectrum[i]
    }
    const rms = Math.sqrt(energy / samples.length)
    return {
      time,
      open: Math.min(1, Math.max(0, (rms - 0.007) * 7.5)),
      round: Math.min(1, low / (1 + high)),
    }
  }
  return { node, shape, space }
}

export function createDialogueAudio(
  scene: Scene,
  status: (voices: boolean, ambient: boolean, music: boolean) => void,
) {
  let context: AudioContext | undefined, analyser: ReturnType<typeof meter> | undefined
  let source: AudioBufferSourceNode | undefined
  let line: Line | null = null,
    face: Face | undefined
  let environment: ReturnType<typeof soundscape> | undefined
  let music = true
  let score: ReturnType<typeof soundtrack> | undefined
  function musicOn(on: boolean) {
    music = on
    if (!on) score?.stop()
    if (context?.state === 'running') status(enabled, ambient, music)
    else if (on) void unlock()
  }
  let ambient = true
  function ambience(on: boolean) {
    ambient = on
    if (!on) environment?.reset()
    if (context?.state === 'running') status(enabled, ambient, music)
    else if (on) void unlock()
  }
  function surroundings(v: ListenerFrame) {
    if (document.hidden) return
    if (ambient) environment?.update(v, !!source)
    if (music) score?.update(v, !!source || loading)
  }
  let loading = false
  let enabled = true,
    closed = false,
    started = 0,
    ticket = 0
  const mouth = new Vector3()
  let listener: PerspectiveCamera | undefined,
    place = '',
    self = ''
  const faces = new WeakMap<Object3D, Face>()
  const cache = new Map<string, AudioBuffer>()
  function stop() {
    ticket++
    loading = false
    if (source) {
      source.onended = null
      source.stop()
      source.disconnect()
      source = undefined
    }
    face?.('neutral', null)
    face = undefined
  }
  async function load(ctx: AudioContext, clip: Line) {
    const prefix = clip.language === 'en' ? 'en/' : ''
    const path = `/audio/meteor-city/${prefix}${clip.id}/${voiceKey(clip.text)}.mp3`
    const cached = cache.get(path)
    if (cached) return cached
    const response = await fetch(path)
    if (!response.ok) throw new Error('Missing clip ' + path)
    const result = await ctx.decodeAudioData(await response.arrayBuffer())
    if (cache.size >= 14) cache.delete(cache.keys().next().value!)
    cache.set(path, result)
    return result
  }
  async function play(clip: Line, ctx: AudioContext, request: number) {
    loading = true
    try {
      const buffer = await load(ctx, clip)
      if (request !== ticket || !analyser) return
      source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(analyser.node)
      source.onended = () => {
        if (request === ticket) stop()
      }
      analyser.space.reset()
      locate()
      started = ctx.currentTime
      source.start()
    } catch (error) {
      if (request === ticket) console.warn('Meteor City · voix', error)
    } finally {
      if (request === ticket) loading = false
    }
  }
  function say(value: Line | null) {
    stop()
    line = value
    if (value && enabled && context?.state === 'running' && !document.hidden)
      void play(value, context, ticket)
  }
  async function unlock() {
    if (closed || context?.state === 'running') return
    try {
      if (!context) {
        context = new AudioContext()
        analyser = meter(context)
        environment = soundscape(context, scene)
        score = soundtrack(context)
      }
      await context.resume()
      if (closed) return
      status(enabled, ambient, music)
      if (enabled) say(line)
    } catch {
      status(false, false, false)
    }
  }
  function toggle() {
    if (context?.state === 'running' && enabled) {
      analyser?.space.silence()
      enabled = false
      status(false, ambient, music)
      stop()
    } else {
      enabled = true
      if (context?.state === 'running') {
        status(true, ambient, music)
        say(line)
      } else void unlock()
    }
  }
  function locate() {
    if (!listener || !line || !analyser) return
    const name = 'meteor-city-' + line.id + '-child'
    const actor = scene.children.find((child) => child.name === name)
    if (!actor) return
    const lips = actor.getObjectByName('face-mouth')
    if (lips) lips.getWorldPosition(mouth)
    else actor.getWorldPosition(mouth).y += 1.35
    analyser.space.position(relativeVoice(mouth, listener, line.id === self), place)
    return actor
  }
  function animate(camera: PerspectiveCamera, district: string, identity: string) {
    listener = camera
    self = identity
    if (place !== district) analyser?.space.silence()
    place = district
    if (!context || !source || !analyser || !line) return
    const actor = locate()
    if (!actor) return
    if (!faces.has(actor)) faces.set(actor, speakingFace(actor))
    face = faces.get(actor)!
    face(expression(line.text), analyser.shape(context.currentTime - started))
  }
  function visibility() {
    if (document.hidden) {
      score?.stop()
      environment?.reset()
      stop()
      analyser?.space.silence()
    }
  }
  document.addEventListener('visibilitychange', visibility)
  function dispose() {
    closed = true
    score?.stop()
    environment?.reset()
    document.removeEventListener('visibilitychange', visibility)
    stop()
    void context?.close()
  }
  return {
    musicOn,
    ambience,
    surroundings,
    reset: () => environment?.reset(),
    busy: () => loading || !!source,
    say,
    unlock,
    toggle,
    animate,
    dispose,
  }
}
