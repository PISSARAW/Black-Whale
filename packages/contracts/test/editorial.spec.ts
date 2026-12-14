import { describe, expect, it } from 'vitest'
import { chapterIndex, editorialCitations } from '../src/editorial'
import { canonLint } from '../src/lint'

const { catalogue } = canonLint()
if (!catalogue) throw new Error('Invalid archive fixtures')
const data = catalogue

describe('editorial consistency', () => {
  it('rejects gaps inside the indexed range, including the negotiation', () => {
    const chapters = data.chapters.filter(({ number }) => number !== 407)
    expect(chapterIndex({ ...data, chapters })).toContainEqual(
      expect.objectContaining({ rule: 'missing-chapter' }),
    )
  })

  it('checks the chapter title against events and the number against the slug', () => {
    const chapters = data.chapters.map((chapter) =>
      chapter.number === 349 ? { ...chapter, title: 'The Mission', id: 'ch-0349' } : chapter,
    )
    const rules = chapterIndex({ ...data, chapters }).map(({ rule }) => rule)
    expect(rules).toContain('chapter-title')
    expect(rules).toContain('chapter-id')
  })

  it('requires the relevant citation even when a different chapter is valid', () => {
    const events = [{ ...data.events[0]!, sources: [{ chapterId: 'ch-1' }] }]
    expect(editorialCitations({ ...data, events })).toMatchObject([{ rule: 'missing-source' }])
  })

  it('rejects an unexplained non-manga reference and a repeated source', () => {
    const ability = data.abilities[0]!
    const sources = [
      ...ability.sources,
      ability.sources[0]!,
      { chapterId: 'ch-unknown', note: ' ' },
    ]
    const abilities = [{ ...ability, sources }]
    expect(editorialCitations({ ...data, abilities }).map(({ rule }) => rule)).toEqual([
      'duplicate-source',
      'undated-source',
    ])
  })
})
