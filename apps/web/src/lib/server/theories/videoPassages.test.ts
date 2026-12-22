import { describe, expect, it } from 'vitest'
import { theories } from './catalog'
import { registryAt, validateRegistry } from './registry'
import { withVideoPassages } from './videoPassages'

const rows = registryAt(theories, 420)
const videos = rows.filter((r) => r.current.sources[0].platform === 'YouTube')
const covered = videos.filter((r) =>
  r.current.sourceArguments?.some((a) => a.passage.kind === 'transcript'),
)
const countVideos = (entries: typeof videos) =>
  new Set(entries.map((r) => r.current.sources[0].url)).size

describe('YouTube passage review', () => {
  it('distinguishes videos from individual claims and leaves missing transcripts empty', () => {
    expect(videos).toHaveLength(62)
    expect(countVideos(videos)).toBe(44)
    expect(countVideos(covered)).toBe(40)
    expect(
      videos
        .filter((r) => !r.current.sourceArguments?.length)
        .map((r) => r.id)
        .sort(),
    ).toEqual(['bw-090'])
    expect(covered).toHaveLength(58)
  })
  it('keeps linked times chronological, tied to the video and behind the spoiler limit', () => {
    for (const { id, current } of covered) {
      const theory = theories.find((t) => t.id === id)!
      expect(registryAt([theory], current.chapter - 1)).toEqual([])
      expect(current.sources[0].credit?.en).toMatch(/^Transcript via/)
      let previous = -1
      for (const point of current.sourceArguments ?? []) {
        expect(point.sourceUrl).toBe(current.sources[0].url)
        if (point.passage.kind !== 'transcript') throw new Error(id)
        expect(point.passage.startSeconds).toBeGreaterThan(previous)
        previous = point.passage.startSeconds
      }
    }
  })
  it('preserves objections and separates claims in the same source', () => {
    const find = (id: string) => videos.find((r) => r.id === id)!.current
    expect(
      find('silent-majority-kurapika').sourceArguments?.some((a) => a.stance === 'objection'),
    ).toBe(true)
    expect(
      new Set(find('beyond-no-royal-child').sourceArguments?.map((a) => a.hypothesisId)),
    ).toEqual(new Set(['fourth-prince', 'all-princes']))
    expect(find('bw-125').sourceArguments?.some((a) => a.reasoning.fr.includes('Yushohi'))).toBe(
      true,
    )
    expect(find('bw-124').summary.fr).toContain('Zhang Lei')
  })
  it('does not silently reassign passages to a different source or a later revision', () => {
    const first = structuredClone(videos.find((r) => r.id === 'bw-125')!.current)
    delete first.sourceArguments
    const later = structuredClone(first)
    const result = withVideoPassages({ id: 'bw-125', versions: [first, later] })
    expect(result.versions[0].sourceArguments?.length).toBeGreaterThan(0)
    expect(result.versions[1].sourceArguments).toBeUndefined()
    first.sources[0].url = 'https://www.youtube.com/watch?v=abcdefghijk'
    expect(() =>
      validateRegistry([withVideoPassages({ id: 'bw-125', versions: [first] })]),
    ).toThrow('Invalid revision')
  })
})

it('separates three supplied accounts from direct caption readings', () => {
  const summaries = videos.filter((r) =>
    r.current.sourceArguments?.some((a) => a.passage.kind === 'timed-summary'),
  )
  expect(summaries.map((r) => r.id).sort()).toEqual(['bw-132', 'bw-133', 'bw-138'])
  const times = summaries.flatMap(({ id, current }) => {
    expect(registryAt([theories.find((t) => t.id === id)!], current.chapter - 1)).toEqual([])
    expect(current.sources[0].credit?.en).toContain('summary')
    let previous = -1
    return (current.sourceArguments ?? []).map((a) => {
      if (a.passage.kind !== 'timed-summary') throw new Error(id)
      expect(a.sourceUrl).toBe(current.sources[0].url)
      expect(a.passage.startSeconds).toBeGreaterThan(previous)
      previous = a.passage.startSeconds
      return previous
    })
  })
  expect(times).toHaveLength(27)
  expect(times).toEqual(expect.arrayContaining([25, 491, 79, 621, 1124]))
})
