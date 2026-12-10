import {
  aiai,
  antokiba,
  bunzen,
  dorias,
  limeiro,
  masadora,
  mapPoint,
  port,
  razorPromontory,
  soufrabi,
  type Point,
} from './geography'
import { castleGate, castleGoal, offset, shisoTower } from './placeLayout'
import { fishShop, princessHall } from './streetInteriors'
import { razorGym } from './visitLayout'
import { amandine, wigAndPen } from './antokibaInteriors'
import { antokibaExchange, masadoraExchange } from './exchangeInteriors'
import { commonHouse, portOffice } from './civicInteriors'
import { goreinuRestaurant } from './narrativeInteriors'
import { caveau, spellShop } from './shopInteriors'
import { bopoboBar, elenaTower } from './harborInteriors'
import { doriasCasino, limeiroCastle } from './grandInteriors'

type BuildingType = 'gable' | 'dome' | 'turret' | 'wall' | 'lighthouse' | 'eta'
type Building = {
  center: Point
  size: [width: number, height: number, depth: number]
  kind: BuildingType
  style: 'market' | 'slate' | 'sand' | 'rose' | 'sea'
  label?: string
}

type Block = [
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  kind?: BuildingType,
  label?: string,
]

function district(center: Point, style: Building['style'], blocks: Block[]): Building[] {
  return blocks.map(([x, z, w, h, d, kind = 'gable', label]) => ({
    center: offset(center, x, z),
    size: [w, h, d],
    kind,
    style,
    label,
  }))
}

export const razorGymSite: Building = {
  center: razorPromontory,
  size: [razorGym.width, razorGym.towerHeight, razorGym.depth],
  kind: 'lighthouse',
  style: 'sea',
  label: 'Phare de Razor',
}

export function parvisPavilionSide(site: Building) {
  if (site.kind !== 'dome') return undefined
  return [-1, 1].find((side) => {
    const point = offset(masadora, side * 4.9, 1)
    return site.center.x === point.x && site.center.y === point.y
  })
}

export const buildings: Building[] = [
  {
    label: goreinuRestaurant.label,
    center: goreinuRestaurant.center,
    size: [goreinuRestaurant.width, goreinuRestaurant.ceiling, goreinuRestaurant.depth],
    kind: 'gable',
    style: 'sea',
  },
  {
    label: commonHouse.label,
    center: commonHouse.center,
    size: [commonHouse.width, commonHouse.ceiling, commonHouse.depth],
    kind: 'gable',
    style: 'slate',
  },
  ...district(mapPoint([351, 639]), 'slate', [
    [-3.6, -2.75, 2.8, 2.4, 3.0],
    [3.9, 3.5, 2.65, 2.25, 2.7],
  ]),
  {
    center: shisoTower,
    kind: 'eta',
    size: [4.3, 10.2, 4.3],
    style: 'slate',
    label: 'Accueil d’Eta',
  },
  ...district(antokiba, 'market', [
    [-4.3, -0.5, caveau.width, caveau.ceiling, caveau.depth, 'gable', 'Caveau de Riquewihr'],
    [
      4.65,
      2.45,
      antokibaExchange.width,
      antokibaExchange.ceiling,
      antokibaExchange.depth,
      'gable',
      antokibaExchange.label,
    ],
    [-4.4, -8.55, wigAndPen.width, wigAndPen.ceiling, wigAndPen.depth, 'gable', 'Wig & Pen'],
    [3.8, -8.5, amandine.width, amandine.ceiling, amandine.depth, 'gable', 'Amandine'],
    [-6.95, 4.5, 2.55, 2.6, 2.55],
  ]),
  ...district(masadora, 'sand', [
    [0, -6.5, spellShop.width, spellShop.ceiling, spellShop.depth, 'dome', 'Cartes de sort'],
    [-4.4, -3.4, 3.25, 4.5, 3.25, 'dome'],
    [
      6.5,
      -10,
      masadoraExchange.width,
      masadoraExchange.ceiling,
      masadoraExchange.depth,
      'dome',
      masadoraExchange.label,
    ],
    [-4.9, 1, 2.55, 3.55, 2.55, 'dome'],
    [4.9, 1, 2.55, 3.4, 2.55, 'dome'],
    [-5.2, 5, 2.1, 5.7, 2.1, 'turret'],
  ]),
  ...district(dorias, 'rose', [
    [0, -8.5, doriasCasino.width, doriasCasino.ceiling, doriasCasino.depth, 'gable', 'Casino'],
    [-5.62, -6.05, 2.25, 5.6, 2.25, 'turret'],
    [5.62, -6.05, 2.25, 5.9, 2.25, 'turret'],
    [-4, 1, 2.9, 2.4, 3.4],
    [4, 1, 3.11, 3.1, 3.5],
  ]),
  ...district(port, 'sea', [
    [-1, -10.5, elenaTower.width, elenaTower.ceiling, elenaTower.depth, 'dome', elenaTower.label],
    [3.8, -2.9, portOffice.width, portOffice.ceiling, portOffice.depth, 'gable', portOffice.label],
    [2.4, 4, 3.1, 1.8, 3.1],
  ]),
  razorGymSite,
  ...district(soufrabi, 'sea', [
    [-10, -9, bopoboBar.width, bopoboBar.ceiling, bopoboBar.depth, 'gable', 'Bar de Bopobo'],
    [7.6, -1.85, fishShop.width, fishShop.ceiling, fishShop.depth, 'gable', 'Marché aux poissons'],
    [-3.8, -4.5, 3.1, 2.2, 3.3],
  ]),
  ...district(aiai, 'rose', [
    [-3.9, -1, 3, 2.7, 3.6, 'gable', 'Promenade'],
    [3.8, 0.2, 3, 2.9, 3.7],
    [-4.3, -5, 3.4, 3.7, 3.7],
    [4.2, -5.3, 3.4, 4.1, 3.5],
    [
      -14,
      3,
      princessHall.width,
      princessHall.ceiling,
      princessHall.depth,
      'gable',
      'Édifice de la princesse',
    ],
  ]),
  ...district(bunzen, 'slate', [
    [-4.4, -5.5, 3.1, 2.7, 3.5],
    [4.2, -5.9, 3.2, 2.7, 3.6],
  ]),
  ...district(limeiro, 'sand', [
    [-6.7, 1.1, 3.8, 3.5, 3.9],
    [6.8, -1.8, 3.8, 4.2, 3.9],
    [-7.1, 6, 3.7, 3.6, 3.8],
    [6.5, 4.4, 3.4, 3.1, 4.1],
  ]),
  ...district(castleGate, 'sand', [
    [-4.4, 0, 3.6, 3.6, 0.8, 'wall'],
    [4.4, 0, 3.6, 3.6, 0.8, 'wall'],
    [-6, -6.9, 0.9, 3.8, 13.8, 'wall'],
    [6, -6.9, 0.9, 3.8, 13.8, 'wall'],
    [-5.9, -1.9, 2.8, 7.5, 2.8, 'turret'],
    [5.9, -1.9, 2.8, 7.1, 2.8, 'turret'],
  ]),
  ...district(castleGoal, 'sand', [
    [
      0,
      -14.0,
      limeiroCastle.width,
      limeiroCastle.ceiling,
      limeiroCastle.depth,
      'gable',
      'Château de Limeiro',
    ],
  ]),
]
