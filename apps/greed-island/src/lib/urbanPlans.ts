import {
  aiai,
  antokiba,
  bunzen,
  dorias,
  limeiro,
  masadora,
  port,
  rubicuta,
  soufrabi,
  type Point,
} from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { boulevardDistricts } from './cityBoulevards'

type WardPlan = {
  shift: [number, number]
  span: [number, number]
  name: string
}

export type Expansion = WardPlan & {
  town: string
  from: number
  rooms: readonly string[]
  style: Pick<TownPlan, 'walls' | 'roofs' | 'roof' | 'paving'>
  boulevard?: { halfWidth: number; park?: true; link?: number }
}

type TownPlan = {
  name: string
  center: Point
  walls: readonly string[]
  roofs: readonly string[]
  paving: string
  roof: 'gable' | 'hip' | 'dome' | 'terrace'
  rooms: readonly [string, string]
  wards: readonly WardPlan[]
}

export const townPlans: Record<string, TownPlan> = {
  '12': {
    name: 'Antokiba',
    center: antokiba,
    paving: '#a18d76',
    roof: 'gable',
    walls: ['#c5a27e', '#e3ca9d', '#a97d63', '#c4b799'],
    roofs: ['#743e38', '#50536b', '#a06549'],
    rooms: ['Halle des artisans', 'Auberge du marché'],
    wards: [{ shift: [29, -23], span: [11.5, 10.5], name: 'Quartier des artisans' }],
  },
  '13': {
    name: 'Rubicuta',
    center: rubicuta,
    paving: '#a89e87',
    roof: 'terrace',
    walls: ['#e1cead', '#bdac91', '#d2bc9e', '#ece1ca'],
    roofs: ['#8c6156', '#a1815d', '#646f67'],
    rooms: ['Salon de thé', 'Halle des terrasses'],
    wards: [{ shift: [-9, 15], span: [11.5, 11], name: 'Quartier des terrasses' }],
  },
  '18': {
    name: 'Masadora',
    center: masadora,
    paving: '#b7a294',
    roof: 'dome',
    walls: ['#efcd89', '#e3ac87', '#ceb6d2', '#84b5ab'],
    roofs: ['#457d72', '#a64b51', '#736390'],
    rooms: ['Atelier des relieurs', 'Galerie des sorts'],
    wards: [{ shift: [1, -25], span: [13, 11.5], name: 'Quartier des relieurs' }],
  },
  '20': {
    name: 'Bunzen',
    center: bunzen,
    paving: '#99978a',
    roof: 'hip',
    walls: ['#d4c5a5', '#b6ba9e', '#a89178', '#ded4be'],
    roofs: ['#515f5b', '#434c59', '#827458'],
    rooms: ['Maison des voyageurs', 'Halle des étals'],
    wards: [{ shift: [17, -4], span: [12, 10.5], name: 'Place des voyageurs' }],
  },
  '21': {
    name: 'Dorias',
    center: dorias,
    paving: '#aa8276',
    roof: 'hip',
    walls: ['#d7aa82', '#b77a71', '#d7bd93', '#cfbaa1'],
    roofs: ['#694653', '#46536a', '#7e573e'],
    rooms: ['Café du boulevard', 'Salon des joueurs'],
    wards: [
      { shift: [10, 52], span: [9.5, 9.5], name: 'Boulevard du casino' },
      { shift: [3, 37], span: [9, 9.5], name: 'Quartier des pavillons' },
    ],
  },
  '22': {
    name: 'Soufrabi',
    center: soufrabi,
    paving: '#a6aa96',
    roof: 'gable',
    walls: ['#d2d7bf', '#98b0aa', '#daba9c', '#afc4bb'],
    roofs: ['#4d6f7a', '#566255', '#9c503e'],
    rooms: ['Criée du quartier haut', 'Taverne des pêcheurs'],
    wards: [{ shift: [-29, 8], span: [12, 10.5], name: 'Quartier de la criée' }],
  },
  '23': {
    name: 'Aiai',
    center: aiai,
    paving: '#b18882',
    roof: 'hip',
    walls: ['#e5acac', '#d78996', '#e5c7aa', '#c797a7'],
    roofs: ['#943e59', '#79435d', '#9e6257'],
    rooms: ['Café des arcades', 'Maison des fleurs'],
    wards: [
      { shift: [-15, 5], span: [9, 8], name: 'Quartier des arcades' },
      { shift: [13, 26], span: [9, 8.5], name: 'Place des fleurs' },
    ],
  },
  '24': {
    name: 'Limeiro',
    center: limeiro,
    paving: '#b6a387',
    roof: 'terrace',
    walls: ['#e8d2a7', '#c6a579', '#dcc0a0', '#e4cea7'],
    roofs: ['#965d44', '#815c54', '#836e51'],
    rooms: ['Halle de la ville basse', 'Maison des voyageurs'],
    wards: [{ shift: [-16, 11], span: [12, 10.5], name: 'Quartier de la ville basse' }],
  },
  '19': {
    name: 'Port de sortie',
    center: port,
    paving: '#a89a83',
    roof: 'gable',
    walls: ['#d3c4a4', '#a9b5b0', '#bf9e83', '#ded1b3'],
    roofs: ['#516976', '#6a6661', '#86503d'],
    rooms: ['Halle du port', 'Auberge des quais'],
    wards: [{ shift: [29, -10], span: [11.5, 10.5], name: 'Quartier des quais' }],
  },
}

export type UrbanWard = {
  id: string
  town: string
  point: Point
  width: number
  depth: number
  name: string
  plan: TownPlan
  expansion?: Expansion
  streetHalfWidth: number
}

const expansions: Expansion[] = [
  {
    town: '12',
    from: 0,
    name: 'Les Halles du Levant',
    shift: [49, -43],
    span: [15, 10.5],
    rooms: ['Halle du Levant', 'Café de la place'],
    style: {
      walls: ['#c99572', '#d2ba92', '#bd795e'],
      roofs: ['#774738', '#835548'],
      roof: 'gable',
      paving: '#b3987b',
    },
  },
  {
    town: '12',
    from: 1,
    name: 'Quartier des tuiliers',
    shift: [77, -46],
    span: [12, 10.5],
    rooms: ['Atelier des tuiliers', 'Auberge de la colline'],
    style: {
      walls: ['#d3a279', '#b88064', '#b69b79'],
      roofs: ['#984834', '#784a36'],
      roof: 'hip',
      paving: '#ae8c76',
    },
  },
  {
    town: '12',
    from: 1,
    name: 'Les Hauts d’Antokiba',
    shift: [55, -65],
    span: [15, 13],
    rooms: ['Maison des Hauts', 'Relais des collines'],
    style: {
      walls: ['#ccbe9e', '#a8a991', '#ddddbc'],
      roofs: ['#52605f', '#676e55'],
      roof: 'hip',
      paving: '#a29e88',
    },
  },
  {
    town: '18',
    from: 0,
    name: 'Quartier des enluminures',
    shift: [-28, -26],
    span: [14, 11],
    rooms: ['Atelier des enlumineurs', 'Salon des pigments'],
    style: {
      walls: ['#d5a39d', '#dfc7a6', '#d7b6c8'],
      roofs: ['#744d77', '#964f58'],
      roof: 'dome',
      paving: '#bc9ba5',
    },
  },
  {
    town: '18',
    from: 0,
    name: 'Les Terrasses du nord',
    shift: [1, -48],
    span: [13, 10.5],
    rooms: ['Maison des terrasses', 'Salon du belvédère'],
    style: {
      walls: ['#eee0bd', '#c4b8a0', '#e3b58a'],
      roofs: ['#8c724d', '#a06251'],
      roof: 'terrace',
      paving: '#b9aa89',
    },
  },
  {
    town: '18',
    from: 0,
    name: 'Quartier des coupoles',
    shift: [31, -30],
    span: [15, 12.5],
    rooms: ['Galerie des coupoles', 'Maison des cartographes'],
    style: {
      walls: ['#aec4bd', '#e2c6a4', '#b8b6cf'],
      roofs: ['#537e80', '#57587e'],
      roof: 'dome',
      paving: '#9eaaa5',
    },
  },
]

export const urbanWards: UrbanWard[] = Object.entries(townPlans).flatMap(([town, plan]) =>
  plan.wards.map(({ shift, span: [width, depth], name }, index) => ({
    id: town + '-' + index,
    town,
    point: offset(plan.center, ...shift),
    width,
    depth,
    name,
    plan,
    streetHalfWidth: 1.65,
  })),
)

for (const expansion of [...expansions, ...boulevardDistricts]) {
  const {
    town,
    name,
    shift,
    span: [width, depth],
    style,
  } = expansion
  const plan = townPlans[town]
  const index = urbanWards.filter((ward) => ward.town === town).length
  urbanWards.push({
    id: town + '-' + index,
    town,
    name,
    point: offset(plan.center, ...shift),
    width,
    depth,
    plan: { ...plan, ...style },
    expansion,
    streetHalfWidth: expansion.boulevard?.halfWidth ?? 2.45,
  })
}
