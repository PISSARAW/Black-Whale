import { it, expect, vi, afterEach } from 'vitest'
import { render } from 'svelte/server'
import { catalogue } from '../catalogue.server'
import { merge, read, write } from './book'
import { edition, type Note } from './model'
import { draft } from './draft'
import { pack, unpack } from './exchange'
import Hub from './Hub.svelte'
import Editor from './Editor.svelte'
vi.mock('$app/stores', () => ({
  page: {
    subscribe(fn: (v: unknown) => void) {
      fn({ url: new URL('https://example.org/earth'), data: { locale: 'en' }, params: {} })
      return () => {}
    },
  },
}))
const a = catalogue(190, true)
const n: Note = {
  place: a.pins[0]!.id,
  kind: 'correction',
  chapter: 39,
  text: 'Source & ? #',
  point: [0, 1],
}
const privateNote: Note = { ...n, kind: 'annotation', text: 'secret' }
afterEach(() => vi.unstubAllGlobals())
it.each([
  { point: [1, 2] },
  { point: [0] },
  { chapter: undefined },
  { chapter: 191 },
  { chapter: 3.1 },
  { place: 'he-115' },
  { kind: 'other' },
  { text: ' ' },
  { text: 'x'.repeat(601) },
])('rejects invalid input %j', (delta) => {
  expect(() => merge(a, [{ ...n, ...delta }])).toThrow()
})
it('excludes private text from every outbound channel', () => {
  const raw = pack(a, [n, privateNote, n])
  expect(raw).not.toContain('secret')
  expect(unpack(a, raw)).toEqual([n])
  expect(() => unpack(catalogue(191, true), raw)).toThrow()
  expect(() => draft(a, privateNote)).toThrow()
  expect(new URL(draft(a, n)).searchParams.get('body')).toContain(n.text)
  expect(() =>
    unpack(a, JSON.stringify({ edition: edition(a), proposals: [privateNote] })),
  ).toThrow()
})
it('detects stale updates and isolates editions while preserving locale changes', () => {
  const db = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => db.get(key) ?? null,
    setItem: (key: string, v: string) => db.set(key, v),
  })
  vi.stubGlobal('window', new EventTarget())
  const prior = read(a)
  write(a, prior, [n])
  expect(() => write(a, prior, [])).toThrow()
  expect(read(catalogue(190, false)).notes).toEqual([n])
  expect(read(catalogue(null, true)).notes).toEqual([])
  write(a, read(a), [])
  expect(read(a).notes).toEqual([])
})
it.each([true, false])('renders only the private shell in SSR %s', (fr) => {
  const atlas = catalogue(190, fr)
  expect(render(Editor, { props: { atlas, id: n.place } }).body).toContain(
    fr ? 'Chapitre source' : 'Source chapter',
  )
  const markup = render(Hub, { props: { atlas, viewer: undefined, locate: () => {} } }).body
  expect(markup).toContain(fr ? 'Carnet communautaire' : 'Community notebook')
  expect(markup).not.toContain('github.com')
})
