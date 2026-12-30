import type { Cookies } from '@sveltejs/kit'
import { describe, expect, it, vi } from 'vitest'
import { load } from '../../../routes/theories/creators/[slug]/+page.server'
import { isLocale } from '../../i18n/config'
import { absoluteUrl } from '../../seo/config'
import { creatorMetadata } from '../../seo/creator'
import { spotlights } from '../../seo/creatorSpotlights'
import { theoryLanguages } from '../../seo/theoryLanguages'
import { theoryArchive } from '../theories/archive'
import { editionDocument } from '../theories/editionPage'
import { profilesAt } from './profiles'

vi.mock('./store', () => ({ profileState: async () => null }))

const profilePath = '/theories/creators/'
function cookies(chapter?: string) {
  return { get: (name: string) => (name === 'userSpoilerLimit' ? chapter : undefined) } as Cookies
}

async function documentAt(path: string, limit?: string) {
  const url = new URL(absoluteUrl(path))
  if (!path.startsWith(profilePath) && !path.startsWith('/fr/')) {
    const doc = await editionDocument(url, cookies(limit))
    return { ...doc, noindex: doc.head.includes('content="noindex, follow"') }
  }
  let headers: Record<string, string> = {}
  const data = await load({
    params: { slug: url.pathname.split('/').pop() },
    url,
    cookies: cookies(limit),
    setHeaders: (fields: Record<string, string>) => (headers = fields),
  } as unknown as Parameters<typeof load>[0])
  return { ...data.meta, headers, noindex: data.noindex, suffix: data.suffix }
}

describe('creator search visibility', () => {
  it('gives every author a distinct introduction and topical title in every language', async () => {
    const profiles = profilesAt(420, await theoryArchive())
    for (const { code, path } of theoryLanguages(profilePath)) {
      const titles = new Set<string>()
      const introductions = new Set<string>()
      for (const profile of profiles) {
        const doc = isLocale(code)
          ? creatorMetadata(profile, code)
          : await editionDocument(new URL(absoluteUrl(path + profile.slug)), cookies())
        expect(doc.title).toContain(profile.author)
        expect(doc.title).toContain('Hunter × Hunter')
        expect(doc.intro).toContain(profile.author)
        expect(doc.title + doc.intro + doc.check).not.toContain('undefined')
        titles.add(doc.title)
        introductions.add(doc.intro)
      }
      expect(titles.size, code).toBe(profiles.length)
      expect(introductions.size, code).toBe(profiles.length)
    }
  }, 30000)

  it('uses the specific subject of the proposal instead of the broad catalogue category', async () => {
    const profiles = profilesAt(420, await theoryArchive())
    const profile = profiles.find((person) => person.items.some((work) => work.id === 'bw-148'))!
    expect(creatorMetadata(profile, 'fr').title).toContain('Hisoka et Morena')
    const ja = await documentAt('/ja' + profilePath + profile.slug)
    expect(ja.title).toContain('ヒソカ')
    expect(ja.title).toContain('モレナ')
    expect(ja.check).not.toContain(profile.items[0].focus.en)
  })

  it('shows each portrait only when all referenced editions are visible', async () => {
    const archive = await theoryArchive()
    const profiles = profilesAt(420, archive)
    for (const story of spotlights) {
      const owner = profiles.find((p) =>
        story.editions.every((key) => p.items.some((i) => i.edition === key)),
      )!
      expect(owner).toBeDefined()
      const hidden = {
        ...owner,
        items: owner.items.filter((item) => item.edition !== story.editions[0]),
      }
      for (const [language, [subject, intro]] of Object.entries(story.text)) {
        const { path } = theoryLanguages(profilePath + owner.slug).find((p) => p.code === language)!
        const doc = await documentAt(path)
        expect(doc.title).toContain(subject)
        expect(doc.intro).toBe(intro)
        expect(doc.check).toBe('')
      }
      if (hidden.items.length)
        expect(creatorMetadata(hidden, 'fr').intro).not.toBe(story.text.fr[1])
    }
  }, 20000)

  it('excludes chapter variants, including the latest chapter and cookie-restricted views', async () => {
    for (const { path } of theoryLanguages(profilePath + 'oneeyedking-bbeebd45d150')) {
      const clean = await documentAt(path)
      expect(clean.noindex).toBe(false)
      expect(clean.headers).not.toHaveProperty('x-robots-tag')
      for (const [query, cookie, suffix] of [
        ['?chapter=420', undefined, ''],
        ['?chapter=400', undefined, '?chapter=400'],
        ['', '399', '?chapter=399'],
        ['?chapter=420', '399', '?chapter=399'],
      ] as const) {
        const doc = await documentAt(path + query, cookie)
        expect(doc.noindex, path).toBe(true)
        expect(doc.headers).toMatchObject({ 'x-robots-tag': 'noindex', vary: 'Cookie' })
        expect(doc.suffix).toBe(suffix)
        if ('head' in doc)
          expect(doc.head).toContain('rel="canonical" href="' + absoluteUrl(path) + '"')
      }
    }
  }, 20000)
})
