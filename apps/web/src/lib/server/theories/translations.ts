import content from './spanish/content.json'
import ui from './spanish/ui.json'
import ja from './japanese/content.json'
import jaClaims from './japanese/claims.json'
import jaUi from './japanese/ui.json'
import ru from './russian/content.json'
import ruUi from './russian/ui.json'
import pt from './portuguese/content.json'
import ptUi from './portuguese/ui.json'
import { theoryActorLabel, theoryEditionFor, type TheoryEdition } from '../../i18n/theoryPath'
import { foldSearch } from '../../search/text'
import type { Revision } from './registry'

const dictionary: Record<string, string> = content
export function spanish(text: string) {
  return Object.hasOwn(dictionary, text) ? dictionary[text] : text
}

export function portuguese(text: string) {
  return Object.hasOwn(pt, text) ? (pt as Record<string, string>)[text] : text
}
export function japanese(text: string) {
  return Object.hasOwn(ja, text) ? (ja as Record<string, string>)[text] : text
}
export function russian(text: string) {
  return Object.hasOwn(ru, text) ? (ru as Record<string, string>)[text] : text
}
export function translationFor(tag: string) {
  if (tag === 'ja') return japanese
  if (tag === 'ru') return russian
  if (tag === 'es') return spanish
  if (tag === 'pt-BR' || tag === 'pt-br') return portuguese
}

// The same English text can be a question in the catalogue and a premise in a comparison.
function japaneseClaim(text: string) {
  if (Object.hasOwn(jaClaims, text)) return jaClaims[text as keyof typeof jaClaims]
  return japanese(text)
}

export function matchesTranslation(row: Revision, query: string, code: TheoryEdition) {
  const translate = translationFor(code)!
  const parts = [
    row.title,
    row.summary,
    row.topic,
    ...row.hypotheses.flatMap((h) => [h.claim, h.test]),
  ]
  const text = parts.map((p) => (p ? translate(p.en) : ''))
  if (code === 'ja') {
    for (const hypothesis of row.hypotheses) {
      text.push(japaneseClaim(hypothesis.claim.en))
      for (const actor of hypothesis.actors) text.push(theoryActorLabel(actor, jaUi))
    }
  }
  return foldSearch(text.join(' ')).includes(foldSearch(query))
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
  // Fan entries reuse the title object as their claim. Keep the two readings separate
  // even when structuredClone preserves that shared reference.
  const claims = new WeakMap<object, object>()
  function translateFields(fields: Record<string, unknown>) {
    if (typeof fields.en === 'string' && typeof fields.fr === 'string') {
      if (code === 'ja' && Object.hasOwn(jaClaims, fields.en))
        claims.set(fields, { ...fields, en: japaneseClaim(fields.en) })
      fields.en = translate(fields.en)
    }
    for (const key of ['label', 'evidence', 'section']) {
      if (typeof fields[key] === 'string')
        fields[key] = translate(fields[key]).replace(
          /^Ch\. (\d+)$/,
          code === 'ja' ? '第$1話' : code === 'ru' ? 'Гл. $1' : 'Cap. $1',
        )
    }
  }
  function visit(value: unknown) {
    if (!value || typeof value !== 'object' || visited.has(value)) return
    visited.add(value)
    const fields = value as Record<string, unknown>
    translateFields(fields)
    for (const child of Object.values(fields)) visit(child)
    if (fields.claim && typeof fields.claim === 'object')
      fields.claim = claims.get(fields.claim) ?? fields.claim
  }
  visit(result)
  return {
    ...result,
    localizedContent: code === 'ja' ? jaUi : code === 'ru' ? ruUi : code === 'es' ? ui : ptUi,
  }
}
