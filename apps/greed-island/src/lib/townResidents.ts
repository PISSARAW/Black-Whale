import { antokibaResidentRoutes } from './antokibaTraffic'
import type { Book } from './cards/book'
import type { FieldProp } from './cards/effects/state'
import type { Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, openGround, patrolStart } from './localPatrol'
import { masadoraResidentRoutes } from './masadoraTraffic'
import { offset } from '@black-whale/island-kit/placeLayout'
import { residentJourneys } from './residentJourneys'
import { distance } from './terrain'
import { urbanWards } from './urbanPlans'

type Town = 'antokiba' | 'masadora'
export type TownResident = {
  id: string
  key: number
  town: Town
  name: string
  route: Point[]
  ward: boolean
  look: number
  phase?: number
  replies: readonly [string, string]
}

const introductions = {
  antokiba: [
    [
      'Maï',
      'Pour les concours, commence par lire le panneau. Le prix change avec le mois.',
      'En septembre, les habitués s’entraînent au pierre-feuille-ciseaux. Observe leurs mains.',
    ],
    [
      'Toma',
      'Je traverse le bourg avant de monter chez les artisans. On y entend les outils avant de voir la halle.',
      'L’auberge du marché est aussi dans le quartier des artisans.',
    ],
    [
      'Rin',
      'Je fais un dernier tour des étals avant de rentrer. Les rues se remplissent les jours de concours.',
      'Si tu cherches une carte précise, regarde d’abord ce que les concours annoncent.',
    ],
    [
      'Sana',
      'Je travaille près de la place. Quand le tournoi approche, on laisse le passage libre aux concurrents.',
      'Les ruelles sont plus calmes. J’y fais ma tournée quand la place est pleine.',
    ],
    [
      'Eli',
      'La halle des artisans est au cœur de notre quartier. Je viens y chercher du bois et des ferrures.',
      'Le quartier est à l’écart du bourg. Je préfère rentrer à pied par les rues pavées.',
    ],
    [
      'Mina',
      'Je rapporte les commandes à la halle avant de faire une pause à l’auberge du marché.',
      'Le bruit des portes et des outils nous sert presque d’horloge, ici.',
    ],
  ],
  masadora: [
    [
      'Yuna',
      'C’est ici que les joueurs viennent chercher des cartes de sort. Tu peux demander les sachets au comptoir.',
      'Je lis toujours le nom de la carte avant de décider quand la lancer.',
    ],
    [
      'Ari',
      'Je livre mes cartons aux relieurs. Leur atelier est dans le quartier, à l’écart de la boutique.',
      'Aux heures calmes, on peut traverser le quartier sans croiser une seule livraison.',
    ],
    [
      'Nami',
      'Pour les sorts, je vais à la boutique. Pour les voir de près, je passe plutôt à la galerie.',
      'Quand un joueur hésite entre deux cartes, il finit souvent par demander conseil aux passants.',
    ],
    [
      'Silas',
      'Les voyageurs arrivent par le chemin d’Antokiba. Je les vois passer quand je fais ma ronde.',
      'Si tu repars à pied, vérifie bien la direction avant de quitter la ville.',
    ],
    [
      'Lio',
      'Les relieurs travaillent sur les couvertures et les pochettes. Les sachets se vendent à la boutique.',
      'J’emprunte cette rue chaque fois que je rapporte une couverture à l’atelier.',
    ],
    [
      'Ione',
      'La galerie des sorts est dans le quartier des relieurs. La boutique est dans le centre.',
      'Entre les vitrines et les ateliers, on reconnaît chaque porte à ce qu’elle expose.',
    ],
  ],
} as const

function wardRoutes(town: Town) {
  const ward = urbanWards.find(({ town: id }) => id === (town === 'antokiba' ? '12' : '18'))
  if (!ward) return []
  const { point, width, depth } = ward
  return [
    [offset(point, 1, -0.93), offset(point, width - 2, -0.93)],
    [offset(point, -0.93, 1), offset(point, -0.93, depth - 2)],
    [offset(point, width + 0.93, 1), offset(point, width + 0.93, depth - 2)],
    [offset(point, 1, depth + 0.93), offset(point, width - 2, depth + 0.93)],
  ]
    .filter(([from, to]) => openGround(from) && clearActorRoute(from, to, openGround))
    .slice(0, 2)
}

function ofTown(town: Town, routes: Point[][]): TownResident[] {
  return [...routes, ...wardRoutes(town)].map((route, index) => {
    const [name, first, second] = introductions[town][index]
    return {
      id: `resident-${town}-${index + 1}`,
      key: (town === 'antokiba' ? -8400 : -8410) - index,
      town,
      name,
      route,
      ward: index >= routes.length,
      look: index % routes.length,
      replies: [first, second],
    }
  })
}

function makeResidents() {
  const residents: TownResident[] = [
    ...ofTown('antokiba', antokibaResidentRoutes()),
    ...ofTown('masadora', masadoraResidentRoutes()),
    ...residentJourneys(),
  ]
  return new Map(
    residents.map((resident) => [
      resident.id,
      { ...resident, start: patrolStart(resident.route, resident.phase).point },
    ]),
  )
}

let residents: ReturnType<typeof makeResidents> | undefined
const residentRegistry = () => (residents ??= makeResidents())
const dialogue = new WeakMap<Book, Map<string, number>>()

export function townResident(id: string | undefined) {
  return id === undefined ? undefined : residentRegistry().get(id)
}

export function townResidentProps(): FieldProp[] {
  return [...residentRegistry().values()].map(({ id, key, name, start }) => ({
    id,
    key,
    name,
    form: 'person',
    size: 1.04,
    point: start,
  }))
}

export function speakWithResident(book: Book, resident: TownResident) {
  const heard = dialogue.get(book) ?? new Map<string, number>()
  dialogue.set(book, heard)
  const line = heard.get(resident.id) ?? 0
  heard.set(resident.id, 1 - line)
  return `${resident.name} · « ${resident.replies[line]} »`
}

export function residentAction(book: Book, artifact: FieldProp, position: Point) {
  const resident = townResident(artifact.id)
  if (!resident) return
  return {
    label: `Parler à ${resident.name}`,
    run: () =>
      distance(position, artifact.point) <= 2.5 &&
      clearActorRoute(artifact.point, position, openGround)
        ? speakWithResident(book, resident)
        : `Approche-toi de ${resident.name} pour lui parler.`,
  }
}
