import { stagingFor } from './staging.server'
import type { Vec2 } from '$lib/tour/types'
import { mangaViewById } from '$lib/tour/mangaViews'
import { writePosition } from '$lib/tour/mapPosition'

const names = {
  kurapika: 'Kurapika',
  'queen-oito': 'Oito',
  'prince-woble': 'Woble',
  woody: 'Woody',
  satobi: 'Satobi',
  mushaho: 'Mushaho',
  maor: 'Maor',
  danjin: 'Danjin',
  myuhan: 'Myuhan',
  tenftory: 'Tenftory',
  yuri: 'Yuri',
  ladiolus: 'Ladiolus',
  illardia: 'Illardia',
  yuhirai: 'Yuhirai',
  shedule: 'Shedule',

  furykov: 'Furykov',
  belerainte: 'Belerainte',
  loberry: 'Loberry',
  barrigen: 'Barrigen',
  'prince-camilla': 'Camilla',
  musse: 'Musse',
  'prince-benjamin': 'Benjamin',
  luini: 'Luini',
  'nobunaga-hazama': 'Nobunaga',
  'phinks-magcub': 'Phinks',
  'feitan-portor': 'Feitan',
  melody: 'Melody',
  'prince-kacho': 'Kacho',
  'prince-fugetsu': 'Fugetsu',
  keeney: 'Keeney',
  theta: 'Theta',
  'prince-tserriednich': 'Tserriednich',
  salkov: 'Salkov',
  tassi: 'Tassi',
  bille: 'Bille',
  terebellum: 'Terebellum',
  'hinrigh-biganduffno': 'Hinrigh',
  longhi: 'Longhi',
  hisoka: 'Hisoka',
  'bonolenov-ndongo': 'Bonolenov',
  borksen: 'Borksen',
  'morena-prudo': 'Morena',
}
type Person = keyof typeof names
type Lens = { space: string; at: Vec2; heading: number; pitch: number; eye?: number }
type Shot = [string | Lens, ...Person[]]
const royal = 'tier-1-royal-residential-'
const salon = royal + 'sector-room-1014-living'
const cache = 'tier-2-heilly-secret-hideout-'
const casino = 'tier-1-vip-casino'
const troupe = ['nobunaga-hazama', 'phinks-magcub', 'feitan-portor'] as const
const twins = ['prince-fugetsu', 'prince-kacho'] as const
const lesson = [
  'kurapika',
  'furykov',
  'belerainte',
  'loberry',
  'barrigen',
  'satobi',
  'mushaho',
  'longhi',
  'maor',
  'danjin',
  'myuhan',
  'tenftory',
  'yuri',
  'ladiolus',
  'illardia',
  'yuhirai',
  'shedule',
] as const

function look(space: string, at: Vec2, target: Vec2): Lens {
  return { space, at, heading: Math.atan2(at[0] - target[0], at[1] - target[1]), pitch: -0.09 }
}

// These are viewpoints, not assertions about exact positions. The first
// name is the focus of the scene. The remaining names can be followed too.
const shots: Record<string, [Shot, Shot, Shot]> = {
  'suite-1014': [
    ['kakin-departure-stage'],
    [
      { ...look(royal + 'sector-room-1014-bathroom', [6.85, 6.6], [8.46, 8.37]), pitch: -0.5 },
      'kurapika',
      'woody',
    ],
    [
      look('tier-1-princes-front-corridor-starboard', [63.6, 24.2], [54, 22.1]),
      'kurapika',
      'queen-oito',
      'prince-woble',
    ],
  ],
  'nen-lessons': [
    [{ ...look(salon, [-8.7, 2.5], [1.1, 2.6]), eye: 3.3, pitch: -0.28 }, ...lesson],
    [{ ...look(salon, [-4.7, -1.65], [-2, 2.1]), pitch: -0.29 }, ...lesson],
    [look(salon, [-5.1, 2.1], [0.8, 2.2]), ...lesson],
  ],
  'silent-majority': [
    [look(salon, [-2.2, -1.85], [-2.57, 1.23]), 'loberry', 'kurapika', 'barrigen'],
    [look(salon, [-3.0, 5.28], [-1.4, 4.42]), 'barrigen', 'loberry', 'kurapika'],
    [
      { ...look(salon, [-3.75, 4.86], [-1.4, 4.4]), pitch: -0.47 },
      'loberry',
      'kurapika',
      'barrigen',
    ],
  ],
  camilla: [
    [
      look('tier-1-princes-front-corridor-port', [17.6, -24.4], [27, -22.1]),
      'prince-camilla',
      'musse',
    ],
    [look(royal + 'approach-1001', [19.1, -19.3], [21.5, -21.5]), 'prince-camilla', 'musse'],
    ['benjamin-living-guards', 'prince-camilla', 'prince-benjamin', 'furykov'],
  ],
  luini: [
    ['cha-r-warehouse-guardpost-incident', ...troupe],
    [look('tier-5-warehouse', [20.7, -3.6], [25, -1]), 'luini', ...troupe],
    ['cha-r-warehouse-crate-canyon', 'luini', ...troupe],
  ],
  melody: [
    ['banquet-melody-concert', 'melody', ...twins],
    [
      { ...look('tier-1-lifeboats-port-pod-cabin', [1.48, 1.72], [0.79, -0.78]), pitch: -0.23 },
      ...twins,
      'keeney',
    ],
    ['magical-worm-heart-door', 'prince-fugetsu'],
  ],
  theta: [
    ['tserriednich-clock-panelling', 'theta', 'prince-tserriednich'],
    ['tserriednich-zetsu-training', 'theta', 'prince-tserriednich'],
    ['tserriednich-salon-seating', 'prince-tserriednich', 'theta', 'salkov'],
  ],
  'room-3101': [
    ['room-3101-entrance-trap', 'tassi'],
    [look(cache + 'corridor', [-14, -3], [7, -3.5]), 'tassi', 'bille'],
    ['heilly-laundry-disposal', 'terebellum', 'tassi'],
  ],
  'heil-ly': [
    [
      look('tier-3-residential-room-3101-bathroom', [4.6, 0.2], [2, 0]),
      'hinrigh-biganduffno',
      'nobunaga-hazama',
    ],
    ['room-3101-entrance-trap', 'hinrigh-biganduffno', ...troupe],
    ['heilly-processing-room', 'nobunaga-hazama', 'hinrigh-biganduffno'],
  ],
  longhi: [
    [look(salon, [7.8, 4.7], [-2, 0]), 'longhi', 'kurapika'],
    ['woble-living-display', 'longhi', 'kurapika'],
    ['woble-living-phone-wall', 'longhi', 'kurapika'],
  ],
  hisoka: [
    [look(casino, [-46.4, 9.4], [-48.7, 24.5]), 'hisoka'],
    [look(casino, [-49, 8], [-45, 36]), 'hisoka', 'bonolenov-ndongo'],
    [look(casino + '-lower-hall', [-48.5, 57], [-53.5, 59]), 'bonolenov-ndongo'],
  ],
  morena: [
    ['morena-office-negotiation-game', 'borksen', 'morena-prudo'],
    [look(cache + 'office', [12.1, 6.6], [12.2, 3.8]), 'borksen', 'morena-prudo'],
    ['heilly-communal-table', 'borksen', 'morena-prudo'],
  ],
  casino: [
    ['casino-420-gaming-floor', 'prince-tserriednich'],
    ['casino-420-laplace-approach', 'prince-tserriednich', 'hisoka'],
    ['room-1004-log-exterior-deck', 'prince-tserriednich'],
  ],
}

function camera(input: string | Lens, chapter: number): Lens {
  if (typeof input !== 'string') return input
  const view = mangaViewById(input)
  if (!view || view.chapter > chapter)
    throw new Error('Missing or premature journey view: ' + input)
  return {
    space: view.spaceId,
    at: view.at,
    heading: view.heading,
    pitch: view.pitch,
    eye: view.eyeHeight,
  }
}

export function shotFor(
  slug: string,
  index: number,
  scene: { chapter: number; id: string; masked: boolean },
) {
  const [input, ...ids] = shots[slug][index]
  // Never send the destination, even as a camera id, until the reader can locate the trap.
  const lens = camera(scene.masked ? 'room-3101-entrance-trap' : input, scene.chapter)
  const people = ids.map((id) => ({ id, name: names[id] }))
  const query = new URLSearchParams({ eventId: scene.id })
  writePosition(query, lens)
  const viewId = slug === 'morena' && index === 1 ? 'morena-office-negotiation-game' : input
  const staging = typeof viewId === 'string' ? mangaViewById(viewId)?.staging : undefined
  const cast = stagingFor(slug, index, { ids, lens, staging, masked: scene.masked })
  return { people, lens, cast, masked: scene.masked, walk: '/tour?' + query }
}
