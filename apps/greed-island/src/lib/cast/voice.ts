import { base } from '$app/paths'
import { envelope } from '../audio/envelope'
import type { CastGroup, CastSilhouette } from '@black-whale/island-kit/cast/types'
import elevenIndex from './voiceElevenV3.json'
import interactionIndex from './voiceInteractions.json'
import islandPreviewIndex from './voicePreviewsOnIsland.json'
import otherPreviewIndex from './voicePreviewsOther.json'

type VoiceAction = 'preview' | 'address' | 'test'
type PlaybackSource = 'eleven-v3' | 'kokoro' | 'ambience' | 'unavailable' | 'stopped'

type CastAudioOptions = {
  id: string
  name: string
  action: VoiceAction
  group: CastGroup
  silhouette?: CastSilhouette
}

const soundProfiles = {
  players: { root: 196, steps: [0, 7, 3], wave: 'triangle', decay: 0.29 },
  masters: { root: 261.63, steps: [0, 7, 12], wave: 'sine', decay: 0.48 },
  creatures: { root: 110, steps: [0, -3, -7], wave: 'triangle', decay: 0.46 },
  outside: { root: 146.83, steps: [0, 3, 5], wave: 'sine', decay: 0.38 },
} satisfies Record<
  CastGroup,
  { root: number; steps: number[]; wave: OscillatorType; decay: number }
>

const silhouettePitch = { small: 1.18, lean: 1.06, average: 1, broad: 0.84, creature: 0.76 }

type ActiveSound = {
  clip?: HTMLAudioElement
  ambience?: GainNode
}

type VoiceClip = { line: string; start: number; end: number }

const voicePreviews: Partial<Record<string, VoiceClip>> = {
  ...islandPreviewIndex,
  ...otherPreviewIndex,
}
const voiceInteractions: Partial<Record<string, { address?: VoiceClip; test?: VoiceClip }>> =
  interactionIndex
type ElevenClip = { file: string; line?: string }
const elevenClips: Partial<Record<string, Partial<Record<VoiceAction, ElevenClip>>>> = elevenIndex

let activeSound: ActiveSound | undefined
let audioContext: AudioContext | undefined

function voiceClip(id: string, action: VoiceAction) {
  return action === 'preview' ? voicePreviews[id] : voiceInteractions[id]?.[action]
}

export function castPreviewLine(id: string) {
  return elevenClips[id]?.preview?.line ?? voicePreviews[id]?.line
}

export function castInteractionLine(id: string, action: 'address' | 'test') {
  return elevenClips[id]?.[action]?.line
}

function nameSeed(name: string) {
  let seed = 0
  for (const letter of name) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0
  return seed
}

function addMotifNote(
  context: AudioContext,
  bus: GainNode,
  note: {
    at: number
    hz: number
    wave: OscillatorType
    decay: number
  },
) {
  const oscillator = context.createOscillator()
  oscillator.type = note.wave
  oscillator.frequency.value = note.hz
  const gain = envelope(context, note.at, { hit: 0.052, attack: 0.035, release: note.decay })
  oscillator.connect(gain).connect(bus)
  oscillator.start(note.at)
  oscillator.stop(note.at + note.decay + 0.04)
  oscillator.onended = () => {
    oscillator.disconnect()
    gain.disconnect()
  }
}

function startAmbience(options: CastAudioOptions, sound: ActiveSound) {
  if (typeof AudioContext === 'undefined') return false
  try {
    const context = (audioContext ??= new AudioContext())
    const bus = context.createGain()
    bus.connect(context.destination)
    sound.ambience = bus
    void context.resume().catch(() => bus.disconnect())

    const motif = soundProfiles[options.group]
    const seed = nameSeed(options.name)
    const silhouette = options.silhouette ?? 'average'
    const root = motif.root * silhouettePitch[silhouette] * 2 ** ((seed % 12) / 12)
    const at = context.currentTime + 0.028
    const spacing = 0.115 + (seed % 9) * 0.012
    for (const [index, step] of motif.steps.entries()) {
      addMotifNote(context, bus, {
        at: at + index * spacing,
        hz: root * 2 ** (step / 12),
        wave: motif.wave,
        decay: motif.decay,
      })
    }
    return true
  } catch {
    sound.ambience?.disconnect()
    return false
  }
}

function startClip(segment: VoiceClip, sound: ActiveSound) {
  const clip = new Audio(`${base}/audio/island-cast/kokoro-fr.mp3`)
  clip.volume = 0.8
  clip.currentTime = segment.start
  clip.ontimeupdate = () => {
    if (clip.currentTime >= segment.end) clip.pause()
  }
  sound.clip = clip
  return clip.play().then(
    () => true,
    () => false,
  )
}

function startElevenClip({ file }: ElevenClip, sound: ActiveSound) {
  const clip = new Audio(`${base}/audio/island-cast/eleven-v3/${file}`)
  clip.volume = 0.8
  sound.clip = clip
  return clip.play().then(
    () => true,
    () => false,
  )
}

export function stopCastAudio() {
  const sound = activeSound
  activeSound = undefined
  if (sound?.clip) {
    sound.clip.pause()
    sound.clip.ontimeupdate = null
  }
  sound?.ambience?.disconnect()
}

export async function playCastAudio(options: CastAudioOptions): Promise<PlaybackSource> {
  if (typeof window === 'undefined') return 'unavailable'
  stopCastAudio()
  const sound: ActiveSound = {}
  activeSound = sound
  const eleven = elevenClips[options.id]?.[options.action]
  if (eleven) {
    const started = await startElevenClip(eleven, sound)
    if (activeSound !== sound) return 'stopped'
    if (started) return 'eleven-v3'
  }
  const recorded = voiceClip(options.id, options.action)
  if (recorded) {
    const started = await startClip(recorded, sound)
    if (activeSound !== sound) return 'stopped'
    return started ? 'kokoro' : 'unavailable'
  }
  return startAmbience(options, sound) ? 'ambience' : 'unavailable'
}
