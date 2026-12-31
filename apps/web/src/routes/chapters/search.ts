import { foldSearch } from '@black-whale/archive/search/text'
import type { PageData } from './$types'

export const perPage = 6

export function initialView() {
  return { query: '', person: '', saved: false, descending: false, page: 0 }
}

export type View = ReturnType<typeof initialView>

export function indexChapters(data: Pick<PageData, 'chapters' | 'characters'>) {
  const names = new Map(data.characters.map(({ id, name }) => [id, name]))
  return data.chapters.map((chapter) => {
    const { number, title, summary, cast, keywords } = chapter
    const text = foldSearch(
      [number, title, summary, ...cast.map((id) => names.get(id)), keywords].join(' '),
    )
    return { chapter, text }
  })
}

export function matchingChapters(
  index: ReturnType<typeof indexChapters>,
  view: View,
  marks: number[],
) {
  const terms = foldSearch(view.query)
    .replace(/^(chapitre|chapter|ch) +(?=\d)/, '')
    .split(' ')
  const rows = index
    .filter(({ chapter, text }) => {
      if (view.person && !chapter.cast.includes(view.person)) return false
      if (view.saved && !marks.includes(chapter.number)) return false
      return terms.every((term) => text.includes(term))
    })
    .map(({ chapter }) => chapter)
  return view.descending ? rows.reverse() : rows
}

export function canSearch(event: KeyboardEvent) {
  return (
    event.key === '/' &&
    !event.defaultPrevented &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !(
      event.target instanceof Element &&
      event.target.closest('input, textarea, select, [contenteditable]')
    ) &&
    !document.querySelector('dialog:modal')
  )
}
