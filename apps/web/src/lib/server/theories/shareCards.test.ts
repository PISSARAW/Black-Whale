import jaTitles from './editions/ja.json'
import { cardArt } from './cardArt'
import { describe, it, expect } from 'vitest'
import { GET } from '../../../routes/share/[kind]/[slug]/[asset]/+server'
import { shareKit } from '../../seo/share'
import { profilesAt } from '../community/profiles'
import { theoryArchive } from './archive'
import { theoryPath } from './paths'
import { theoryCard, creatorCard, badgeSvg, cardSvg, headline } from './shareCards'

function request(slug: string, chapter: string, kind = 'theory') {
  return {
    params: { slug, kind, asset: 'badge.svg' },
    url: new URL('https://example.org/fr/share/' + kind + '/' + slug + '/badge.svg?chapter=420'),
    cookies: { get: () => chapter },
  } as unknown as Parameters<typeof GET>[0]
}
describe('public share assets', () => {
  it('renders every public revision and creator in both locales', async () => {
    const profiles = profilesAt(420, await theoryArchive())
    const art = await cardArt()
    expect(art.startsWith('iVBOR')).toBe(true)
    expect(profiles.map((p) => p.author)).toEqual(
      expect.arrayContaining([
        'BlackWhale01',
        'Gouste',
        'Nrick21',
        'The Hunter Society',
        'NewWorldReview',
        'Yollix',
      ]),
    )
    for (const locale of ['en', 'fr'] as const) {
      for (const profile of profiles) {
        const cards = [
          creatorCard(profile, locale),
          ...profile.items.map((item) => theoryCard(item, locale)),
        ]
        for (const card of cards) {
          const svg = cardSvg(card, 420, 'fixture')
          expect(svg).toContain('data:image/png;base64,fixture')
          expect(svg).toContain('BLACK WHALE')
          expect(svg).toContain('#ffcf70')
          const { rows, size } = headline(card.title)
          expect(rows.join(' ')).toBe(card.title)
          expect(rows.length).toBeLessThanOrEqual(3)
          expect(size, card.title).toBeGreaterThanOrEqual(29)
          expect(svg).toContain('width="1200" height="630"')
          expect(svg).toContain('Ch. 420')
          expect(svg).not.toMatch(/undefined|NaN|Infinity|<script/)
          expect(badgeSvg(card, 420)).toContain('width="360" height="84"')
        }
      }
    }
  }, 15000)
  it('keeps verdicts, scores and changes out of both share formats', async () => {
    const items = profilesAt(420, await theoryArchive()).flatMap((p) => p.items)
    for (const locale of ['fr', 'en'] as const) {
      const label = locale === 'fr' ? 'Découvrir la théorie' : 'Explore the theory'
      for (const item of items) {
        const card = theoryCard(item, locale)
        const changed = { ...item, verdict: 'refuted' as const, score: 0, delta: -100 }
        expect(theoryCard(changed, locale)).toEqual(card)
        expect(card.footer).toBe(label)
        for (const svg of [cardSvg(card, 420, 'fixture'), badgeSvg(card, 420)]) {
          expect(svg).toContain(label)
          expect(svg).not.toContain('/100')
        }
      }
    }
  })
  it('gates both types of share assets and keeps badges neutral across chapters', async () => {
    const early = await GET(request('silent-majority-kurapika', '370'))
    expect(early.headers.get('content-language')).toBe('fr')
    expect(early.headers.get('cache-control')).toContain('private')
    const body = await early.text()
    expect(body).toContain('Ch. 370')
    expect(body).toContain('Découvrir la théorie')
    expect(body).not.toContain('/100')
    expect(body).not.toContain('Ch. 420')
    const later = await (await GET(request('silent-majority-kurapika', '376'))).text()
    expect(later).toBe(body.replace('Ch. 370', 'Ch. 376'))
    const hidden = request(theoryPath('bw-024').split('/').pop()!, '399')
    await expect(GET(hidden)).rejects.toMatchObject({ status: 404 })
    hidden.params.asset = 'card.png'
    await expect(GET(hidden)).rejects.toMatchObject({ status: 404 })
    const profile = profilesAt(420, await theoryArchive()).find((p) => p.author === 'RVANIME')!
    await expect(GET(request(profile.slug, '409', 'creator'))).rejects.toMatchObject({
      status: 404,
    })
    await expect(GET(request('bad', '420'))).rejects.toMatchObject({ status: 404 })
  })
  it('only serves creator gallery previews within the reading limit', async () => {
    const profile = profilesAt(420, await theoryArchive()).find((p) => p.author === 'RVANIME')!
    const visible = request(profile.slug, '420', 'creator')
    visible.params.asset = 'card.svg'
    const preview = await GET(visible)
    expect(preview.headers.get('content-type')).toContain('image/svg+xml')
    expect(preview.headers.get('cache-control')).toContain('private')
    expect(await preview.text()).toContain(profile.author)
    const hidden = request(profile.slug, '409', 'creator')
    hidden.params.asset = 'card.svg'
    await expect(GET(hidden)).rejects.toMatchObject({ status: 404 })
  })
  it('escapes labels, uses the public host and preserves historical links', () => {
    const author = '"><script> & [test]'
    const doc = {
      kind: 'theory' as const,
      path: theoryPath('bw-018'),
      author,
      platform: 'YouTube',
      title: 'Kurta',
      chapter: 401,
      historical: true,
    }
    const kit = shareKit(doc, 'fr')
    expect(kit.url).toBe('https://exploreblackwhale.com/fr' + doc.path + '?chapter=401')
    expect(kit.html).not.toContain('<script>')
    expect(kit.html).toContain('&lt;script&gt;')
    expect(kit.signature).toContain(kit.url)
    expect(kit.markdown).toContain(kit.badge)
    expect(kit.card).toContain('/fr/share/theory/')
    expect(kit.card).toContain('?chapter=401&v=gold2')
    expect(kit.html).toContain('chapter=401&amp;v=gold2')
    expect(shareKit({ ...doc, historical: false }, 'en').url).not.toContain('?')
    const card = {
      label: 'Test',
      title: author,
      byline: author,
      footer: 'Read',
      badge: author,
    }
    for (const svg of [cardSvg(card, 401, 'fixture'), badgeSvg(card, 401)])
      expect(svg).not.toContain('<script>')
  })
})

it('wraps Japanese theory titles without adding spaces or isolating punctuation', () => {
  for (const title of Object.values(jaTitles)) {
    const { rows, size } = headline(title)
    expect(rows.join('')).toBe(title)
    expect(rows.length).toBeLessThanOrEqual(3)
    expect(size).toBeGreaterThanOrEqual(32)
    for (const row of rows) expect(row).not.toMatch(/^[、。？！）」』]|[「『（]$/u)
  }
})
