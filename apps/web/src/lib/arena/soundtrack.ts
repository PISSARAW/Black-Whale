import { get } from 'svelte/store'
import { ambientPlaying } from '../audio/ambient'
import { outputBus } from '../audio/output'
import { emissionTarget, soundedFrom, type Place } from '../audio/space'
import { currentGraph, isMuffled, type Graph } from '../audio/steps/graph'
import { renderFootstep } from '../audio/steps/voices'
import { startSteps, stepsWereSilenced } from '../audio/steps'
import type { CombatState, FighterState } from '../combat/types'
import { hatsuById } from '../nen/hatsuRegistry'
import { playArenaHatsu, playAuraChange } from './audio'

export function enterArenaSound() {
  if (!stepsWereSilenced() && !currentGraph()) startSteps()
}

export function exertion(player: FighterState) {
  const missing = 1 - player.aura / Math.max(1, player.capacity)
  const hurt = player.openWounds > 0 || player.condition !== 'ready'
  return Math.min(1, Math.max(0, missing) + (hurt ? 0.35 : 0))
}

const pressing = { bpm: 124, notes: [110, 165, 220, 196, 110, 131, 165, 147] }
const approaching = { bpm: 80, notes: [110, 0, 165, 0, 98, 0, 147, 0] }

export function rhythm(view: CombatState, opponent: Place | null) {
  if (!opponent || view.outcome !== 'playing') return null
  const [x, z] = view.player.position
  const distance = Math.hypot(x - opponent.at[0], z - opponent.at[1])
  if (distance > 10) return null
  const close = distance < 3 || !!view.opponent.intent
  return close ? pressing : approaching
}

function breathe(g: Graph, effort: number) {
  const at = g.context.currentTime
  const noise = g.context.createBufferSource()
  noise.buffer = g.grit
  const air = g.context.createBiquadFilter()
  air.type = 'bandpass'
  air.frequency.value = 650 + effort * 550
  const volume = g.context.createGain()
  volume.gain.setValueAtTime(0.0001, at)
  volume.gain.exponentialRampToValueAtTime(0.012 + effort * 0.05, at + 0.17)
  volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.85 - effort * 0.3)
  noise.connect(air).connect(volume).connect(g.dry)
  noise.start(at, 0, 0.86)
  return noise
}

function note(g: Graph, frequency: number) {
  const bus = outputBus('ambient')
  if (!bus || !frequency) return
  const at = g.context.currentTime
  const tone = g.context.createOscillator()
  tone.type = 'triangle'
  tone.frequency.value = frequency
  const envelope = g.context.createGain()
  envelope.gain.setValueAtTime(0.0001, at)
  envelope.gain.exponentialRampToValueAtTime(0.032, at + 0.025)
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.38)
  tone.connect(envelope).connect(bus)
  tone.start(at)
  tone.stop(at + 0.39)
  return tone
}

/** One scheduler per duel. No intervals, backlog or use of the combat RNG. */
export class ArenaSoundtrack {
  private breath?: AudioBufferSourceNode
  private tracked = false
  private breathAt = 0
  private beatAt = 0
  private beat = 0
  private tone?: OscillatorNode
  private previous?: CombatState
  private stride = 0
  private steps = 0

  private silence() {
    this.tone?.stop()
    this.tone = undefined
    this.beatAt = this.beat = 0
  }

  reset() {
    this.silence()
    this.breath?.stop()
    this.breath = undefined
    this.tracked = false
    this.previous = undefined
    this.breathAt = this.stride = this.steps = 0
  }

  update(view: CombatState | null, opponent: Place | null) {
    const graph = currentGraph()
    if (!view || !graph || document.hidden || view.outcome !== 'playing') return this.reset()
    if (view.clock < (this.previous?.clock ?? 0)) this.reset()
    if (view.clock >= this.breathAt) {
      const effort = exertion(view.player)
      this.breath = breathe(graph, effort)
      this.breathAt = view.clock + 3.4 - effort * 2.2
    }
    this.music(graph, view, opponent)
    if (this.previous) this.movement(view, opponent, graph)
    this.tracked = !!opponent
    this.previous = view
  }

  private music(graph: Graph, view: CombatState, opponent: Place | null) {
    const phrase = rhythm(view, opponent)
    if (!phrase || get(ambientPlaying) || isMuffled()) return this.silence()
    if (view.clock < this.beatAt) return
    this.tone = note(graph, phrase.notes[this.beat++ % phrase.notes.length])
    this.beatAt = view.clock + 60 / phrase.bpm
  }

  private movement(view: CombatState, opponent: Place | null, graph: Graph) {
    const before = this.previous!
    if (view.player.mode !== before.player.mode) playAuraChange(view.player.mode, null)
    if (!opponent || !this.tracked) {
      this.stride = 0
      return
    }
    opponentNen(before, view, opponent)
    if (view.opponent.height > 0) return
    const [x, z] = before.opponent.position
    this.stride += Math.hypot(opponent.at[0] - x, opponent.at[1] - z)
    if (this.stride < 0.78) return
    this.stride %= 0.78
    soundedFrom(opponent, () =>
      renderFootstep({ ...graph, dry: emissionTarget(graph), send: undefined }, this.steps++, {}),
    )
  }
}

function opponentNen(before: CombatState, view: CombatState, place: Place) {
  if (view.opponent.mode !== before.opponent.mode) playAuraChange(view.opponent.mode, place)
  const cast = view.opponent.hatsuSequence
  const sequence = cast && cast.lastAt !== before.opponent.hatsuSequence?.lastAt
  const id = view.lastHatsuBySide.opponent
  if (sequence || (id && id !== before.lastHatsuBySide.opponent))
    playArenaHatsu('impact', hatsuById(sequence ? cast.id : id), place)
}
