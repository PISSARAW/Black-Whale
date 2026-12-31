import { scenePlaces } from './scenePresence'
import { timelineContext } from '$lib/reading/timelineLinks'
import type { Locale } from '$lib/i18n'
import { publicText } from '$lib/i18n/publicText'
import { foldSearch } from '@black-whale/archive/search/text'
import type { ShipEntry } from '$lib/components/ship/voyageSearch'
import { deckAt, type Chapter, type Scene } from './navigation'

export function mapPath(event: Scene['event'], search: string) {
  const params = new URLSearchParams({ eventId: event.id })
  const slug = event.place?.slug
  const tier = deckAt(slug)
  if (tier && slug) {
    params.set('tier', 'tier-' + tier)
    if (slug !== 'tier-' + tier) params.set('location', slug)
  }
  params.set('from', 'timeline')
  return '/ship?' + params + timelineContext(search, event.publicId)
}

export type SceneFilter = { label: string; ids: Set<string>; key?: string }

// Index the visible scenes only. A room illustration alone is not proof of a location.
interface Options {
  locale: Locale
  content?: Record<string, string>
  jump: (id: string) => void
  showChapter: (number: number) => void
  apply: (filter: SceneFilter) => void
}
export function sceneIndex(
  chapters: Chapter[],
  { locale, content, jump, showChapter, apply }: Options,
) {
  const entries: ShipEntry[] = []
  const groups = new Map<string, SceneFilter>()
  const terms = new Map<string, string>()
  function words(value: string) {
    const translated = publicText(value, locale, content)
    return translated === value ? value : value + ' ' + translated
  }
  function add(
    kind: 'character' | 'ability' | 'place',
    [id, label]: [string, string],
    scene: string,
  ) {
    const key = kind + ':' + id
    let group = groups.get(key)
    if (!group) {
      const item = { key, label: publicText(label, locale, content), ids: new Set<string>() }
      groups.set(key, item)
      group = item
      entries.push({
        key,
        kind,
        label: item.label,
        detail: '',
        terms: foldSearch(words(label) + ' ' + id),
        open: () => apply(item),
      })
    }
    group.ids.add(scene)
  }
  function indexScene(chapter: Chapter, event: Scene['event'], detail: string) {
    const text = [
      detail,
      'ch ' + chapter.number,
      words(chapter.title ?? ''),
      words(event.title),
      words(event.summary),
    ]
    for (const person of event.art?.participants ?? []) {
      add('character', [person.id, person.name], event.id)
      text.push(words(person.name), person.id)
    }
    for (const place of scenePlaces(event)) {
      add('place', [place.slug, place.name], event.id)
      text.push(words(place.name), place.slug)
    }
    for (const use of event.abilityUses) {
      add('ability', [use.abilityId, use.abilityName], event.id)
      text.push(words(use.abilityName), words(use.note))
    }
    const folded = foldSearch(text.join(' '))
    terms.set(event.id, folded)
    entries.push({
      key: 'event:' + event.id,
      kind: 'event',
      label: publicText(event.title, locale, content),
      detail,
      terms: folded,
      open: () => jump(event.id),
    })
  }
  function indexChapter(chapter: Chapter) {
    if (!chapter.events.length) return
    const detail = (locale === 'fr' ? 'Chapitre ' : 'Chapter ') + chapter.number
    // A use documented only at chapter level must not be assigned to each scene.
    for (const use of chapter.abilityUses) {
      entries.push({
        key: 'chapter-use:' + use.id,
        kind: 'ability',
        label: publicText(use.abilityName, locale, content),
        detail,
        terms: foldSearch(
          [words(use.abilityName), use.abilityId, words(use.note), detail].join(' '),
        ),
        open: () => showChapter(chapter.number),
      })
    }
    for (const event of chapter.events) indexScene(chapter, event, detail)
  }
  chapters.forEach(indexChapter)
  for (const entry of entries) {
    const count = groups.get(entry.key)?.ids.size
    if (count)
      entry.detail = count + (locale === 'fr' ? ' scène' : ' scene') + (count > 1 ? 's' : '')
  }
  return {
    entries,
    groups,
    search(label: string): SceneFilter {
      const parts = foldSearch(label).split(' ')
      return {
        label,
        ids: new Set(
          [...terms]
            .filter(([, text]) => parts.every((word) => text.includes(word)))
            .map(([id]) => id),
        ),
      }
    },
  }
}
