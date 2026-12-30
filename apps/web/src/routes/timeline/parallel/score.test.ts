import { beforeAll, it, expect } from 'vitest'
import { soundtrack } from './score.server'
import {
  byTime,
  clock,
  facets,
  findShots,
  has,
  moment,
  scoreLayout,
  simultaneous,
  type Scale,
  type Score,
} from './score'

let score: Score
beforeAll(async () => {
  score = await soundtrack(420, 'fr')
}, 30000)
const scene = (key: string) => score.scenes.find((s) => s.code === key)!

it('covers every issue and gives each source an unambiguous place in the archive', () => {
  expect(score.topics).toHaveLength(13)
  expect(score.scenes).toHaveLength(169)
  expect(new Set(score.scenes.map((s) => s.issue)).size).toBe(81)
  expect(new Set(score.scenes.map((s) => s.code)).size).toBe(score.scenes.length)
  expect(score.scenes.filter((s) => !s.tracks.length)).toEqual([])
  expect(scene('393.3').href).toContain('/chapters/393')
})
it('filters delayed revelations, indexes, endpoints and character labels on the server', async () => {
  const early = await soundtrack(404, 'fr')
  expect(JSON.stringify(early)).not.toMatch(
    /lynch-exposes-the-false-hisoka|bonolenov-kills-lynch|morena-borksen|ch-407-morena|ch-410-borksen/,
  )
  expect(early.scenes.every((s) => s.issue <= 404)).toBe(true)
  expect(early.edges.filter((e) => e.kind === 'cross')).toHaveLength(0)
  const later = await soundtrack(407, 'en')
  expect(later.edges.filter((e) => e.kind === 'cross')).toHaveLength(1)
  expect(
    later.scenes.filter((s) => s.issue === 405 && s.number < 405).map((x) => x.number),
  ).toEqual([392, 393])
  expect(findShots(later, 'chapter 407 Morena').length).toBeGreaterThan(0)
  expect((await soundtrack(0, 'en')).scenes).toEqual([])
})
it('keeps hours from departure distinct from wall-clock times, estimates and intervals', () => {
  expect(moment(scene('359.2'), true)).toBe('Jour 1 · 12:00')
  expect(clock(scene('374.2').time.minutes!)).toBe('01:27')
  expect(moment(scene('359.3'), false)).toBe('Day 1 · 12:15–12:30')
  expect(simultaneous(scene('366.1'), scene('366.3'))).toBe(false)
  expect(simultaneous(scene('369.3'), scene('369.4'))).toBe(true)
  expect(simultaneous(scene('410.2'), scene('410.1'))).toBe(false)
  expect(byTime(scene('413.4'), scene('410.3'))).toBeLessThan(0)
})
it('links only sourced pairs and keeps inference separate from causality', () => {
  const ids = new Set(score.scenes.map((e) => e.id))
  expect(score.edges.every((e) => ids.has(e.from) && ids.has(e.to))).toBe(true)
  expect(score.edges.filter((e) => e.kind === 'cross')).toHaveLength(2)
  expect(score.edges.filter((e) => e.kind === 'cause').every((e) => e.reason.length > 0)).toBe(true)
  expect(score.cases.find((c) => c.key === 'silent')?.hypothesis).toBeTruthy()
})
it('finds accents, cast, places, groups and decks within the visible catalog', () => {
  expect(findShots(score, 'chapitre 410 3101')).toContain(scene('410.2'))
  expect(findShots(score, 'brigade fantome').length).toBeGreaterThan(0)
  expect(facets(score.scenes, 'deck')).toHaveLength(5)
  expect(has(scene('420.2'), 'actor:hisoka')).toBe(true)
  expect(has(scene('420.2'), 'room:tier-1-vip-casino')).toBe(true)
})
it.each<Scale>(['chapter', 'day', 'hour'])(
  'keeps shared scenes aligned without overlapping clips at the %s scale',
  (scale) => {
    const scenes = scale === 'chapter' ? score.scenes : [...score.scenes].sort(byTime)
    const { clips } = scoreLayout(scenes, score.topics, { fr: true, scale })
    expect(new Set(clips.map((c) => c.row + ':' + c.start)).size).toBe(clips.length)
    for (const s of scenes) {
      const cuts = clips.filter((c) => c.shot === s)
      expect(cuts.length).toBe(s.tracks.length)
      expect(new Set(cuts.map((c) => c.start)).size).toBe(1)
    }
  },
)
