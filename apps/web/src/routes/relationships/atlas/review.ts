import type { Edge, Hop } from './graph'
// A claim is an interpretation of one particular event. Two locations on the same
// day or a change of allegiance alone are not evidence of contradiction.
export type Claim = { event: string; value: string }
// Contrasting, dated descriptions of the same pair warrant a source check.
// Keep different chapters apart: a change in allegiance can be genuine.
function comparison(row: Hop) {
  const { claim, relation, chapter, a, b } = row.edge
  if (claim) return claim
  if (!chapter || (relation !== 'alliance' && relation !== 'conflict')) return
  return { event: 'ties/' + chapter + '/' + [a, b].sort().join('/'), value: relation }
}
export function revisions(rows: Hop[]) {
  const sections = new Map<string, Hop[]>()
  for (const row of rows) {
    const key = comparison(row)?.event
    if (!key) continue
    const entries = sections.get(key) ?? []
    entries.push(row)
    sections.set(key, entries)
  }
  return [...sections.values()]
    .filter((list) => new Set(list.map((r) => comparison(r)?.value)).size > 1)
    .map((list) => list.sort((a, b) => (a.edge.chapter ?? 0) - (b.edge.chapter ?? 0)))
}
type Account = [number, string, string, string, string, string, string, Edge['status']]
const accounts: Account[] = [
  [
    392,
    'e:392-2',
    'p:hisoka',
    'cinema',
    'appearance',
    'Lynch frappe un homme qui ressemble à Hisoka.',
    'Lynch strikes a man resembling Hisoka.',
    'reported',
  ],
  [
    405,
    'e:392-2',
    'p:hisoka',
    'cinema',
    'double',
    'Bonolenov portait l’apparence d’Hisoka.',
    'Bonolenov was impersonating Hisoka.',
    'correction',
  ],
  [
    383,
    'e:383-7',
    'p:prince-kacho',
    'escape',
    'appearance',
    'Une silhouette identique à Kacho rejoint Fugetsu.',
    'A figure resembling Kacho rejoins Fugetsu.',
    'reported',
  ],
  [
    383,
    'e:383-7',
    'p:prince-kacho',
    'escape',
    'double',
    'La bête de Nen a pris les traits de Kacho après sa mort.',
    'The Nen beast assumes Kacho’s form after her death.',
    'observed',
  ],
  [
    410,
    'e:410-1',
    'p:borksen',
    'choice',
    'yes',
    'Borksen répond oui à Morena.',
    'Borksen says yes to Morena.',
    'observed',
  ],
  [
    410,
    'e:410-1',
    'p:borksen',
    'choice',
    'constraint',
    'La manipulation limite son choix. Son accord ne prouve pas sa loyauté.',
    'Manipulation limits her choice. Agreement does not establish loyalty.',
    'disputed',
  ],
]
export function accountsAt(chapter: number, fr: boolean): Edge[] {
  return accounts
    .filter(([n]) => n <= chapter)
    .map(([n, a, b, event, value, frLabel, enLabel, status]) => ({
      a,
      b,
      status,
      claim: { event, value },
      chapter: n,
      label: fr ? frLabel : enLabel,
      href: '/chapters/' + n,
    }))
}
