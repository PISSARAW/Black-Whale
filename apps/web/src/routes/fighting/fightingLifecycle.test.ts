import { writable } from 'svelte/store'
import { createFightTaps } from './fightTaps'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountFightingPage } from './fightingLifecycle'
import { createFightState } from '@black-whale/clash/fightState'
import { EMPTY_INPUT } from '@black-whale/clash/types'

vi.mock('./fightingEvents', () => ({ listenFightEvents: () => () => {} }))
vi.mock('$lib/fighting/combatSchool', () => ({
  advanceCombatSchool: ({ state }: { state: unknown }) => state,
}))

let nextFrame: FrameRequestCallback
beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextFrame = callback
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
})
afterEach(() => vi.unstubAllGlobals())

describe('gamepad actions at the page frame boundary', () => {
  it.each(['start', 'pause'] as const)('keeps the state produced by gamepad %s', (action) => {
    let state = createFightState('kurapika', 'hisoka')
    let paused = false
    const update = vi.fn((next: typeof state) => {
      state = next
    })
    const options = {
      controls: {
        taps: createFightTaps(),
        poll: () => {
          if (action === 'start') state = { ...state, phase: 'fighting' }
          else paused = true
        },
        combine: () => EMPTY_INPUT,
      },
      practice: { opponentInput: () => EMPTY_INPUT },
      match: { replays: { active: false } },
      read: () => ({ state, paused, active: true, input: EMPTY_INPUT, opponentInput: EMPTY_INPUT }),
      update,
    } as unknown as Parameters<typeof mountFightingPage>[0]
    const stop = mountFightingPage(options)
    nextFrame(performance.now() + 16)
    if (action === 'start') {
      expect(state.phase).toBe('fighting')
      expect(update).toHaveBeenCalledOnce()
    } else {
      expect(paused).toBe(true)
      expect(update).not.toHaveBeenCalled()
    }
    stop()
  })
})

it('reconstructs a pending seek in the pause menu without resuming playback', () => {
  const state = createFightState('kurapika', 'hisoka')
  const store = writable({ playback: { seeking: true } })
  const advance = vi.fn(() => state)
  const update = vi.fn()
  const stop = mountFightingPage({
    controls: { poll: vi.fn() },
    match: { replays: { active: true, subscribe: store.subscribe, advance } },
    read: () => ({ state, paused: true, active: true }),
    update,
  } as unknown as Parameters<typeof mountFightingPage>[0])
  nextFrame(performance.now() + 16)
  expect(advance).toHaveBeenCalledWith(0)
  expect(update).toHaveBeenCalledWith(state)
  store.set({ playback: { seeking: false } })
  nextFrame(performance.now() + 32)
  expect(advance).toHaveBeenCalledOnce()
  stop()
})
