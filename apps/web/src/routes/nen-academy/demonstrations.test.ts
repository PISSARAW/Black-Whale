import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { demonstrations } from './demonstrations.server'
import { curriculum } from './course.server'

describe('Nen Academy and the Clash roster', () => {
  it.each([true, false])('has a real render for every view, thumbnail and case file (%s)', (fr) => {
    const cast = demonstrations(null, 408, fr)
    const { lessons, records } = curriculum(fr, 408)
    const assets = new Set([cast.dojo, cast.jajanken, ...cast.field])
    for (const [index] of lessons.entries()) {
      const views = cast.groups(index).flat()
      expect(views.length).toBeGreaterThan(1)
      for (const view of views) {
        expect(view.fighter).toBeTruthy()
        assets.add(view.src)
        assets.add(view.thumb)
      }
    }
    for (const record of records) {
      const portrait = cast.portrait(record.title)
      if (record.title === 'Silent Majority') expect(portrait).toBe('')
      else assets.add(portrait)
    }
    for (const path of assets) {
      expect(path).toMatch(/^\/nen-academy\/clash\//)
      expect(existsSync(new URL('../../../static' + path, import.meta.url)), path).toBe(true)
    }
  })
  it('keeps hidden faces and late abilities out of the lesson data', () => {
    const restricted = demonstrations(['kurapika', 'benjamin', 'camilla', 'halkenburg'], 368, true)
    expect(restricted.groups(0).map((g) => g[0].id)).toEqual(['gon', 'kurapika'])
    expect(
      restricted
        .groups(7)
        .flat()
        .map((v) => v.id),
    ).toEqual(['benjamin'])
    expect(restricted.portrait('Contagion')).toBe('')
    expect(restricted.dojo).toBe('')
    const waiting = demonstrations([], 0, false)
    for (let i = 0; i < 10; i++)
      expect(
        waiting
          .groups(i)
          .flat()
          .every((v) => !v.src && !v.thumb),
      ).toBe(true)
    expect(waiting.field).toEqual([])
  })
})
