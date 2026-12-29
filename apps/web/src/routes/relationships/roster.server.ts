import type { Locale } from '$lib/i18n/config'
type RosterMember = {
  id: string
  name: string
  role: string
  chapter: number | null
  deputy: boolean
  aliases: string[]
}
type Position = [string, string, number, number | null, string, string]
// Keep the original corps and an additional assignment separate. These are
// disclosure windows, not a reconstruction of unobserved orders.
const postings: Position[] = [
  ['kurapika', 'zodiacs', 343, null, 'Rat', 'Rat'],
  ['queen-oito', 'kakin-royal-family', 358, null, 'Huitième reine', 'Eighth Queen'],
  ['vincent', 'prince-woble', 363, 364, 'Garde détaché', 'Assigned guard'],
  ['babimyna', 'prince-woble', 364, null, 'Surveillance · Benjamin', 'Observer · Benjamin'],
  ['sakata', 'prince-woble', 365, null, 'Garde détaché · Zhang Lei', 'Assigned guard · Zhang Lei'],
  [
    'coventoba',
    'prince-zhanglei',
    363,
    null,
    'Soldat détaché · Benjamin',
    'Assigned soldier · Benjamin',
  ],
  ['orau', 'prince-tyson', 363, null, 'Soldat détaché · Benjamin', 'Assigned soldier · Benjamin'],
  [
    'saquelle',
    'prince-marayam',
    363,
    null,
    'Soldat détaché · Benjamin',
    'Assigned soldier · Benjamin',
  ],
  [
    'shikaku',
    'prince-halkenburg',
    363,
    386,
    'Soldat détaché · Benjamin',
    'Assigned soldier · Benjamin',
  ],
  ['borksen', 'mafia-heilly', 410, null, 'Recrutée sous contrainte', 'Recruited under duress'],
]
const chief: Record<string, [string, number, string, string]> = {
  'prince-tubeppa': ['maor', 363, 'Capitaine de la garde', 'Captain of the guard'],
  'prince-marayam': ['vergei', 361, 'Capitaine de la garde', 'Captain of the guard'],
  'prince-camilla': ['sarahell', 389, 'Capitaine de la garde', 'Captain of the guard'],
}
function command(member: RosterMember, group: string, view: { locale: Locale; chapter: number }) {
  const lead = chief[group]
  if (lead?.[0] === member.id && view.chapter >= lead[1])
    return { ...member, role: lead[view.locale === 'fr' ? 2 : 3], deputy: true }
  if (group === 'prince-woble' && member.id === 'queen-oito')
    return {
      ...member,
      role: view.locale === 'fr' ? 'Reine · Maison de Woble' : 'Queen · Woble household',
    }
  return member
}
function directors(member: RosterMember, group: string, head?: string) {
  if (member.id === head) return []
  if (group !== 'prince-woble') return []
  const queen = 'queen-oito'
  if (member.id === queen) return ['prince-woble']
  if (['kurapika', 'sandra', 'shimanu', 'oito-nephew-fake-woble'].includes(member.id))
    return [queen]
  if (member.id === 'bill') return ['kurapika', queen]
  return []
}
export function roster<T extends { id: string; members: RosterMember[]; leader?: string }>(
  groups: T[],
  view: { chapter: number; locale: Locale },
) {
  const sources = new Map(
    groups.flatMap((g) => g.members.map((p) => [p.id, { group: g.id, p }] as const)),
  )
  const visible = postings.filter(
    ([, , start, end]) => start <= view.chapter && (!end || view.chapter < end),
  )
  return groups.map((g) => {
    const people = g.members.map((m) => ({
      ...command(m, g.id, view),
      origin: g.id,
      since: m.chapter,
      assigned: false,
    }))
    for (const [id, target, start, , fr, en] of visible) {
      const current = sources.get(id)
      if (!current || target !== g.id || current.group === target) continue
      people.push({
        ...current.p,
        origin: current.group,
        since: start,
        assigned: true,
        role: view.locale === 'fr' ? fr : en,
        deputy: false,
      })
    }
    const members = people.map((m) => ({ ...m, parents: directors(m, g.id, g.leader) }))
    const rest: Omit<T, 'members'> = g
    return { ...rest, members }
  })
}
export function additionalPosts(locale: Locale, chapter: number) {
  return postings
    .filter((row) => row[2] <= chapter && !['kurapika', 'borksen'].includes(row[0]))
    .map(([id, f, start, end, fr, en]) => ({
      id,
      target: 'f:' + f,
      chapter: start,
      status: 'post' as const,
      text:
        (locale === 'fr' ? fr : en) +
        (end && end <= chapter ? ' · ' + start + '–' + (end - 1) : ''),
    }))
}
