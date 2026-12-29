import { afterEach, beforeEach, it, expect, vi } from 'vitest'
import { mkdtempSync, rmSync, readdirSync, renameSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { exchange } from './store.server'
import { blank, merge, piece, validDocument, freehand } from '../studio/document'
vi.mock('node:fs', async (original) => {
  const fs = await original<typeof import('node:fs')>()
  return { ...fs, renameSync: vi.fn(fs.renameSync) }
})
let folder = ''
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'bw-factions-'))
  vi.stubEnv('FACTIONS_DATA_DIR', folder)
})
afterEach(() => {
  vi.unstubAllEnvs()
  rmSync(folder, { recursive: true, force: true })
})
function create() {
  const doc = blank('Dossier', 410).doc
  const result = exchange({ action: 'create', doc }, 420)
  if (!('access' in result)) throw Error()
  return { doc, access: result.access }
}
it('gives readers and editors different permissions and revokes both', () => {
  const { doc, access } = create()
  const owner = { room: access.room, key: access.key }
  const view = { ...owner, key: access.viewer }
  const edit = { ...owner, key: access.editor }
  expect(() => exchange({ ...view, action: 'pull' }, 409)).toThrow()
  expect(() => exchange({ ...view, action: 'push', doc, rev: 1 }, 420)).toThrow()
  expect(() => exchange({ ...edit, action: 'revoke' }, 420)).toThrow()
  expect(
    exchange({ ...edit, action: 'push', doc: { ...doc, name: 'Updated' }, rev: 1 }, 420),
  ).toMatchObject({ rev: 2 })
  expect(exchange({ ...view, action: 'pull' }, 420)).toMatchObject({
    role: 'viewer',
    doc: { name: 'Updated' },
  })
  expect(exchange({ ...edit, action: 'push', doc, rev: 1 }, 420)).toMatchObject({
    conflict: true,
    rev: 2,
  })
  exchange({ ...owner, action: 'revoke' }, 420)
  expect(() => exchange({ ...edit, action: 'pull' }, 420)).toThrow()
  expect(() => exchange({ ...view, action: 'pull' }, 420)).toThrow()
})
it('keeps edits on separate objects and applies deletions across revisions', () => {
  const a = piece('note', { x: 0, y: 0 }),
    b = piece('box', { x: 24, y: 12 })
  const base = { ...blank('Board', 410).doc, items: [a, b] }
  const stroke = freehand(
    [
      { x: 1, y: 2 },
      { x: 13, y: 14 },
    ],
    0,
  )
  const mine = { ...base, items: [{ ...a, text: 'Local' }, b, stroke] }
  const remote = { ...base, items: [a, { ...b, x: 85 }] }
  const result = merge(base, mine, remote)
  expect(result.items.map((i) => i.x)).toEqual([0, 85, 1])
  expect(result.items[0].text).toBe('Local')
  expect(merge(base, { ...mine, items: [stroke] }, remote).items).toEqual([stroke])
  expect(validDocument(result)).toBe(true)
})
it('rejects invalid media, duplicate objects and invalid coordinates', () => {
  const doc = blank('Board', 410).doc
  const bad = piece('image', { x: 0, y: 0 }, { media: 'https://example.com/image.jpg' })
  const good = piece('text', { x: 2, y: 3 })
  for (const items of [
    [bad],
    [good, good],
    [{ ...good, x: Infinity }],
    [piece('pen', { x: 0, y: 0 })],
  ]) {
    expect(() => exchange({ action: 'create', doc: { ...doc, items } }, 420)).toThrow()
  }
})

it('reports active sessions and expires their selections without persisting them', () => {
  const { access } = create()
  const owner = {
    action: 'pull' as const,
    room: access.room,
    key: access.key,
    client: crypto.randomUUID(),
    selection: 'note-a',
  }
  const guest = { ...owner, key: access.viewer, client: crypto.randomUUID(), selection: 'note-b' }
  const time = vi.spyOn(Date, 'now').mockReturnValue(10000)
  try {
    expect(exchange(owner, 420)).toMatchObject({ peers: [] })
    expect(exchange(guest, 420)).toMatchObject({ peers: [{ role: 'owner', selection: 'note-a' }] })
    expect(exchange(owner, 420)).toMatchObject({
      peers: [{ role: 'viewer', selection: undefined }],
    })
    time.mockReturnValue(20000)
    expect(exchange(owner, 420)).toMatchObject({ peers: [] })
    expect(JSON.stringify(exchange(guest, 420))).not.toContain(owner.client)
  } finally {
    time.mockRestore()
  }
})

it('keeps the previous revision when a disk fills up mid-save', () => {
  const { doc, access } = create()
  const owner = { room: access.room, key: access.key }
  vi.mocked(renameSync).mockImplementationOnce(() => {
    throw Object.assign(new Error('Disk full'), { code: 'ENOSPC' })
  })
  expect(() =>
    exchange({ ...owner, action: 'push', rev: 1, doc: { ...doc, name: 'Pending' } }, 420),
  ).toThrow(expect.objectContaining({ status: 507 }))
  expect(readdirSync(folder)).toEqual([access.room + '.json'])
  expect(exchange({ ...owner, action: 'pull' }, 420)).toMatchObject({ rev: 1, doc })
})
