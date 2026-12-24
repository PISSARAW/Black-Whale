import { describe, expect, it } from 'vitest'
import { creatorMetadata, directoryMetadata } from '../../seo/creator'
import { theoryArchive } from '../theories/archive'
import { theories } from '../theories/catalog'
import { registryAt } from '../theories/registry'
import { accountsFor } from './identity'
import { profilesAt } from './profiles'
import { directory } from './reader'

describe('editorial creator directory', () => {
  it('resolves aliases only on the credited platform and after publication', () => {
    expect(registryAt(theories, 420, '@r_g263')).toHaveLength(2)
    expect(registryAt(theories, 420, '@hunter404x').map((row) => row.id)).toEqual(['bw-018'])
    expect(registryAt(theories, 369, '@onxeyedkxng')).toEqual([])
    expect(registryAt(theories, 370, '@onxeyedkxng')).toHaveLength(1)
    const source = theories[0].versions[0].sources[0]
    expect(accountsFor({ ...source, platform: 'Reddit' }).map((a) => a.network)).toEqual(['Reddit'])
    expect(accountsFor({ ...source, platform: 'Reddit', author: '../other' })).toEqual([])
    expect(
      accountsFor({
        ...source,
        platform: 'note',
        url: 'https://note.com.fake/name/n/n123456789012',
      }),
    ).toEqual([])
  })
  it('distinguishes accounts, original publications and individual theories', async () => {
    const profiles = profilesAt(420, await theoryArchive())
    expect(profiles).toHaveLength(89)
    const swc = profiles.find((p) => p.author === 'SuccWarCentral')!
    expect(swc.items).toHaveLength(10)
    expect(swc.accounts.map((account) => account.url)).toContain(
      'https://www.youtube.com/@SuccWarCentral',
    )
    expect(swc.items.map((item) => item.id)).not.toContain('bw-127')
    expect(registryAt(theories, 400, '@SuccWarCentral')).toEqual([])
    expect(registryAt(theories, 401, '@SuccWarCentral').map((entry) => entry.id)).toEqual([
      'bw-179',
    ])
    for (const p of profiles) {
      expect(p.accounts.length, p.author).toBeGreaterThan(0)
      expect(p.first <= p.last).toBe(true)
      expect(p.topics.length).toBeGreaterThan(0)
      expect(new Set(p.accounts.map((a) => a.url)).size).toBe(p.accounts.length)
      for (const locale of ['en', 'fr'] as const) {
        const { jsonLd, description } = creatorMetadata(p, locale)
        expect(description).toContain(p.author)
        expect(jsonLd.mainEntity.numberOfItems).toBe(p.items.length)
        expect(jsonLd.citation).toHaveLength(p.publications)
        if (p.platform !== 'YouTube') expect(jsonLd.about).not.toHaveProperty('sameAs')
      }
    }
    const shared = profiles.find((p) => p.author === 'Pray4World')!
    expect(shared.publications).toBe(1)
    expect(shared.items).toHaveLength(6)
    const hunter = profiles.find((p) => p.author === 'Hunter 404')!
    expect(creatorMetadata(hunter, 'fr').jsonLd.about.sameAs).toContain('https://x.com/404_hunter')
    expect(
      creatorMetadata(
        profiles.find((p) => p.author === 'RVANIME')!,
        'en',
      ).jsonLd.about,
    ).not.toHaveProperty('sameAs')
  }, 15000)
  it('keeps historical links capped and excludes later creators from public metadata', async () => {
    const url = new URL('https://example.org/theories/community?chapter=420')
    const { suffix, profiles } = await directory(url, { get: () => '409' } as unknown as Parameters<
      typeof directory
    >[1])
    expect(suffix).toBe('?chapter=409')
    const { jsonLd } = directoryMetadata(profiles, 'fr')
    expect(JSON.stringify(jsonLd)).not.toContain('RVANIME')
    expect(
      jsonLd.mainEntity.itemListElement.every((i) =>
        i.url.startsWith('https://exploreblackwhale.com/fr/theories/creators/'),
      ),
    ).toBe(true)
  })
})
