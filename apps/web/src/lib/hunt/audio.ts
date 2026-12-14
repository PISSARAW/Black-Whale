import { hatsuAudioGraph } from '$lib/audio/ambient'
import { isOver } from './outcome'
import type { HuntState } from './state'

export type HuntCue =
  | 'step'
  | 'diversion'
  | 'en'
  | 'nen'
  | 'bungee-gum'
  | 'parallel-future'
  | 'dowsing-chain'
  | 'trap'
  | 'contact'
  | 'outcome'

let muted = true
let volume = 0.35

export function huntAudioState() {
  return { muted, volume }
}

export function configureHuntAudio(next: { muted?: boolean; volume?: number }) {
  if (next.muted !== undefined) muted = next.muted
  if (next.volume !== undefined) volume = Math.max(0, Math.min(1, next.volume))
}

export async function enableHuntAudio(): Promise<void> {
  const graph = hatsuAudioGraph()
  if (!graph) return
  await graph.context.resume()
  muted = false
}

export function closeHuntAudio(): void {}

export function playHuntCue(cue: HuntCue, strength = 1): void {
  const graph = hatsuAudioGraph()
  if (!graph || muted || graph.context.state !== 'running') return
  const now = graph.context.currentTime
  const oscillator = graph.context.createOscillator()
  const gain = graph.context.createGain()
  const [frequency, duration, wave] = huntCueSignature(cue)
  oscillator.type = wave
  oscillator.frequency.setValueAtTime(frequency, now)
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * 0.72), now + duration)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * strength * 0.12), now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  oscillator.connect(gain).connect(graph.muffle)
  oscillator.start(now)
  oscillator.stop(now + duration)
}

type CueSignature = [number, number, OscillatorType]

const CUE_SIGNATURES: Record<HuntCue, CueSignature> = {
  step: [88, 0.11, 'triangle'],
  diversion: [540, 0.26, 'triangle'],
  en: [180, 0.7, 'sine'],
  nen: [320, 0.18, 'triangle'],
  'bungee-gum': [145, 0.32, 'square'],
  'parallel-future': [760, 0.9, 'sine'],
  'dowsing-chain': [1180, 0.55, 'triangle'],
  trap: [110, 0.28, 'square'],
  contact: [75, 0.8, 'sawtooth'],
  outcome: [240, 1.1, 'triangle'],
}

export function huntCueSignature(cue: HuntCue): CueSignature {
  return [...CUE_SIGNATURES[cue]]
}

export function playHuntTick(before: HuntState, game: HuntState): void {
  playMovementCues(before, game)
  if (!before.duel && game.duel) playHuntCue('contact')
  if (!isOver(before.outcome) && isOver(game.outcome)) playHuntCue('outcome')
  for (const event of game.log.slice(before.log.length)) {
    if (event.kind === 'feltEn') playHuntCue('en')
    if (event.kind === 'sprungEntrave') playHuntCue('trap')
  }
}

function playMovementCues(before: HuntState, game: HuntState): void {
  if (
    game.hunter.royal &&
    game.feedback.footsteps &&
    !game.duel &&
    Math.floor(game.clock / 0.44) > Math.floor(before.clock / 0.44)
  )
    playHuntCue('step', game.feedback.footsteps.nearness)
  if (
    game.diversionAt !== undefined &&
    before.clock < game.diversionAt &&
    game.clock >= game.diversionAt
  )
    playHuntCue('diversion')
}
