import { expect, it } from 'vitest'
import { addDraft, emptyBook, mergeBooks, validBook, type Draft } from './notebook'
import { initial, presets } from './model'
import { mission } from './missions'
import { demonstrations } from './demonstrations.server'

function draft(title: string): Draft {
  return {
    title,
    profile: initial(),
    steps: presets(true)[1].steps,
    condition: '',
    vow: '',
    counter: '',
    branch: 1,
    stats: { pool: 2000, output: 50, range: 10, seconds: 10, targets: 1, attack: 65 },
  }
}
it('snapshots a design, updates it by title and retains the ten most recent', () => {
  const original = draft('A')
  let all = addDraft([], original)
  original.steps[0].effect = 'edit'
  expect(all[0].steps[0].effect).toBe('Pierre')
  all = addDraft(all, original)
  expect(all).toHaveLength(1)
  for (let i = 0; i < 10; i++) all = addDraft(all, draft(String(i)))
  expect(all).toHaveLength(10)
  expect(all.at(-1)?.title).toBe('0')
  expect(validBook({ ...emptyBook(), drafts: all })).toBe(true)
})
it('merges stale marks while retaining concurrent profile, rank and draft edits', () => {
  const base = { ...emptyBook(), drafts: [draft('Old')] }
  const remote = {
    ...base,
    arena: ['ko'],
    missions: [2],
    perfect: [2],
    profile: { ...initial(), native: 4 },
    drafts: [{ ...draft('Old'), branch: 3 }],
  }
  const offline = { ...base, done: [1], missions: [0], drafts: addDraft(base.drafts, draft('New')) }
  const merged = mergeBooks(remote, offline, base)
  expect(merged).toMatchObject({
    done: [1],
    missions: [0, 2],
    perfect: [2],
    arena: ['ko'],
    profile: remote.profile,
  })
  expect(merged.drafts.map((d) => d.branch)).toEqual([1, 3])
  expect(validBook(merged)).toBe(true)
})
it('rejects invalid local records', () => {
  const book = emptyBook()
  for (const bad of [
    { done: [1, 1] },
    { missions: [10] },
    { perfect: [0] },
    { arena: ['other'] },
    { profile: { ...initial(), native: 6 } },
    { drafts: [{ ...draft('X'), branch: 0 }] },
  ]) {
    expect(validBook({ ...book, ...bad })).toBe(false)
  }
})
it.each([true, false])('keeps missions solvable with filtered characters (%s)', (fr) => {
  for (const cast of [
    demonstrations(null, 408, fr),
    demonstrations([], 0, fr),
    demonstrations(['benjamin'], 368, fr),
  ]) {
    for (const i of [0, 1, 3, 4, 5, 7, 8, 9]) {
      const options = cast.groups(i)[0]
      const script = mission(i, options, fr)
      expect(script.length).toBeGreaterThan(0)
      for (const [target] of script) expect(options[target]).toBeDefined()
    }
  }
})
