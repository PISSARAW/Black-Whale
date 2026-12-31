import { outerCities, type OuterCityPlan } from './outerCities'
import { islandShelter } from './islandShelter'
import { outerStreets, outerWorldPoint } from './outerCityWorld'
import { outerSideStreets } from './outerStreetPlan'
import { clearActorRoute, nearbyActorGround, openGround } from './localPatrol'
import { distance, routeThroughStreets, type Point } from './terrain'
import { urbanWards } from './urbanPlans'
import { visitDestination } from '@black-whale/island-kit/worldPassages'

type Resident = readonly [name: string, phase: number, hello: string, reply: string]
type Route = readonly Resident[]

const antokiba: readonly Route[] = [
  [
    [
      'Lison',
      0.11,
      'Je remonte de la place du tournoi. Je livre le pain à la Porte du Levant.',
      'Je passe par le carrefour des ateliers quand je dois déposer une commande.',
    ],
    [
      'Basile',
      0.43,
      'Je vais au tournoi. J’essaie d’arriver avant que les concurrents occupent toute la place.',
      'Au retour, je m’arrête à la halle des marchands pour les provisions.',
    ],
    [
      'Agathe',
      1.21,
      'Je descends au centre pour ouvrir mon étal. J’habite au bout de l’avenue du Levant.',
      'En suivant les lampadaires, tu peux retrouver la porte même sous la pluie.',
    ],
    [
      'Noé',
      1.68,
      'Je fais la tournée des ateliers du centre jusqu’à la Porte du Levant.',
      'Les artisans me laissent les commandes sous les auvents quand ils ferment.',
    ],
  ],
  [
    [
      'Lune',
      0.12,
      'Je ramène des sacs de farine du quartier des moulins vers les halles.',
      'Un chariot met du temps à tourner au carrefour. À pied, je prends les petites rues.',
    ],
    [
      'Rémi',
      0.49,
      'Je prends l’avenue jusqu’aux moulins. J’y ai laissé mes outils hier.',
      'Si tu vas vers les halles, continue après la Porte du Levant.',
    ],
    [
      'Iris',
      1.18,
      'Je viens des moulins. Je dois passer chez les artisans avant de rentrer.',
      'On aperçoit les façades du levant bien avant d’arriver aux étals.',
    ],
  ],
  [
    [
      'Clémence',
      0.06,
      'Je fais ma tournée par les rues derrière les ateliers. J’y ai moins de chariots à contourner.',
      'Tu peux rejoindre l’avenue au prochain carrefour.',
    ],
    [
      'Samir',
      0.57,
      'Je livre le bois à deux menuisiers de part et d’autre de l’avenue.',
      'Je traverse à la place aux Charrettes. Les deux trottoirs y débouchent.',
    ],
    [
      'Nina',
      1.14,
      'Je vais retrouver une amie à la sortie de l’atelier.',
      'Il y a un passage entre les halles et les maisons. C’est souvent le chemin le plus calme.',
    ],
    [
      'Émile',
      1.73,
      'Je ramasse les paniers vides après le marché.',
      'Fais le tour par la traverse des halles si tu veux rejoindre l’avenue un peu plus loin.',
    ],
  ],
  [
    [
      'Dalia',
      0.17,
      'Je viens chercher des nouvelles à la Porte du Levant. Je travaille plus loin, aux longues halles.',
      'La place des remparts est tout au bout de cette avenue.',
    ],
    [
      'Lucien',
      0.42,
      'Je vais au verger du nord. Je passe devant les halles en chemin.',
      'Là-bas, on charge les paniers de bonne heure pour les descendre en ville.',
    ],
    [
      'Alma',
      1.29,
      'Je rentre des remparts. Je compte faire une pause près du verger.',
      'Les places se succèdent le long de la grande avenue. On peut les traverser de part en part.',
    ],
    [
      'Nils',
      1.6,
      'Je porte cette commande des halles jusqu’à la place des remparts.',
      'Je garde les rues latérales pour le retour, quand je n’ai plus rien à transporter.',
    ],
  ],
]

const masadora: readonly Route[] = [
  [
    [
      'Mira',
      0.13,
      'Je viens du comptoir de sorts. Je rapporte des pochettes à la Porte des Observatoires.',
      'Si tu cherches la boutique, suis l’avenue dans l’autre sens jusqu’au damier.',
    ],
    [
      'Sacha',
      0.39,
      'Je prends le chemin du centre pour livrer mes couvertures aux relieurs.',
      'Je repasse ensuite par les verriers. Il y a toujours quelque chose à rapporter.',
    ],
    [
      'Naël',
      1.25,
      'Je viens de fermer mon atelier. Je redescends vers le comptoir avant la fin de la journée.',
      'On peut gagner les Observatoires à pied en suivant les lanternes.',
    ],
    [
      'Anouk',
      1.74,
      'Je transporte les cahiers neufs du centre jusqu’aux ateliers des avenues.',
      'Sur la place des verriers, laisse un peu de place aux livreurs.',
    ],
  ],
  [
    [
      'Léa',
      0.08,
      'Je rentre vers les grandes serres. J’étais au centre pour acheter du papier épais.',
      'Si tu vois les premières serres, tu as déjà passé la Porte des Observatoires.',
    ],
    [
      'Oscar',
      0.44,
      'Je fais l’aller-retour entre les verriers et les gardiens des serres.',
      'Tu peux suivre les trottoirs jusqu’aux serres, puis traverser à la place suivante.',
    ],
    [
      'Jade',
      1.17,
      'Je descends des serres avec les commandes du jour.',
      'Je passe d’abord aux Observatoires, puis je continue vers les relieurs.',
    ],
  ],
  [
    [
      'Oren',
      0.08,
      'Je traverse la place des verriers pour rejoindre l’atelier de l’autre côté.',
      'Les rues derrière les maisons rejoignent la grande avenue aux carrefours.',
    ],
    [
      'Aïcha',
      0.55,
      'Je fais ma tournée des papeteries par les trottoirs des avenues.',
      'La traverse des lanternes est pratique quand on veut couper d’une rue à l’autre.',
    ],
    [
      'Léna',
      1.12,
      'J’attends que mon frère ferme l’atelier. Je marche un peu en attendant.',
      'Je repasse par les verriers avant de rentrer au centre.',
    ],
    [
      'Benoît',
      1.65,
      'Je livre de nouvelles feuilles aux relieurs, puis je reprends ma tournée par la rue latérale.',
      'Tu trouveras des ateliers des deux côtés de l’avenue.',
    ],
  ],
  [
    [
      'Éden',
      0.16,
      'Je viens de la place des horloges. Je vais voir si les grandes serres sont encore ouvertes.',
      'Les places traversent les trois avenues. Tu peux te repérer aux bâtiments qui les bordent.',
    ],
    [
      'Nora',
      0.44,
      'Je vais aux canaux après mon passage chez l’horloger.',
      'On longe la promenade avant d’arriver au quartier des grandes coupoles.',
    ],
    [
      'Loïc',
      1.28,
      'Je reviens des grandes coupoles. J’ai encore deux livraisons autour de la place des horloges.',
      'Vers la Porte des Observatoires, l’avenue ramène jusqu’au centre de Masadora.',
    ],
    [
      'Hana',
      1.62,
      'Je fais ma promenade des serres aux canaux avant de rentrer.',
      'Si tu continues, tu arriveras au quartier des grandes coupoles.',
    ],
  ],
]

function pedestrianRoute(from: Point, to: Point) {
  const start = nearbyActorGround(from, openGround)
  const end = nearbyActorGround(to, openGround)
  if (!start || !end) return []
  const path = routeThroughStreets({
    from: start,
    to: end,
    bridgeOpen: false,
    extra: (_, point) => !islandShelter(point),
  })
  return path
    ? [start, ...path.filter((point, index) => distance(point, path[index - 1] ?? start) > 0.025)]
    : []
}

function followSideStreets(points: Point[]) {
  const start = nearbyActorGround(points[0], openGround)
  if (!start) return []
  const route = [start]
  for (const to of points.slice(1)) {
    const from = route.at(-1)!
    if (distance(from, to) <= 0.025) continue
    if (clearActorRoute(from, to, openGround)) route.push(to)
    else {
      const detour = pedestrianRoute(from, to)
      if (detour.length < 2) return []
      route.push(...detour.slice(1))
    }
  }
  return route
}

function localJourneys(city: OuterCityPlan) {
  const [approach, next, , , end] = city.districts.map(({ z }) =>
    outerWorldPoint(city, { x: 0, z }),
  )
  const civic = visitDestination(city.town === '12' ? '33' : '51')!
  const ward = urbanWards.find(({ id }) => id === city.town + '-0')!
  const [outbound, inbound] = outerSideStreets(outerStreets(city))
  return [
    pedestrianRoute(civic, approach),
    pedestrianRoute(ward.point, next),
    followSideStreets([...outbound, ...inbound.slice().reverse()]),
    pedestrianRoute(approach, end),
  ]
}

export function residentJourneys() {
  return outerCities.flatMap((city) => {
    const isAntokiba = city.town === '12'
    const sheets = isAntokiba ? antokiba : masadora
    return localJourneys(city).flatMap((route, group) =>
      route.length < 2
        ? []
        : sheets[group].map(([name, phase, first, second], index) => ({
            town: isAntokiba ? ('antokiba' as const) : ('masadora' as const),
            id: `resident-${city.id}-${group + 1}-${index + 1}`,
            key: (isAntokiba ? -8500 : -8540) - group * 6 - index,
            name,
            phase,
            route,
            ward: (index + group) % 3 === 0,
            look: index + group * 2,
            replies: [first, second] as const,
          })),
    )
  })
}
