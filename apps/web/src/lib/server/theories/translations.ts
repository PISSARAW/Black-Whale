import content from './spanish/content.json'
import ui from './spanish/ui.json'
import ru from './russian/content.json'
import ruUi from './russian/ui.json'
import pt from './portuguese/content.json'
import ptUi from './portuguese/ui.json'
import { theoryEditionFor, type TheoryEdition } from '../../i18n/theoryPath'
import { foldSearch } from '../../search/text'
import type { Revision } from './registry'

const dictionary: Record<string, string> = content
export function spanish(text: string) {
  return Object.hasOwn(dictionary, text) ? dictionary[text] : text
}

export function portuguese(text: string) {
  return Object.hasOwn(pt, text) ? (pt as Record<string, string>)[text] : text
}
export function russian(text: string) {
  return Object.hasOwn(ru, text) ? (ru as Record<string, string>)[text] : text
}
export function translationFor(tag: string) {
  if (tag === 'ru') return russian
  if (tag === 'es') return spanish
  if (tag === 'pt-BR' || tag === 'pt-br') return portuguese
}

export function matchesTranslation(row: Revision, query: string, code: TheoryEdition) {
  const translate = translationFor(code)!
  const parts = [
    row.title,
    row.summary,
    row.topic,
    ...row.hypotheses.flatMap((h) => [h.claim, h.test]),
  ]
  return foldSearch(parts.map((p) => (p ? translate(p.en) : '')).join(' ')).includes(
    foldSearch(query),
  )
}

// Project only the server's chapter-filtered presentation data. Never modify
// cached revisions, source titles, identifiers, query values or scoring inputs.
export function theoryPresentation<T extends object>(
  url: URL,
  data: T,
): T & { localizedContent?: Record<string, string> } {
  const code = theoryEditionFor(url.pathname)
  if (!code) return data
  const translate = translationFor(code)!
  const result = structuredClone(data)
  const visited = new WeakSet<object>()
  function visit(value: unknown) {
    if (!value || typeof value !== 'object' || visited.has(value)) return
    visited.add(value)
    const fields = value as Record<string, unknown>
    if (typeof fields.en === 'string' && typeof fields.fr === 'string')
      fields.en = translate(fields.en)
    for (const key of ['label', 'evidence', 'section']) {
      if (typeof fields[key] === 'string')
        fields[key] = translate(fields[key]).replace(
          /^Ch\. (\d+)$/,
          code === 'ru' ? 'Гл. $1' : 'Cap. $1',
        )
    }
    Object.values(fields).forEach(visit)
  }
  visit(result)
  return { ...result, localizedContent: code === 'ru' ? ruUi : code === 'es' ? ui : ptUi }
}
