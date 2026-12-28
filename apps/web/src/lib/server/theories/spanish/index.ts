import content from './content.json'
import ui from './ui.json'
import { spanishTheoryPath } from '../../../i18n/theoryPath'
import { foldSearch } from '../../../search/text'
import type { Revision } from '../registry'

const dictionary: Record<string, string> = content
export function spanish(text: string) {
  return Object.hasOwn(dictionary, text) ? dictionary[text] : text
}

export function matchesSpanish(row: Revision, query: string) {
  const parts = [
    row.title,
    row.summary,
    row.topic,
    ...row.hypotheses.flatMap((h) => [h.claim, h.test]),
  ]
  return foldSearch(parts.map((p) => (p ? spanish(p.en) : '')).join(' ')).includes(
    foldSearch(query),
  )
}

// Project only the server's chapter-filtered presentation data. Never modify
// cached revisions, source titles, identifiers, query values or scoring inputs.
export function theoryPresentation<T extends object>(
  url: URL,
  data: T,
): T & { localizedContent?: Record<string, string> } {
  if (!spanishTheoryPath(url.pathname)) return data
  const result = structuredClone(data)
  const visited = new WeakSet<object>()
  function visit(value: unknown) {
    if (!value || typeof value !== 'object' || visited.has(value)) return
    visited.add(value)
    const fields = value as Record<string, unknown>
    if (typeof fields.en === 'string' && typeof fields.fr === 'string')
      fields.en = spanish(fields.en)
    for (const key of ['label', 'evidence', 'section']) {
      if (typeof fields[key] === 'string')
        fields[key] = spanish(fields[key]).replace(/^Ch\. (\d+)$/, 'Cap. $1')
    }
    Object.values(fields).forEach(visit)
  }
  visit(result)
  return { ...result, localizedContent: ui }
}
