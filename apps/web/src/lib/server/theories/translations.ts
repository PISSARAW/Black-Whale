import workspaceLabels from './workspaceLabels.json'
import notebookLabels from './notebookLabels.json'
import content from './spanish/content.json'
import ui from './spanish/ui.json'
import esClaims from './spanish/claims.json'
import ptClaims from './portuguese/claims.json'
import ruClaims from './russian/claims.json'
import zhContent from './chinese/content.json'
import zhClaims from './chinese/claims.json'
import zhUi from './chinese/ui.json'
import koContent from './korean/content.json'
import koClaims from './korean/claims.json'
import koUi from './korean/ui.json'
import deContent from './german/content.json'
import deClaims from './german/claims.json'
import deUi from './german/ui.json'
import itContent from './italian/content.json'
import itClaims from './italian/claims.json'
import itUi from './italian/ui.json'
import idContent from './indonesian/content.json'
import idClaims from './indonesian/claims.json'
import idUi from './indonesian/ui.json'
import ar from './arabic/content.json'
import arClaims from './arabic/claims.json'
import arUi from './arabic/ui.json'
import ja from './japanese/content.json'
import jaClaims from './japanese/claims.json'
import jaUi from './japanese/ui.json'
import ru from './russian/content.json'
import ruUi from './russian/ui.json'
import pt from './portuguese/content.json'
import ptUi from './portuguese/ui.json'
import {
  formatTheoryChapter,
  theoryActorLabel,
  theoryEditionFor,
  type TheoryEdition,
} from '../../i18n/theoryPath'
import { foldSearch } from '@black-whale/archive/search/text'
import type { Revision } from './registry'

const dictionary: Record<string, string> = content
export function spanish(text: string) {
  return Object.hasOwn(dictionary, text) ? dictionary[text] : text
}

export function portuguese(text: string) {
  return Object.hasOwn(pt, text) ? (pt as Record<string, string>)[text] : text
}
export function chinese(text: string) {
  return Object.hasOwn(zhContent, text) ? (zhContent as Record<string, string>)[text] : text
}
export function korean(text: string) {
  return Object.hasOwn(koContent, text) ? (koContent as Record<string, string>)[text] : text
}
export function german(text: string) {
  return Object.hasOwn(deContent, text) ? (deContent as Record<string, string>)[text] : text
}
export function italian(text: string) {
  return Object.hasOwn(itContent, text) ? (itContent as Record<string, string>)[text] : text
}
export function indonesian(text: string) {
  return Object.hasOwn(idContent, text) ? (idContent as Record<string, string>)[text] : text
}
export function arabic(text: string) {
  return Object.hasOwn(ar, text) ? (ar as Record<string, string>)[text] : text
}
export function japanese(text: string) {
  return Object.hasOwn(ja, text) ? (ja as Record<string, string>)[text] : text
}
export function russian(text: string) {
  return Object.hasOwn(ru, text) ? (ru as Record<string, string>)[text] : text
}
const translators = {
  zh: chinese,
  ko: korean,
  de: german,
  it: italian,
  id: indonesian,
  ar: arabic,
  ja: japanese,
  ru: russian,
  es: spanish,
  'pt-br': portuguese,
} satisfies Record<TheoryEdition, typeof korean>
export function translationFor(tag: string) {
  const code = tag === 'zh-Hant' ? 'zh' : tag === 'pt-BR' ? 'pt-br' : tag
  return Object.hasOwn(translators, code) ? translators[code as TheoryEdition] : undefined
}

// The same English text can be a question in the catalogue and a premise in a comparison.
const claimLabels: Record<TheoryEdition, Record<string, string>> = {
  es: esClaims,
  'pt-br': ptClaims,
  ru: ruClaims,
  ja: jaClaims,
  ar: arClaims,
  id: idClaims,
  it: itClaims,
  zh: zhClaims,
  ko: koClaims,
  de: deClaims,
}
const interfaceLabels = {
  zh: zhUi,
  ko: koUi,
  de: deUi,
  it: itUi,
  id: idUi,
  ja: jaUi,
  ar: arUi,
  ru: ruUi,
  es: ui,
  'pt-br': ptUi,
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
  for (const hypothesis of row.hypotheses) {
    text.push(claimLabels[code][hypothesis.claim.en] ?? '')
    for (const actor of hypothesis.actors) text.push(theoryActorLabel(actor, interfaceLabels[code]))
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
  const variants = claimLabels[code]
  const result = structuredClone(data)
  const visited = new WeakSet<object>()
  // Fan entries reuse the title object as their claim. Keep the two readings separate
  // even when structuredClone preserves that shared reference.
  const claims = new WeakMap<object, object>()
  function translateFields(fields: Record<string, unknown>) {
    if (typeof fields.en === 'string' && typeof fields.fr === 'string') {
      const claim = variants[fields.en]
      if (claim) claims.set(fields, { ...fields, en: claim })
      fields.en = translate(fields.en)
    }
    for (const key of ['label', 'evidence', 'section']) {
      if (typeof fields[key] === 'string')
        fields[key] = translate(fields[key]).replace(
          /^Ch\. (\d+)$/,
          formatTheoryChapter('$1', code),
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
    localizedContent:
      'tracks' in data || 'dossiers' in data
        ? { ...notebookLabels[code], ...workspaceLabels[code], ...interfaceLabels[code] }
        : 'notebook' in data
          ? { ...notebookLabels[code], ...interfaceLabels[code] }
          : interfaceLabels[code],
  }
}
