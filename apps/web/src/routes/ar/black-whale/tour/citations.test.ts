import { it, expect } from 'vitest'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { tiers } from '$lib/server/arabicAtlas/catalog'
import { faqPath, faqDocuments } from '$lib/server/arabicAtlas/questions'
import { indexPath, markdownPath, jsonPath } from '$lib/server/arabicAtlas/citations'
import { absoluteUrl } from '$lib/seo/config'
import { GET as index } from '../../llms.txt/+server'
import { GET as root } from '../../../llms.txt/+server'
import { GET as guide } from './+server'
import { GET as faq } from './faq/+server'
import { GET as json } from './answers.json/+server'
import { GET as markdown } from './source.md/+server'

function request(cap?: number) {
  return {
    cookies: { get: (k: string) => (k === SPOILER_COOKIE ? cap?.toString() : undefined) },
  } as never
}
const rooms = tiers.flatMap((t) => t.stops)
it('connects both short indexes to the Arabic guide and export links', async () => {
  for (const path of ['/llms.txt', '/fr/llms.txt']) {
    const response = await root({ url: new URL(absoluteUrl(path)) } as never)
    expect(response.headers.get('link')).toContain(absoluteUrl(indexPath))
    expect(await response.text()).toContain('(' + indexPath + ')')
  }
  const body = await (await index(request())).text()
  expect(body.length).toBeLessThan(3000)
  for (const path of [
    jsonPath,
    markdownPath,
    faqPath,
    '/ar/tour?world=free',
    ...tiers.map((t) => t.path),
  ])
    expect(body).toContain(absoluteUrl(path))
  for (const response of [guide(), await faq(request())]) {
    const html = await response.text()
    for (const path of [indexPath, jsonPath, markdownPath])
      expect(html).toContain('href="' + path + '"')
  }
})
it('matches every exported answer to the visible FAQ, canonical fragment and room provenance', async () => {
  const data = await (await json(request())).json()
  const md = await (await markdown(request())).text()
  const html = await (await faq(request())).text()
  const entities = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)![1]).mainEntity
  expect(data.answers).toHaveLength(100)
  expect(data.walk).toBe(absoluteUrl('/ar/tour?world=free'))
  for (const [i, d] of faqDocuments().entries()) {
    const a = data.answers[i]
    expect(a).toMatchObject({
      cite: absoluteUrl(d.href),
      question: d.title,
      answer: d.text,
      visibleFrom: d.chapter,
    })
    expect(entities[i].url).toBe(a.cite)
    expect(entities[i].acceptedAnswer.text).toBe(a.answer)
    expect(html.includes('id="' + a.id + '"')).toBe(true)
    for (const value of [a.cite, a.answer, a.question]) expect(md.includes(value)).toBe(true)
    if (d.chapter === null) continue
    const s = rooms.find((s) => absoluteUrl(s.path) === a.related)!
    expect(entities[i].acceptedAnswer.citation).toBe(a.related)
    expect(a).toMatchObject({
      walk: absoluteUrl(s.walk),
      referenceChapter: s.chapter,
      visibleFrom: s.visibleFrom,
      evidence: s.evidence,
    })
  }
})
it.each([0, 358, 359, 362, 363, 383, 384, 394, 419, 420, undefined])(
  'keeps outputs spoiler-safe for limit %s',
  async (cap) => {
    const event = request(cap)
    const responses = [await index(event), await markdown(event), await json(event)]
    const types = ['text/plain', 'text/markdown', 'application/json']
    for (const [i, r] of responses.entries()) {
      expect(r.headers.get('content-language')).toBe('ar')
      expect(r.headers.get('content-type')).toContain(types[i])
      expect(r.headers.get('vary')).toBe('Cookie')
      expect(r.headers.get('cache-control')).toBe(
        cap === undefined ? 'public, max-age=3600' : 'private, no-store',
      )
    }
    const [short, md, raw] = await Promise.all(responses.map((r) => r.text()))
    const data = JSON.parse(raw)
    expect(data.chapterLimit).toBe(cap ?? null)
    expect(short.includes('/media/the-crossing')).toBe(cap === undefined)
    expect(data.answers).toHaveLength(
      28 + 3 * rooms.filter((s) => s.visibleFrom <= (cap ?? Infinity)).length,
    )
    for (const s of rooms) {
      const visible = s.visibleFrom <= (cap ?? Infinity)
      for (const body of [md, raw]) {
        expect(body.includes(absoluteUrl(s.walk))).toBe(visible)
        expect(body.includes(s.evidence)).toBe(visible)
      }
    }
  },
)
