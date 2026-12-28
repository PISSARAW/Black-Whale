import { it, expect, vi, afterEach } from 'vitest'
import { catalogue } from '../catalogue.server'
import { annotate } from '../survey/project.server'
import { explorable } from '../exploration.server'
import { bundle } from '../journey/bundle.server'
import { vector } from './map'
import { sheet } from './sheet'
import { documentBody } from './print'
import { register, csv } from './register'
import { png } from './files'
import { link, shareFile, shareLink } from './share'
const all = { scope: 'world' } as const
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
it.each([1, 39, 190, 343, 344, 358, 359, 420, null])(
  'respects chapter %s throughout the export pipeline',
  (cap) => {
    const base = catalogue(cap, true)
    const a = annotate(explorable(base, bundle(base, cap)), cap, {})
    const rows = register(a, all)
    expect(rows.every((r) => r.visibilityChapter <= (cap ?? Infinity))).toBe(true)
    for (const r of rows.filter((r) => r.precision === 'unknown'))
      expect([r.x, r.y]).toEqual([null, null])
    const svg = vector(a, all, true)
    expect(svg).not.toMatch(/NaN|undefined|Infinity|<script/)
    expect(svg.includes('<polyline')).toBe(
      a.pins.some((p) => p.id === 'he-115') && a.pins.some((p) => p.id === 'he-120'),
    )
    const html = documentBody(a, all, true)
    expect(html.match(/<section>/g)).toHaveLength(a.outer ? 2 : 1)
    if (cap !== null && cap < 359) expect(html).not.toContain('he-120')
    expect(
      sheet(a, { scope: 'favorites', favorites: ['missing', 'he-120', 'he-120'] }),
    ).toHaveLength(cap === null || cap >= 359 ? 1 : 0)
    expect(sheet(a, { scope: 'countries' }).every((p) => p.group === 'country')).toBe(true)
  },
)
it('quotes formulas, XML, HTML and double quotes', () => {
  const a = catalogue(190, false)
  a.pins[0]!.label = '=1,"</text><script>'
  expect(documentBody(a, all, false)).not.toContain('<script>')
  expect(csv(register(a, all))).toContain(`"'=1,""`)
})
it('drops unrelated query strings, favorites and hash when sharing', async () => {
  const url = link('https://example.org/earth?token=secret#note', catalogue(190, true), {
    scope: 'favorites',
    favorites: ['he-001'],
  })
  expect(url).toBe('https://example.org/fr/earth?chapter=190')
  const writeText = vi.fn()
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  expect(await shareLink(url)).toBe('copied')
  expect(writeText).toHaveBeenCalledWith(url)
  expect(await shareFile(new File([], 'x'))).toBe(false)
})
it.each([1920, 3840] as const)(
  'draws %s px and releases the canvas even on encoder failure',
  async (width) => {
    const drawImage = vi.fn()
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage }),
      toBlob: (fn: (b: null) => void) => fn(null),
    }
    vi.stubGlobal('document', { createElement: () => canvas })
    vi.stubGlobal(
      'Image',
      class {
        async decode() {}
      },
    )
    const revoke = vi.spyOn(URL, 'revokeObjectURL')
    await expect(png(vector(catalogue(190, false), all, false), width)).rejects.toThrow('PNG')
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, width, (width * 9) / 16)
    expect(canvas.width).toBe(0)
    expect(revoke).toHaveBeenCalledOnce()
  },
)

it('shares index numbers across the overview and printed human inset', () => {
  const a = catalogue(null, false)
  const html = documentBody(a, all, false)
  const titles = [...html.matchAll(/<title>(\d+) · ([^<]+)<\/title>/g)]
  const human = sheet(a, { scope: 'human' })[0]!
  const matches = titles.filter((t) => t[2] === human.label)
  expect(matches).toHaveLength(2)
  expect(matches[0]![1]).toBe(matches[1]![1])
})
