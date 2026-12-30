import { describe, it, expect } from 'vitest'
import { library, references } from './library.server'
import { connections, timeline } from './connections'
import {
  empty,
  frequent,
  lookup,
  matches,
  options,
  records,
  related,
  search,
  suggested,
} from './model'
import { questionTopic } from '$lib/server/voyageQuestions'
const index = library('fr')
const rows = records(index)
function actionPaths(key: string) {
  const row = rows.find((item) => item.href === '/questions/' + key)!
  const refs = references(row.slug, 'fr')[row.id]
  const card = questionTopic(row.slug, 'fr')!.cards.find((c) => c.id === row.id)!
  return connections({ row, fr: true, refs, resource: card.resource }).map((a) => a.path)
}
describe('Questions catalogue', () => {
  it('exposes every published question once, grouped and searchable by its editorial alias', () => {
    expect(index.groups).toHaveLength(6)
    expect(index.folders).toHaveLength(25)
    expect(new Set(rows.map((r) => r.href)).size).toBe(250)
    for (const row of rows) expect(search(rows, row.alias)[0].href).toEqual(row.href)
  })
  it('supports unaccented phrases, chapter numbers and combined facets', () => {
    expect(search(rows, 'bêtes de Nen').map((r) => r.href)).toEqual(
      search(rows, 'betes de nen').map((r) => r.href),
    )
    expect(search(rows, 'chapitre 369').some((r) => r.id === 'q8' && r.slug === 'kurapika')).toBe(
      true,
    )
    const f = {
      ...empty(),
      person: 'Kurapika',
      chapter: '361',
      place: 'Chambre 1014',
      faction: 'Gardes de Woble',
    }
    expect(rows.filter((r) => matches(r, f)).map((r) => r.href)).toContain('/questions/kurapika#q1')
    expect(search(rows, 'zzzqqq')).toEqual([])
  })
  it('filters suggestions, saved links, filters and chapter previews before rendering', () => {
    expect(records(library('fr', 358))).toEqual([])
    const limited = records(library('fr', 361))
    const hidden = '/questions/kurapika#q8'
    expect(lookup(limited, [hidden])).toEqual([])
    expect(options(limited, 'chapter')).not.toContain('369')
    expect(options(limited, 'person')).not.toContain('Borksen')
    expect(references('kurapika', 'fr', 361)).not.toHaveProperty('q8')
    expect(JSON.stringify(references('hisoka', 'en', 404))).not.toMatch(/bonolenov|false-hisoka/i)
    const top = frequent(limited, { [hidden]: 40 })
    const picks = suggested(limited, [hidden], top)
    expect(picks.length).toBeGreaterThan(0)
    expect(picks.every((r) => !top.includes(r))).toBe(true)
    for (const r of [...top, ...picks, ...related(limited, limited[0])])
      expect(r.gate).toBeLessThanOrEqual(361)
  })
  it('offers connections anchored to the subject of the answer', () => {
    expect(actionPaths('map#q2')).toContain('/ship?tier=tier-1&location=room-1014')
    expect(actionPaths('kurapika#q8')).toEqual(
      expect.arrayContaining(['/abilities/emperor-time', '/nen-academy']),
    )
    expect(actionPaths('hisoka#q6')).toContain('/earth?chapter=405&place=he-115')
    expect(actionPaths('guardian-beasts#q4').some((url) => url.startsWith('/simulations'))).toBe(
      true,
    )
    expect(timeline(references('departure', 'fr', 359).q1[0])).toBe(
      '/timeline?chapter=359#event-ch-359-ship-departs',
    )
  })
})
