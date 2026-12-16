import { comparisons, comparisonPath } from '$lib/server/theories/comparisons'
import { FIGHTING_ROSTER } from '$lib/fighting/roster'
import { describe, expect, it } from 'vitest'
import abilities from '../../../../../data/abilities/abilities.json'
import events from '../../../../../data/events/events.json'
import { warPages } from '$lib/war/pages'
import { SITE_URL } from '$lib/seo/config'
import { cinemaPaths } from '$lib/cinema/discovery.server'
import { GET } from './+server'

describe('discovery documents', () => {
  it('publishes each public analysis and the Greed Island demo once per language', async () => {
    const xml = await (await GET({} as never)).text()
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
    for (const path of [
      ...Object.values(warPages).map((page) => page.path),
      '/greed-island',
      '/recap',
      '/timeline/parallel',
      '/infiltration',
      '/reconstruction/v3',
      '/theories/backtest',
      ...comparisons.map(comparisonPath),
      '/clash',
      '/nen-simulator',
      ...FIGHTING_ROSTER.map((fighter) => '/clash/' + fighter.id),
      ...(await cinemaPaths()),
    ]) {
      for (const prefix of ['', '/fr']) {
        expect(urls.filter((url) => url === SITE_URL + prefix + path)).toHaveLength(1)
      }
    }
  })

  it('lists every localized ability and event with stable catalogue dates', async () => {
    const response = await GET({} as never)
    const xml = await response.text()
    expect(xml).toContain(`/abilities/${abilities[0].id}`)
    expect(xml).toContain(`/fr/abilities/${abilities[0].id}`)
    expect(xml).toContain(`/events/${events[0].id}`)
    expect(xml).toContain(`/fr/events/${events[0].id}`)
    expect(xml).toContain(`<lastmod>${abilities[0].modifiedAt}</lastmod>`)
    expect(xml).not.toContain(new Date().toISOString())
  })
})
