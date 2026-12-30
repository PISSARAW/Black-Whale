import { creatorLabels, type CreatorLanguage } from '$lib/seo/creatorLanguages'
import { escapeXml as esc } from '$lib/seo/xml'
import type { Guide } from '$lib/server/readingGuide'
import { relatedTheoryIndex } from '$lib/server/theories/connections'

// Prefer a different pair of voices for each chapter. Each link must be backed
// by evidence from that chapter or a theory about that specific character.
export async function guideCreators({ edition, chapters, people, limit }: Guide) {
  const links = new Map<string, string>()
  if (!chapters.length) return links
  const index = await relatedTheoryIndex(limit)
  const code = edition.code as CreatorLanguage
  const prefix = code === 'en' ? '' : '/' + code
  function section(paths: string[]) {
    const seen = new Set<string>()
    for (const path of paths) {
      const names = []
      for (const item of index.get(path) ?? []) {
        if (seen.has(item.profile)) continue
        seen.add(item.profile)
        names.push(`<a href="${esc(prefix + item.profile)}"><bdi>${esc(item.author)}</bdi></a>`)
        if (names.length === 2) break
      }
      if (names.length)
        links.set(
          path,
          `<small class="guide-creators">${creatorLabels[code]} · ${names.join(' · ')}</small>`,
        )
    }
  }
  section(chapters.map(({ number }) => '/chapters/' + number))
  section(people.map(({ id }) => '/characters/' + encodeURIComponent(id)))
  return links
}

export type GuideCreators = ReadonlyMap<string, string>
