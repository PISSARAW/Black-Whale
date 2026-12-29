import { get } from 'svelte/store'
import { afterEach, expect, it, vi } from 'vitest'
import { interludeActive, loadingInterlude, markShown, nextIssue } from './loading'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('only advances after a visible issue and wraps after the last one', () => {
  const values = new Map<string, string>()
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => values.get(key),
    setItem: (key: string, value: string) => values.set(key, value),
  })
  const issues = [1, 15, 99, 100]
  markShown(99)
  expect(nextIssue(issues)).toBe(100)
  expect(nextIssue(issues)).toBe(100)
  markShown(100)
  expect(nextIssue(issues)).toBe(1)
})

it('draws a surprise from all issues except the last visible one', () => {
  vi.stubGlobal('sessionStorage', { getItem: () => '3' })
  const draw = vi.spyOn(Math, 'random')
  const issues = [0, 0.25, 0.5, 0.99].map((value) => {
    draw.mockReturnValueOnce(value)
    return nextIssue([1, 2, 3, 4, 5], true)
  })
  expect(issues).toEqual([1, 2, 4, 5])
  expect(nextIssue([1, 2, 3, 4, 5])).toBe(4)
  expect(nextIssue([1], true)).toBe(1)
})

it('preserves original issue numbers when a cap changes the eligible set', () => {
  vi.stubGlobal('sessionStorage', { getItem: () => '6' })
  expect(nextIssue([1, 6, 9])).toBe(9)
  expect(nextIssue([1, 6], true)).toBe(1)
  expect(nextIssue([6], true)).toBe(6)
  expect(nextIssue([], true)).toBe(0)
})

it('keeps one interlude during the handoff to a scene and ends after the last loader', () => {
  let finish: () => void
  vi.stubGlobal('requestAnimationFrame', (fn: () => void) => {
    finish = fn
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  const navigation = loadingInterlude()
  navigation.destroy()
  const scene = loadingInterlude()
  expect(cancelAnimationFrame).toHaveBeenCalledWith(1)
  const other = loadingInterlude()
  scene.destroy()
  expect(get(interludeActive)).toBe(true)
  other.destroy()
  finish!()
  expect(get(interludeActive)).toBe(false)
})
