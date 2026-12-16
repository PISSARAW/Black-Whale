import { describe, expect, it } from 'vitest'
import { STRIKE_RANGE } from '../combat/resolve'
import { initialCombatState } from '../combat/types'
import { advanceArena } from './ai'
import { type Sighting } from './intel'
import { closeEstimate, emptyNotebook, observe, predict, rangeEvidence } from './notebook'
import { forkReplayAtTick } from './replay/branch'
import { playReplay, replayWithNotebook } from './replay/player'
import { ArenaRecorder } from './replay/recorder'

const cast: Sighting = {
  at: 1,
  gap: STRIKE_RANGE,
  nature: 'enhance',
  hit: false,
  condition: 'expired',
  cost: null,
  recovery: null,
  duration: null,
}

function recording(hidden = false) {
  const initial = initialCombatState()
  initial.clock = 3.14
  initial.opponent.in = hidden
  initial.player.en = 8
  initial.player.position = [0, 0]
  initial.opponent.position = [4, 0]
  const setup = {
    playerAt: initial.player.position,
    opponentAt: initial.opponent.position,
    terrain: initial.terrain,
  }
  const recorder = new ArenaRecorder({
    setup,
    initialState: initial,
    doctrine: 'counter',
    difficulty: 'fighter',
  })
  let book = predict(emptyNotebook(), 'close')
  const state = advanceArena(initial, 1 / 60, {
    onSighting: (seen) => {
      book = observe(book, seen)
    },
  })
  recorder.advance()
  return { book, replay: recorder.finish(state) }
}

describe('duel notebook', () => {
  it('changes and cancels predictions without modifying existing records', () => {
    const first = predict(emptyNotebook(), 'close')
    const revised = predict(first, 'far')
    expect(first.pending).toBe('close')
    expect(revised.pending).toBe('far')
    expect(predict(revised, 'far')).toEqual(emptyNotebook())
  })
  it('settles once at the inclusive melee boundary, including non-contact effects', () => {
    const correct = observe(predict(emptyNotebook(), 'close'), cast)
    const next = observe(correct, { ...cast, at: 2, gap: 8 })
    expect(next).toMatchObject({
      pending: null,
      tests: 1,
      correct: 1,
      total: 2,
      lastTest: { at: 1, actual: 'close' },
    })
    const wrong = observe(predict(next, 'close'), { ...cast, at: 3, gap: STRIKE_RANGE + 0.01 })
    expect(wrong).toMatchObject({
      tests: 2,
      correct: 1,
      lastTest: { at: 3, actual: 'far', prediction: 'close' },
    })
  })
  it('uses only seen samples, moderates small samples and updates on counterexamples', () => {
    const first = observe(emptyNotebook(), cast)
    expect(closeEstimate(first)).toBeNull()
    const second = observe(first, { ...cast, at: 2 })
    expect(closeEstimate(second)).toBe(75)
    const third = observe(second, { ...cast, at: 3, gap: 5, condition: null })
    expect(closeEstimate(third)).toBe(60)
    expect(third.notes[0].condition).toBeNull()
    expect(third.notes[0].cost).toBeNull()
  })
  it('withdraws a range restriction on the first conflicting cast, even after history rolls over', () => {
    let book = observe(emptyNotebook(), cast)
    expect(rangeEvidence(book.notes[0])).toBe('single')
    book = observe(book, { ...cast, at: 2 })
    expect(rangeEvidence(book.notes[0])).toBe('close')
    for (let at = 3; at < 12; at++) book = observe(book, { ...cast, at, gap: 6 })
    expect(rangeEvidence(book.notes[0])).toBe('both')
    expect(book.notes[0].closeCasts).toBe(2)
    expect(book.recent.every((entry) => entry.actual === 'far')).toBe(true)
  })
  it('separates effects and avoids inferring a restriction from a distance label', () => {
    const bind: Sighting = { ...cast, nature: 'bind', gap: 4, condition: 'free' }
    const twice = observe(observe(emptyNotebook(), bind), { ...bind, at: 2 })
    expect(rangeEvidence(twice.notes[0])).toBe('far')
    const different = observe(twice, {
      ...cast,
      nature: 'barrage',
      condition: 'outside',
      gap: 6,
      at: 3,
    })
    expect(rangeEvidence(different.notes[0])).toBeNull()
    expect(rangeEvidence(different.notes[1])).toBe('far')
  })
  it('retains the six most recent observations while keeping the full sample size', () => {
    let book = emptyNotebook()
    for (let at = 1; at <= 10; at++) book = observe(book, { ...cast, at })
    expect(book.recent.map((entry) => entry.at)).toEqual([10, 9, 8, 7, 6, 5])
    expect(book.total).toBe(10)
    expect(book.notes[0].count).toBe(10)
  })
  it('never scores or reconstructs an activation hidden by In, even inside En', () => {
    const { book, replay } = recording(true)
    expect(playReplay(replay).state.opponent.empowered).toBeGreaterThan(0)
    expect(book).toEqual(predict(emptyNotebook(), 'close'))
    expect(replayWithNotebook(replay).book).toEqual(emptyNotebook())
  })
  it('rebuilds observations up to the fork, excluding local guesses and future casts', () => {
    const { book, replay } = recording()
    expect(book.tests).toBe(1)
    expect(forkReplayAtTick(replay, 0).book).toEqual(emptyNotebook())
    const branch = forkReplayAtTick(replay, 1)
    expect(branch.book.notes).toEqual(book.notes)
    expect(branch.book.total).toBe(1)
    expect(branch.book.tests).toBe(0)
    expect(branch.book.recent[0].prediction).toBeNull()
    expect(branch.state).toEqual(playReplay(replay).state)
    expect(branch.recorder.finish(branch.state).checksum).toEqual(replay.checksum)
  })
})
