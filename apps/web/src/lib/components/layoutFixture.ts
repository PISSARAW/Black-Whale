import type { LayoutData } from '../../routes/$types'

export function layoutFixture(limit: number | null = null): LayoutData {
  return {
    journeyLinks: [],
    playable: { hatsus: [], fighters: [], interludes: [] },
    analyticsWebsiteId: null,
    siteVerification: { google: null, bing: null },
    spoilerFilter: { limit, chapters: { first: 340, last: 420 } },
  }
}
