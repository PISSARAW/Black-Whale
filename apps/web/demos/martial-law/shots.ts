import type { Actor, Guardian, Point } from '../../src/lib/scenery/princes/shots'

const royal = 'tier-1-royal-residential-'
const room = (id: number, part = 'living') => `${royal}sector-room-${id}-${part}`
const benjamin: Actor = { id: 'prince-benjamin', position: [-5.8, 0, 4.6], heading: Math.PI }

export interface Cut {
  duration: number
  space?: string
  adjoining?: string
  camera?: Point
  target?: Point
  slide?: Point
  fov?: number
  actors?: Actor[]
  guardians?: Guardian[]
  place?: string
  chapter?: string
  headline?: string
  title?: 'intro' | 'end'
  line?: string
  voice?: 'intercom' | 'narrator'
  tone?: 'red' | 'cold'
}

export const cuts: Cut[] = [
  {
    duration: 4,
    space: `${royal}corridor-port`,
    camera: [69.8, 1.38, -35.3],
    target: [101.5, 1.6, -37.3],
    slide: [1.7, 0.09, 0.15],
    fov: 53,
    title: 'intro',
    tone: 'cold',
  },
  {
    duration: 7,
    space: room(1001),
    camera: [-7.05, 1.55, 2.43],
    target: [-5.9, 1.9, 4.6],
    slide: [0.45, 0.06, 0.26],
    fov: 38,
    actors: [benjamin],
    place: 'Pont 1 / Chambre 1001',
    chapter: '413',
    line: 'À compter de cet instant, la loi martiale spéciale entre en vigueur.',
    voice: 'intercom',
    tone: 'red',
  },
  {
    duration: 6,
    space: 'tier-1-vip-jail-cell-vip',
    adjoining: 'tier-1-vip-jail-corridor',
    camera: [2.25, 1.63, -0.16],
    target: [1.94, 1.66, -3.05],
    slide: [-0.42, 0.04, -0.2],
    fov: 42,
    actors: [{ id: 'prince-camilla', position: [1.84, 0, -3.24], heading: 0.18 }],
    place: 'Pont 1 / Quartier de détention VIP',
    chapter: '415',
    line: 'Tous les princes sont convoqués dans la chambre mille un.',
    voice: 'intercom',
    tone: 'cold',
  },
  {
    duration: 6,
    space: room(1004),
    camera: [-5.58, 1.53, 2.45],
    target: [-3.79, 1.35, 1.16],
    slide: [0.23, -0.03, -0.08],
    fov: 45,
    actors: [
      { id: 'prince-tserriednich', position: [-3.68, 0.03, 1.12], heading: -1.5, pose: 'seated' },
      { id: 'salkov', position: [-4.58, 0, -0.1], heading: 0.65 },
    ],
    place: 'Pont 1 / Chambre 1004',
    chapter: '415',
    line: 'Ils y seront placés sous la protection de l’armée.',
    voice: 'intercom',
    tone: 'cold',
  },
  {
    duration: 6,
    space: room(1005),
    camera: [5.85, 1.51, 4.48],
    target: [6.5, 1.49, 1.42],
    slide: [0.48, 0.12, -0.26],
    fov: 44,
    actors: [
      { id: 'prince-tubeppa', position: [7.1, 0, 1.96], heading: 2.35 },
      { id: 'rihan', position: [5.6, 0, 1.02], heading: 0.65 },
    ],
    place: 'Pont 1 / Chambre 1005',
    chapter: '415',
    line: 'Les gardes doivent se conformer aux ordres des forces royales.',
    voice: 'intercom',
    tone: 'cold',
  },
  {
    duration: 9,
    space: room(1014, 'bedroom'),
    camera: [-1.2, 1.62, 6.16],
    target: [-3.05, 1.5, 8.05],
    slide: [-0.39, 0.08, -0.36],
    fov: 45,
    actors: [
      { id: 'queen-oito', position: [-3.63, 0, 8.35], heading: 1.6 },
      { id: 'kurapika', position: [-2.3, 0, 7.47], heading: -0.89 },
    ],
    place: 'Pont 1 / Chambre 1014',
    chapter: '415',
    line: 'Oito est confinée dans sa chambre. Avec Kurapika, elle cherche encore le véritable Woble.',
    voice: 'narrator',
  },
  {
    duration: 7,
    space: room(1001),
    camera: [-5.54, 1.91, 3.16],
    target: [-5.8, 1.93, 4.6],
    slide: [-0.14, 0.03, 0.23],
    fov: 30,
    actors: [benjamin],
    place: 'Pont 1 / Chambre 1001',
    chapter: '413–416',
    line: 'Benjamin vient d’apprendre qu’il est empoisonné. Il lui reste quelques heures pour imposer son plan.',
    voice: 'narrator',
    tone: 'red',
  },
  {
    duration: 8,
    space: 'tier-2-ministry-of-justice-lobby',
    camera: [-14.55, 1.66, -6.25],
    target: [-14.55, 1.56, -9.9],
    slide: [0.28, 0.06, -0.63],
    fov: 50,
    actors: [
      { id: 'prince-benjamin', position: [-14.55, 0, -8.2], heading: 2.9 },
      { id: 'kaiser', position: [-15.65, 0, -9.5], heading: 0.53 },
    ],
    place: 'Pont 2 / Ministère de la Justice',
    chapter: '417',
    line: 'Il fait du ministère de la Justice son quartier général. Puis il invoque une loi d’urgence.',
    voice: 'narrator',
    tone: 'cold',
  },
  {
    duration: 9,
    space: 'tier-2-ministry-of-justice-lobby',
    camera: [-12.96, 1.51, -9.69],
    target: [-14.06, 1.68, -8.3],
    slide: [-0.31, 0.07, -0.09],
    fov: 44,
    actors: [{ id: 'prince-benjamin', position: [-14.55, 0, -8.2], heading: 2.9 }],
    headline: 'La loi d’urgence de Kakin',
    chapter: '417',
    line: 'Si tous les princes sont voués à mourir, le roi peut désigner une nouvelle lignée.',
    voice: 'narrator',
    tone: 'red',
  },
  {
    duration: 9,
    space: 'tier-2-ministry-of-justice-lobby',
    camera: [-14.72, 1.94, -10.26],
    target: [-14.15, 1.81, -8.48],
    slide: [0.08, -0.025, 0.16],
    fov: 43,
    actors: [{ id: 'prince-benjamin', position: [-14.55, 0, -8.2], heading: 2.9 }],
    guardians: [
      { kind: 'benjamin-guardian', position: [-13.54, 0.95, -6.87], size: 0.69, heading: 2.9 },
    ],
    headline: 'Bohemian Rhapsody',
    chapter: '417',
    line: 'Son enfant doit devenir héritier. Lui compte survivre à sa mort en fusionnant avec sa Bête de Nen.',
    voice: 'narrator',
    tone: 'red',
  },
  { duration: 5, title: 'end' },
]
