import type { Locale } from './config'

export const textKey = (value: string): string => value.replace(/\s+/g, ' ').trim()
export const textEntry = (table: Readonly<Record<string, string>>, key: string) =>
  Object.hasOwn(table, key) ? table[key] : undefined

const escapePattern = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function textPatterns(table: Readonly<Record<string, string>>) {
  return Object.entries(table)
    .filter(([source]) => source.includes('ZXARG'))
    .map(([source, target]) => {
      const literals = source.split(/ZXARG\d+ZX/).map(escapePattern)
      const prefix = new RegExp('^' + literals[0], 'i')
      const separators = literals
        .slice(1)
        .map((part, i) => new RegExp(part + (i === literals.length - 2 ? '$' : ''), 'i'))
      return { prefix, separators, target }
    })
}

// A placeholder may contain any text. Taking the first available separator
// leaves the most room for later arguments. Anchor the final literal at the
// end, so repeated spaces cannot trigger combinatorial backtracking on SSR.
function argumentsFor(text: string, template: ReturnType<typeof textPatterns>[number]) {
  const start = template.prefix.exec(text)
  if (!start) return null
  let offset = start[0].length
  const values: string[] = []
  for (const separator of template.separators) {
    const next = separator.exec(text.slice(offset))
    if (!next) return null
    values.push(text.slice(offset, offset + next.index))
    offset += next.index + next[0].length
  }
  return offset === text.length ? values : null
}

export function matchTextPattern(
  text: string,
  patterns: ReturnType<typeof textPatterns>,
  translateArgument: (value: string) => string = (value) => value,
): string | null {
  for (const template of patterns) {
    const match = argumentsFor(text, template)
    if (match)
      return template.target.replace(/ZXARG(\d+)ZX/g, (_, index) =>
        translateArgument(match[Number(index)] ?? ''),
      )
  }
  return null
}

const weekdays = [
  ['Sunday', 'dimanche'],
  ['Monday', 'lundi'],
  ['Tuesday', 'mardi'],
  ['Wednesday', 'mercredi'],
  ['Thursday', 'jeudi'],
  ['Friday', 'vendredi'],
  ['Saturday', 'samedi'],
] as const

export function localizedVoyageLabel(text: string, locale: Locale): string {
  if (!/^(?:≈\s*)?(?:Day|Jour)\s+\d/i.test(text)) return text
  let result =
    locale === 'fr'
      ? text.replace(/\bDay\s+(\d+)/g, 'Jour $1')
      : text.replace(/\bJour\s+(\d+)/gi, 'Day $1')
  for (const [english, french] of weekdays) {
    result =
      locale === 'fr'
        ? result.replace(new RegExp(`\\b${english}\\b`, 'g'), french)
        : result.replace(new RegExp(`\\b${french}\\b`, 'gi'), english)
  }
  return result
}
