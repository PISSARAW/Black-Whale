import { base } from '$app/paths'
import { envelope } from '../audio/envelope'
import selectionLines from '../../../../web/src/lib/fighting/audio/selectionLines.json'
import { castId } from './catalogue'
import type { CastGroup, CastSilhouette } from './types'
import islandPreviewIndex from './voicePreviewsOnIsland.json'
import otherPreviewIndex from './voicePreviewsOther.json'

const recordedVoices = import.meta.glob<string>(
  '../../../../web/static/audio/clash-voices/selection/fr-{biscuit,bonolenov,chrollo,feitan,franklin,hisoka,illumi,kalluto,kurapika,leorio,machi,melody,phinks,shizuku}.mp3',
  { eager: true, import: 'default', query: '?url' },
)

type PlaybackSource = 'library' | 'narration' | 'speech' | 'ambience' | 'unavailable' | 'stopped'

type CastAudioOptions = {
  name: string
  line: string
  delivery?: string
  group?: CastGroup
  silhouette?: CastSilhouette
  preferSpeech?: boolean
  nonverbal?: boolean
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
  cancelSpeech?: () => void
}

type VoiceClip = {
  url: string
  line?: string
  segment?: { start: number; end: number }
}

const voicePreviews: Record<string, { line: string; start: number; end: number }> = {
  ...islandPreviewIndex,
  ...otherPreviewIndex,
}

let activeSound: ActiveSound | undefined
let audioContext: AudioContext | undefined
if (typeof window !== 'undefined') window.speechSynthesis?.getVoices()

function voiceKey(name: string) {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()
    .split(/[\s(]/, 1)[0]
}

function libraryVoice(name: string): VoiceClip | undefined {
  const key = voiceKey(name)
  const url = recordedVoices[`../../../../web/static/audio/clash-voices/selection/fr-${key}.mp3`]
  if (url) return { url, line: selectionLines[key as keyof typeof selectionLines]?.[0] }
  const segment = voicePreviews[castId(name)]
  if (!segment) return undefined
  return { url: `${base}/audio/island-cast/previews.mp3`, line: segment.line, segment }
}

export function castLibraryLine(name: string) {
  return libraryVoice(name)?.line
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

    const group = options.group ?? 'players'
    const motif = soundProfiles[group]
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

function startClip({ url, segment }: VoiceClip, sound: ActiveSound) {
  const clip = new Audio(url)
  clip.volume = 0.7
  if (segment) {
    clip.currentTime = segment.start
    clip.addEventListener('timeupdate', () => {
      if (clip.currentTime >= segment.end) clip.pause()
    })
  }
  sound.clip = clip
  return clip.play().then(
    () => true,
    () => false,
  )
}

function makeUtterance(options: CastAudioOptions, voice: SpeechSynthesisVoice) {
  const utterance = new SpeechSynthesisUtterance(options.line)
  const direction = options.delivery ?? ''
  const seed = nameSeed(options.name)
  const tempo = /lent|posé|pesé|étiré/i.test(direction)
    ? 0.86
    : /vite|rapide|pressé|précipité/i.test(direction)
      ? 1.09
      : 0.96
  utterance.voice = voice
  utterance.lang = voice.lang
  utterance.volume = 0.82
  utterance.rate = tempo + (seed % 8) * 0.009
  utterance.pitch = silhouettePitch[options.silhouette ?? 'average'] + ((seed % 11) - 5) * 0.022
  return utterance
}

function startSpeech(options: CastAudioOptions, sound: ActiveSound) {
  if (!options.line.trim() || typeof SpeechSynthesisUtterance === 'undefined') return false
  const synth = window.speechSynthesis
  const voices = synth
    ?.getVoices()
    .filter((voice) => voice.localService && /^fr\b/i.test(voice.lang))
  if (!voices?.length) return false
  const utterance = makeUtterance(options, voices[nameSeed(options.name) % voices.length])

  return new Promise<boolean>((resolve) => {
    const timer = window.setTimeout(cancel, 2_500)
    function settle(started: boolean) {
      window.clearTimeout(timer)
      resolve(started)
    }
    function cancel() {
      sound.cancelSpeech = undefined
      synth.cancel()
      settle(false)
    }
    utterance.onstart = () => settle(true)
    utterance.onerror = () => {
      sound.cancelSpeech = undefined
      settle(false)
    }
    utterance.onend = () => {
      sound.cancelSpeech = undefined
    }
    sound.cancelSpeech = cancel
    try {
      synth.speak(utterance)
    } catch {
      sound.cancelSpeech = undefined
      settle(false)
    }
  })
}

export function stopCastAudio() {
  const sound = activeSound
  activeSound = undefined
  sound?.clip?.pause()
  sound?.cancelSpeech?.()
  sound?.ambience?.disconnect()
}

async function startVoice(options: CastAudioOptions, sound: ActiveSound) {
  const recorded = options.preferSpeech ? undefined : libraryVoice(options.name)
  if (recorded && (await startClip(recorded, sound))) {
    return recorded.segment ? 'narration' : 'library'
  }
  if (activeSound !== sound) return 'stopped'
  return (await startSpeech(options, sound)) ? 'speech' : undefined
}

export async function playCastAudio(options: CastAudioOptions): Promise<PlaybackSource> {
  if (typeof window === 'undefined') return 'unavailable'
  stopCastAudio()
  const sound: ActiveSound = {}
  activeSound = sound
  const ambient = startAmbience(options, sound)
  const voice = options.nonverbal ? undefined : await startVoice(options, sound)
  if (activeSound !== sound) return 'stopped'
  return voice ?? (ambient ? 'ambience' : 'unavailable')
}
