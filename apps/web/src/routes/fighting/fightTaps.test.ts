import { describe, expect, it } from 'vitest'
import { EMPTY_INPUT } from '@black-whale/clash/types'
import { createFightTaps } from './fightTaps'
import { dispatchPlayerAttackKey, resetKeyboardChords } from './fightingKeyboard'

describe('short presses crossing the simulation boundary', () => {
  it.each(['jump', 'burst', 'context', 'kameo'] as const)(
    'delivers %s once to the correct seat',
    (key) => {
      const taps = createFightTaps()
      const pressed = taps.change('opponent', EMPTY_INPUT, { key, active: true })
      const released = taps.change('opponent', pressed, { key, active: false })
      taps.sample('opponent', released, false)
      expect(taps.sample('player', EMPTY_INPUT, true)[key]).toBeFalsy()
      expect(taps.sample('opponent', released, true)[key]).toBe(true)
      expect(taps.sample('opponent', released, true)[key]).toBeFalsy()
    },
  )
  it('retains a gamepad pulse at 120 Hz without retaining direction or guard', () => {
    const taps = createFightTaps()
    taps.sample('player', { ...EMPTY_INPUT, jump: true, left: true, guard: true }, false)
    expect(taps.sample('player', EMPTY_INPUT, true)).toEqual({ ...EMPTY_INPUT, jump: true })
    taps.sample('player', { ...EMPTY_INPUT, jump: true }, false)
    taps.clear()
    expect(taps.sample('player', EMPTY_INPUT, true)).toEqual(EMPTY_INPUT)
  })
  it('releases the keyboard burst chord after its pulse', () => {
    resetKeyboardChords()
    const taps = createFightTaps()
    let input = { ...EMPTY_INPUT, guard: true }
    for (const key of ['j', 'k'])
      dispatchPlayerAttackKey({ key, preventDefault() {} } as KeyboardEvent, true, {
        input,
        control: (key, active) => {
          input = taps.change('player', input, { key, active })
        },
        onMove: () => {},
      })
    resetKeyboardChords()
    expect(taps.sample('player', input, true).burst).toBe(true)
    expect(taps.sample('player', input, true).burst).toBe(false)
  })
})
