import { describe, expect, it } from 'vitest'
import { evaluateEntries } from './evidence'
import { registryAt } from './registry'
import { archiveAt, perspectives } from './international'
import { videos, channels } from '@black-whale/archive/theories/internationalVideos'
import { internationalTheories } from '@black-whale/archive/theories/fans/international'

describe('International video archive', () => {
  it('indexes distinct publications with stable channel links', () => {
    const all = archiveAt(420)
    expect(new Set(all.map((v) => v.id)).size).toBe(31)
    expect(new Set(all.map((v) => v.channel)).size).toBe(channels.size)
    expect(new Set(all.map((v) => v.language)).size).toBe(10)
    expect(new Set(all.map((v) => v.country)).size).toBe(14)
    for (const v of all) {
      expect(v.channel).toMatch(/\/channel\/UC[\w-]{22}$/)
      expect(v.id).toMatch(/^[\w-]{11}$/)
      expect(v.references.map((r) => r.id)).toEqual(videos.find((item) => item.id === v.id)?.links)
    }
    expect(all.find((v) => v.time === '26:48')?.url).toContain('&t=1608s')
  })
  it('keeps new predictions distinct from secondary videos', () => {
    expect(internationalTheories).toHaveLength(9)
    for (const row of internationalTheories) {
      const source = row.versions[0].sources[0]
      expect(
        archiveAt(420).filter(
          (v) => v.url === source.url && v.references.some((r) => r.id === row.id),
        ),
      ).toHaveLength(1)
    }
  })
  it('masks later videos, references and comparisons at the server boundary', () => {
    expect(archiveAt(NaN)).toEqual([])
    expect(archiveAt(410).some((v) => v.id === 'MiqHoO1sJ3A')).toBe(false)
    const video = archiveAt(411).find((v) => v.id === 'MiqHoO1sJ3A')
    expect(video?.references.map((r) => r.id)).toEqual(['bw-134'])
    expect(video).not.toHaveProperty('links')
    expect(perspectives('bw-129', 411)).toBeNull()
    expect(JSON.stringify(perspectives('bw-134', 411))).not.toContain('bw-056')
  })
  it('orders independent sources by date and links other interpretations', () => {
    const posts = perspectives('bw-024', 420)?.timeline
    expect(posts?.[0].author).toBe('Chapéus de Palha')
    expect(posts).toHaveLength(2)
    expect(perspectives('bw-137', 420)?.alternatives.map((a) => a.id)).toContain('bw-023')
  })
  it('reveals the outcome scene only after chapter 417', async () => {
    const scenes = async (chapter: number) => {
      const entries = registryAt(internationalTheories, chapter, 'bw-136')
      const [row] = await evaluateEntries(entries, chapter)
      return row.assessment.claims[0].evidence.map((e) => e.chapter)
    }
    expect(await scenes(417)).toEqual([417])
    expect(await scenes(418)).toContain(418)
  })
})
