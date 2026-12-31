import catalogue from './catalogue.json'
export type Gallery = (typeof catalogue)['he-014'] & {
  links?: { fr: string; en: string; url: string }[]
}

// Episode numbers do not establish a safe chapter. Only explicitly dated panels
// can be shown in a limited edition, without outbound links to later stories.
export function gallery(id: string, cap: number | null): Gallery | null {
  // The passenger and explorer charts describe the same island.
  if (id === 'sector-passenger-chart') id = 'sector-landing'
  if (!Object.hasOwn(catalogue, id)) return null
  const entry: Gallery = catalogue[id as keyof typeof catalogue]
  if (cap === null) return entry
  const frames = entry.frames
    .filter((f) => {
      const chapter = /^Ch\. (\d+)$/.exec(f.number)
      return f.media === 'Manga' && chapter && Number(chapter[1]) <= cap
    })
    .map((f) => ({ ...f, credit: '' }))
  return frames.length ? { article: '', frames } : null
}
