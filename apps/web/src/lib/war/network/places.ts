import type { Edge } from './model'

const rooms: Record<string, [number, string]> = {
  benjamin: [1, 'benjamin-living-mural'],
  camilla: [2, 'camilla-untouchables-circle'],
  zhanglei: [3, 'zhanglei-living-reconstruction'],
  tserriednich: [4, 'room-1004-log-training-wide'],
  tubeppa: [5, 'tubeppa-living-workstation'],
  tyson: [6, 'tyson-living-audience'],
  luzurus: [7, 'luzurus-living-sofa'],
  salesale: [8, 'salesale-living-reconstruction'],
  halkenburg: [9, 'halkenburg-living-cleared'],
  kacho: [10, 'kacho-living-homework'],
  fugetsu: [11, 'fugetsu-living-reconstruction'],
  momoze: [12, 'momoze-living-table'],
  marayam: [13, 'marayam-games'],
  woble: [14, 'woble-wide'],
}
const affiliations: Record<string, string> = {
  kurapika: 'woble',
  'queen-oito': 'woble',
  bill: 'woble',
  'woble-guard': 'woble',
  'class-envoys': 'woble',
  theta: 'tserriednich',
  salkov: 'tserriednich',
  'balsamilco-might': 'benjamin',
  vincent: 'benjamin',
  longhi: 'tubeppa',
  babimyna: 'woble',
  melody: 'kacho',
}
export function place(id: string, chapter: number, fr: boolean) {
  const code = id.replace(/^prince-/, '')
  const room = rooms[affiliations[id] ?? code]
  if (room && chapter >= 358) {
    const n = 1000 + room[0]
    return {
      photo: room[1],
      label: (fr ? 'Chambre ' : 'Room ') + n,
      href: '/ship?tier=tier-1&location=tier-1-royal-residential-sector-room-' + n,
    }
  }
  return meetingPoint(id, chapter, fr)
}
function meetingPoint(id: string, chapter: number, fr: boolean) {
  if (chapter >= 378 && ['morena-prudo', 'mafia-heilly'].includes(id))
    return { photo: 'heilly-table', label: 'Heil-Ly', href: '' }
  if (chapter >= 371 && ['chrollo-lucilfer', 'phantom-troupe', 'nobunaga-hazama'].includes(id))
    return {
      photo: 'central-dining-hall-troupe',
      label: fr ? 'Réfectoire central' : 'Central dining hall',
      href: '/ship?tier=tier-5',
    }
  return {
    photo: 'kakin-departure-stage',
    label: fr ? 'Empire de Kakin' : 'Kakin Empire',
    href: '',
  }
}
export function timeline(edge: Edge) {
  return '/timeline?chapter=' + edge.event.slice(3, 6) + '#event-' + edge.event
}
export function ship(edge: Edge) {
  return '/ship?eventId=' + edge.event
}
