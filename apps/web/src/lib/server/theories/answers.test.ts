import { describe, expect, it } from 'vitest'
import { GET } from '../../../routes/theories/answers.json/+server'
import { GET as theory } from '../../../routes/theories/[slug]/source.md/+server'
import { GET as creator } from '../../../routes/theories/creators/[slug]/source.md/+server'
import { GET as index } from '../../../routes/theories/sources.md/+server'
import { SITE_URL } from '../../seo/config'
import { questionSchema, type CitableAnswer } from '../../seo/theoryAnswers'
import { publications } from './publications'

function event(path: string, limit?: string) {
  const url = new URL(path, SITE_URL)
  return {
    url,
    cookies: { get: () => limit },
    params: { slug: url.pathname.split('/').at(-2) },
  } as unknown as Parameters<typeof GET>[0]
}

type Page = { url: string; answers: CitableAnswer[] }
describe('Citable answers', () => {
  it.each(['', '/fr'])(
    'matches the source catalogue and links to every answer in %s',
    async (prefix) => {
      const request = event(prefix + '/theories/answers.json')
      const data = await publications(request.url, request.cookies)
      expect(data.answers).toBe(request.url.href)
      expect(await (await index(request)).text()).toContain(data.answers)
      const response = await GET(request)
      expect(response.headers.get('content-language')).toBe(data.locale)
      const output = (await response.json()) as { items: Page[]; creators: Page[] }
      const pages = [...output.items, ...output.creators]
      expect(pages).toHaveLength(data.items.length + data.creators.length)
      const byPage = new Map(pages.map((page) => [page.url, page.answers]))
      const links = new Set()
      for (const row of [...data.items, ...data.creators]) {
        const answers = byPage.get(row.url)!
        expect(answers).toHaveLength(2)
        const isTheory = 'sources' in row
        const md = await (await (isTheory ? theory : creator)(event(row.markdown))).text()
        const sources = isTheory
          ? row.sources
          : data.items.filter((i) => i.creator === row.slug).map((i) => i.sources[0])
        const allowed = new Set(sources.map((s) => s.url))
        for (const a of answers) {
          expect(a.question.endsWith('?')).toBe(true)
          expect(a.answer.trim()).not.toBe('')
          expect(a.answer).not.toMatch(/\/100|\bundefined\b|\bNaN\b/)
          expect(a.citations.length).toBeGreaterThan(0)
          expect(a.citations.every((url) => allowed.has(url))).toBe(true)
          expect(a.url).toBe(row.url + '#' + a.id)
          expect(md).toContain(a.url)
          links.add(a.url)
        }
        expect(questionSchema(answers).map((q) => q.acceptedAnswer.text)).toEqual(
          answers.map((a) => a.answer),
        )
        if (isTheory) {
          expect(answers[0].answer).toContain(row.summary)
          expect(answers[1].answer).toContain(row.sources[0].published)
          expect(answers[1].answer).toContain(row.sources[0].author)
          if (row.sources[0].originalTitle)
            expect(answers[1].answer).toContain(row.sources[0].originalTitle)
          if (row.sources[0].credit) expect(answers[0].answer).toContain(row.sources[0].credit)
        } else {
          expect(answers[1].answer).toContain(sources.length + (prefix ? ' fiche' : ' theor'))
          expect(answers[1].citations).toEqual([...allowed])
          expect(answers[1].answer).toContain(allowed.size + ' publication')
        }
      }
      expect(links.size).toBe(pages.length * 2)
    },
    30000,
  )
  it('preserves chapter bounds in both the payload and fragment URLs', async () => {
    const response = await GET(event('/fr/theories/answers.json?chapter=420', '370'))
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(response.headers.get('vary')).toBe('Cookie')
    const body = await response.json()
    expect(body.chapter).toBe(370)
    expect(body.items.length).toBeGreaterThan(0)
    expect(JSON.stringify(body)).not.toContain('bw-129')
    for (const row of [...body.items, ...body.creators]) {
      for (const a of row.answers) expect(a.url).toContain('?chapter=370#qa-')
    }
    expect(await (await GET(event('/theories/answers.json?chapter=369'))).json()).toMatchObject({
      items: [],
      creators: [],
    })
    await expect(GET(event('/theories/answers.json?chapter=invalid'))).rejects.toMatchObject({
      status: 400,
    })
  })
})
