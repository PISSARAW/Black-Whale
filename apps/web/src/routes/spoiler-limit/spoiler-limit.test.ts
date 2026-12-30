import { describe, expect, it } from 'vitest'
import type { Cookies } from '@sveltejs/kit'
import { POST } from './+server'
import { readSpoilerLimit, SPOILER_COOKIE } from '$lib/server/spoiler'

const LEGACY_COOKIE = 'spoiler_limit'

/** Just enough of `cookies` for the endpoint and the reader to share one jar. */
function jar(initial: Record<string, string>) {
  const store = new Map(Object.entries(initial))
  const cookies = {
    get: (name: string) => store.get(name),
    getAll: () => Array.from(store, ([name, value]) => ({ name, value })),
    set: (name: string, value: string) => void store.set(name, value),
    delete: (name: string) => void store.delete(name),
  } as unknown as Cookies
  return { cookies, store }
}

/**
 * Runs the handler and reports where it sent the reader. `redirect()` throws its
 * `Redirect` rather than returning a response, so a successful call lands here as
 * a rejection.
 */
async function post(fields: Record<string, string>, initial: Record<string, string> = {}) {
  const form = new FormData()
  for (const [key, value] of Object.entries(fields)) form.set(key, value)
  const { cookies, store } = jar(initial)

  let redirect: { status: number; location: string } | null = null
  try {
    await POST({
      request: new Request('http://localhost/spoiler-limit', { method: 'POST', body: form }),
      cookies,
    } as never)
  } catch (thrown) {
    redirect = thrown as { status: number; location: string }
  }
  if (!redirect) throw new Error('the endpoint returned instead of redirecting')

  return { redirect, cookies, store }
}

describe('POST /spoiler-limit', () => {
  it('returns to the localized guide if a new limit hides the open chapter', async () => {
    for (const prefix of ['', '/fr']) {
      const redirectTo = prefix + '/chapters/390?chapter=400'
      const earlier = await post({ chapter: '389', redirectTo })
      expect(earlier.redirect?.location).toBe(prefix + '/chapters')
      const same = await post({ chapter: '390', redirectTo })
      expect(same.redirect?.location).toBe(redirectTo)
    }
  })

  it('stores the cap the reader submitted', async () => {
    const { cookies, store } = await post({ chapter: '370', redirectTo: '/timeline' })
    expect([...store.values()]).toEqual(['370'])
    expect(readSpoilerLimit(cookies)).toBe(370)
  })

  it('sends the reader back to the page they set it from', async () => {
    const { redirect } = await post({ chapter: '370', redirectTo: '/fr/ship?event=ev-1' })
    expect(redirect.status).toBe(303)
    expect(redirect.location).toBe('/fr/ship?event=ev-1')
  })

  it('refuses to bounce off site', async () => {
    const scheme = await post({ chapter: '370', redirectTo: 'https://evil.example/' })
    expect(scheme.redirect.location).toBe('/')

    // A browser reads a protocol-relative path as another origin.
    const protocolRelative = await post({ chapter: '370', redirectTo: '//evil.example/' })
    expect(protocolRelative.redirect.location).toBe('/')
  })

  it('clears the cap on the full-canon button, legacy cookie included', async () => {
    const { cookies } = await post(
      { intent: 'clear', chapter: '370', redirectTo: '/' },
      { [SPOILER_COOKIE]: '370', [LEGACY_COOKIE]: '350' },
    )
    expect(readSpoilerLimit(cookies)).toBeUndefined()
  })

  it('clears the cap when the field is submitted empty', async () => {
    const { cookies } = await post({ chapter: '', redirectTo: '/' }, { [SPOILER_COOKIE]: '370' })
    expect(readSpoilerLimit(cookies)).toBeUndefined()
  })

  it('leaves the cap alone rather than widening it on junk', async () => {
    for (const chapter of ['not-a-chapter', '-4', 'Infinity', '420spoilers', '4e2', '420.5']) {
      const { cookies } = await post({ chapter, redirectTo: '/' }, { [SPOILER_COOKIE]: '370' })
      expect(readSpoilerLimit(cookies)).toBe(370)
    }
  })

  it('preserves the current choice on incomplete or out-of-range edits', async () => {
    for (const fields of [
      {},
      { intent: 'apply', chapter: '' },
      { intent: 'apply', chapter: '999999' },
      { intent: 'unknown', chapter: '420' },
    ] as Record<string, string>[]) {
      const { cookies } = await post(fields, { [SPOILER_COOKIE]: '370' })
      expect(readSpoilerLimit(cookies)).toBe(370)
    }
  })

  it('retires the legacy cookie when a new cap is set', async () => {
    const { store } = await post({ chapter: '380', redirectTo: '/' }, { [LEGACY_COOKIE]: '350' })
    expect(store.has(LEGACY_COOKIE)).toBe(false)
    expect([...store.values()]).toEqual(['380'])
  })
})

describe('overlapping spoiler choices', () => {
  it.each([
    ['419', '368', 368],
    ['', '359', 359],
    ['369', '', undefined],
    ['0', '400', 400],
  ] as const)(
    'keeps the later choice when %s arrives after %s',
    async (first, second, expected) => {
      const prior = Object.fromEntries((await post({ chapter: '360' })).store)
      const [older, newer] = await Promise.all([
        post({ chapter: first }, prior),
        post({ chapter: second }, prior),
      ])
      // Both POSTs sent the same prior cookies. Replay their Set-Cookie headers in either order.
      for (const [a, b] of [
        [older, newer],
        [newer, older],
      ]) {
        const replay = Object.fromEntries([...a.store, ...b.store])
        expect(readSpoilerLimit(jar(replay).cookies)).toBe(expected)
        const next = await post({ chapter: '371' }, replay)
        expect(readSpoilerLimit(next.cookies)).toBe(371)
        expect(next.store.size).toBe(1)
      }
    },
  )
})

it('assigns the revision before a slow form body is decoded', async () => {
  const older = jar({})
  let finish!: (value: FormData) => void
  const body = new Promise<FormData>((resolve) => {
    finish = resolve
  })
  const pending = POST({ cookies: older.cookies, request: { formData: () => body } } as never)
  const newer = await post({ chapter: '365' })
  const form = new FormData()
  form.set('chapter', '420')
  finish(form)
  await expect(pending).rejects.toMatchObject({ status: 303 })
  const combined = Object.fromEntries([...newer.store, ...older.store])
  expect(readSpoilerLimit(jar(combined).cookies)).toBe(365)
})

it('ignores malformed revisions and limits without widening an existing cap', () => {
  const { cookies } = jar({
    [SPOILER_COOKIE]: '360',
    [SPOILER_COOKIE + '_bad']: 'clear',
    [SPOILER_COOKIE + '_1900000000000000']: 'Infinity',
  })
  expect(readSpoilerLimit(cookies)).toBe(360)
})
