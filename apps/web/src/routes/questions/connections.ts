import type { Row, Sources } from './model'

type Ref = Sources[string][number]
type Connection = { path: string; label: string }
type Context = { row: Row; resource?: string; refs: Ref[]; fr: boolean }
const room = '/ship?tier=tier-1&location=room-1014'
const visit = '/tour?space=tier-1-royal-residential-sector-room-1014'
const experiences: Record<string, string> = {
  '/war': 'Guerre de succession',
  '/war/movements': 'Mouvements',
  '/fighting': 'Black Whale Clash',
  '/ship': 'Ship',
  '/tour': 'Black Whale Tour',
  '/timeline': 'Timeline',
  '/strategy': 'Strategy',
  '/nen-archive': 'NenDex',
  '/tour/morena': 'Morena',
  '/arena': 'Arena',
  '/cinema': 'Cinéma',
}
export function timeline(ref: Ref) {
  return '/timeline?chapter=' + ref.number + (ref.event ? '#event-' + ref.event : '')
}
function guide(path: string, fr: boolean) {
  const label = experiences[path]
  if (label && (fr || !['/war', '/war/movements', '/cinema'].includes(path))) return label
  if (path.startsWith('/cinema')) return fr ? 'Voir au cinéma' : 'Open cinema'
  if (path.startsWith('/tour')) return 'Black Whale Tour'
  return fr ? 'Ouvrir le guide' : 'Open guide'
}
const lessons: Record<string, [string, string]> = {
  q1: ['steal-chain', 'Steal Chain'],
  q2: ['steal-chain', 'Steal Chain'],
  q4: ['little-eye', 'Little Eye'],
  q5: ['little-eye', 'Little Eye'],
  q6: ['emperor-time', 'Emperor Time'],
  q7: ['emperor-time', 'Emperor Time'],
  q8: ['emperor-time', 'Emperor Time'],
}
function powers(row: Row) {
  const ability = row.slug === 'kurapika' && lessons[row.id]
  if (!ability) return []
  const links = [
    { path: '/abilities/' + ability[0], label: ability[1] },
    { path: '/nen-academy', label: 'Nen Academy' },
  ]
  if (row.id === 'q2')
    links.splice(1, 0, { path: '/abilities/emperor-time', label: 'Emperor Time' })
  return links
}
function places(row: Row, fr: boolean) {
  const key = row.slug + '#' + row.id
  if (row.slug === 'suite-1014' || key === 'map#q2' || key === 'kurapika#q1')
    return [
      { path: room, label: fr ? 'Chambre 1014 · Ship' : 'Room 1014 · Ship' },
      { path: visit, label: fr ? 'Visite 3D' : '3D tour' },
    ]
  if (key === 'reading#q1')
    return [{ path: '/chapters/359', label: fr ? 'Chapitre 359' : 'Chapter 359' }]
  return row.slug === 'hisoka' ? hisokaPlaces(row) : []
}
function hisokaPlaces(row: Row) {
  const casino = row.gate >= 405 && ['q6', 'q10'].includes(row.id)
  const path = casino ? '/ship?tier=tier-1&location=casino' : '/ship'
  return [
    { path, label: casino ? 'Casino · Ship' : 'Ship' },
    { path: '/earth?chapter=' + row.gate + '&place=he-115', label: 'Hunter Earth' },
  ]
}
function scenario(refs: Ref[], fr: boolean) {
  const event = refs.find((r) => r.event)?.event
  return {
    path: '/simulations' + (event ? '?eventId=' + event : ''),
    label: fr ? 'Tester dans le Labo' : 'Try in the Lab',
  }
}
export function connections({ row, resource, refs, fr }: Context): Connection[] {
  const actions = places(row, fr)
  if (resource && !actions.length) actions.push({ path: resource, label: guide(resource, fr) })
  actions.push(...powers(row))
  if (refs.length) actions.push({ path: timeline(refs[0]), label: 'Timeline' })
  if (row.slug === 'experiences' && row.id === 'q3')
    actions.push({ path: '/nen-academy', label: 'Nen Academy' })
  if (row.kind === 'hypothesis' || row.href === '/questions/experiences#q8') {
    actions.push(scenario(refs, fr))
  }
  return actions
}
