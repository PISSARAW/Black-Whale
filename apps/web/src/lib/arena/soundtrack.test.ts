import { afterEach, describe, expect, it, vi } from 'vitest'
import { initialCombatState } from '../combat/types'
import {
  setCurrentGraph,
  setCurrentRoomKey,
  type Graph,
} from '@black-whale/scene-kit/audio/steps/graph'
import { releaseSteps, roomAudioNeeded, stopSteps } from '../audio/steps'
import { setListener, type Place } from '@black-whale/scene-kit/audio/space'
import { playArenaImpact, playArenaHatsu, arenaHatsuAudioSignature } from './audio'
import { ArenaSoundtrack, enterArenaSound, exertion, rhythm } from './soundtrack'
import { hatsuById } from '../nen/hatsuRegistry'

const output = vi.hoisted(() => ({ effects: vi.fn(), music: vi.fn() }))
vi.mock('../audio/ambient', async () => {
  const { writable } = await import('svelte/store')
  return { ambientPlaying: writable(false), hatsuAudioGraph: output.effects }
})
vi.mock('@black-whale/scene-kit/audio/output', () => ({
  outputBus: output.music,
  audioLevel: () => 1,
}))

function harness() {
  const nodes: ReturnType<typeof node>[] = []
  function node() {
    const param = () => ({
      value: 0,
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    })
    return {
      gain: param(),
      frequency: param(),
      Q: param(),
      positionX: param(),
      positionY: param(),
      positionZ: param(),
      start: vi.fn(),
      stop: vi.fn(),
      connect: vi.fn((target: unknown) => target),
    }
  }
  function createPanner() {
    const pan = node()
    nodes.push(pan)
    return pan
  }
  const context = {
    currentTime: 3,
    createPanner,
    createBiquadFilter: node,
    createGain: node,
    createOscillator: vi.fn(node),
    createBufferSource: vi.fn(node),
  }
  const graph = { context, muffle: node(), send: node(), dry: node() } as unknown as Graph
  setCurrentGraph(graph)
  output.effects.mockReturnValue(graph)
  output.music.mockReturnValue(node())
  vi.stubGlobal('document', { hidden: false })
  setListener({ at: [0, 0], heading: 0, pitch: 0, spaceId: 'hall' })
  return { nodes, context }
}

afterEach(() => {
  setCurrentGraph(null)
  setCurrentRoomKey('')
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

const close: Place = { at: [2, 0], spaceId: 'hall' }
describe('Arena sound', () => {
  it('respects explicit silence and releases the scene without changing the preference', () => {
    const setItem = vi.fn()
    vi.stubGlobal('localStorage', { getItem: () => 'off', setItem })
    enterArenaSound()
    playArenaImpact('clean', close)
    expect(output.effects).not.toHaveBeenCalled()
    releaseSteps()
    expect(setItem).not.toHaveBeenCalled()
    stopSteps()
    expect(setItem).toHaveBeenCalledWith('black-whale:tour-sound', 'off')
  })
  it('loads the current room even after a silent arrival', () => {
    expect(roomAudioNeeded('hall')).toBe(false)
    harness()
    expect(roomAudioNeeded('hall')).toBe(true)
    setCurrentRoomKey('hall')
    expect(roomAudioNeeded('hall')).toBe(false)
    expect(roomAudioNeeded('warehouse')).toBe(true)
  })
  it('places contacts in ear space and shares a panner for both notes of a cast', () => {
    const { nodes, context } = harness()
    playArenaImpact('clean', null)
    playArenaImpact('miss', close)
    expect(nodes).toHaveLength(0)
    playArenaImpact('critical', close)
    expect(nodes[0].positionX.value).toBe(2)
    setListener({ at: [0, 0], heading: Math.PI, pitch: 0, spaceId: 'hall' })
    const profile = hatsuById('bungee-gum')!
    playArenaHatsu('bind', profile, close)
    expect(nodes).toHaveLength(2)
    expect(nodes[1].positionX.value).toBeCloseTo(-2)
    const accent = context.createOscillator.mock.results[2].value
    expect(accent.start).toHaveBeenCalledWith(3 + arenaHatsuAudioSignature(profile).delay / 1000)
  })
  it('varies tempo with range and breath with wounds and aura', () => {
    const view = initialCombatState()
    view.player.position = [0, 0]
    expect(rhythm(view, null)).toBeNull()
    expect(rhythm(view, { ...close, at: [11, 0] })).toBeNull()
    expect(rhythm(view, close)!.bpm).toBeGreaterThan(rhythm(view, { ...close, at: [6, 0] })!.bpm)
    expect(exertion({ ...view.player, openWounds: 1 })).toBeGreaterThan(exertion(view.player))
    expect(exertion({ ...view.player, aura: 0 })).toBe(1)
  })
  it('sounds a grounded stride once and keeps airborne movement quiet', () => {
    const { nodes } = harness()
    const sound = new ArenaSoundtrack()
    const view = initialCombatState()
    view.opponent.position = close.at
    sound.update(view, close)
    const moved = { ...view, opponent: { ...view.opponent, position: [3, 0] as const } }
    const target = { ...close, at: moved.opponent.position }
    sound.update(moved, target)
    sound.update(moved, target)
    expect(nodes).toHaveLength(1)
    sound.update({ ...view, opponent: { ...view.opponent, height: 1 } }, close)
    expect(nodes).toHaveLength(1)
  })
  it('never retriggers in hitstop or reveals hidden movement, and stops on pause', () => {
    const { context, nodes } = harness()
    const sound = new ArenaSoundtrack()
    const view = initialCombatState()
    view.player.position = [0, 0]
    view.opponent.position = close.at
    sound.update(view, close)
    sound.update({ ...view, hitstop: 0.1 }, close)
    expect(context.createOscillator).toHaveBeenCalledTimes(1)
    expect(context.createBufferSource).toHaveBeenCalledTimes(1)
    sound.update({ ...view, opponent: { ...view.opponent, position: [9, 0] } }, null)
    expect(context.createOscillator.mock.results[0].value.stop).toHaveBeenCalledWith()
    sound.update(view, close)
    expect(nodes).toHaveLength(0)
    sound.update(null, null)
    expect(context.createBufferSource.mock.results[0].value.stop).toHaveBeenCalledWith()
  })
})
