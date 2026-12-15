import { alternateQuestions, roomAliases } from './variants'
import { tiers as layout } from '../arabicAtlas/catalog'
import { videos as films } from '../arabicAtlas/media'
import { places } from './places'
import { practical } from './practical'
import type { SearchDocument } from '../siteSearchRanking'
export const root = '/es/black-whale/tour'
export const walk = '/es/tour?world=free'
export const faq = root + '/faq'
export const media = root + '/media'
export const share = root + '/share'
export const map = '/es/black-whale/map'
const summaries = [
  'Compara la zona de recepción con los espacios privados del sector real.',
  'Recorre los servicios reservados, la zona judicial y los espacios de ocio.',
  'Explora los servicios para los pasajeros y asómate al exterior.',
  'Sigue las vías de circulación entre puestos y servicios técnicos.',
  'Compara las zonas de carga con los espacios de uso cotidiano.',
]
export const floors = layout.map(({ number, visibleFrom, stops }) => ({
  name: 'Nivel ' + number + ' del Black Whale',
  number,
  visibleFrom,
  path: root + '/tier-' + number,
  description: summaries[number - 1],
  stops: stops.map(({ slug, id, image, chapter, visibleFrom }) => {
    const [name, description, look, evidence, caption] = places[slug]
    return {
      slug,
      id,
      image,
      chapter,
      visibleFrom,
      name,
      description,
      look,
      evidence,
      caption,
      number,
      path: root + '/' + slug,
      walk: walk + '&space=' + id,
    }
  }),
}))
export const rooms = floors.flatMap((f) => f.stops)
export type Room = (typeof rooms)[number]
export const videos = films.map(({ slug, release, poster, seconds, embed, destination }) => ({
  slug,
  release,
  poster,
  seconds,
  embed,
  destination,
  path: media + '/' + slug,
  ...(slug === 'the-crossing'
    ? {
        title: 'La travesía del Black Whale en 3D',
        description:
          'Sigue la salida del puerto y el cambio de luz en alta mar en esta recreación con sonido de olas.',
        markers: ['Salida del puerto', 'Anochecer en alta mar', 'Llegada y horizonte'],
      }
    : {
        title: 'Los catorce príncipes de Kakin',
        description:
          'Un recorrido breve por los príncipes y sus bestias guardianas de Nen antes de explorar el sector real.',
        markers: [] as string[],
      }),
}))
export const variants = [
  'Visita virtual al Black Whale',
  'Recorrido 3D por la Ballena Negra',
  'Tour virtual Black Whale 01',
  'Barco de Hunter x Hunter por dentro',
  'Explorar la nave de Kakin',
  'Mapa interactivo del barco de HxH en 3D',
  'Cómo recorrer el Black Whale desde el celular',
  'Visitar el Black Whale desde el móvil',
  'Pasear por el barco de la guerra de sucesión',
  'Ballena Negra 3D online',
  'Recorré el Black Whale en 3D',
  'Tour 3D de la Ballena Negra sin descargar',
]
export const guide = {
  path: root,
  name: 'Visita virtual al Black Whale en 3D en español',
  description:
    'Explora por dentro la Ballena Negra de Hunter × Hunter. Elige una de las cinco cubiertas y entra a pie en la reconstrucción de la nave de Kakin.',
}
export const pages = [
  guide,
  {
    path: faq,
    name: 'Preguntas sobre la visita 3D al Black Whale',
    description: 'Controles, planos, fuentes del manga y rutas por las salas.',
  },
  {
    path: media,
    name: 'Fotos y vídeos del Black Whale en 3D',
    description: 'Elige una captura para visitar ese lugar en el modelo.',
  },
  {
    path: share,
    name: 'Compartir la visita al Black Whale',
    description: 'Copia un enlace para una descripción de vídeo, una wiki o un foro.',
  },
]
export function catalog(cap?: number) {
  const max = cap ?? Infinity
  const tiers = floors
    .map((f) => ({ ...f, stops: f.stops.filter((r) => r.visibleFrom <= max) }))
    .filter((f) => f.stops.length)
  const stops = tiers.flatMap((f) => f.stops)
  const movies = cap === undefined ? videos : []
  const resources = [
    ...pages.slice(0, 3),
    { path: map, name: 'Mapa del Black Whale' },
    ...movies.map((v) => ({ path: v.path, name: v.title })),
    ...tiers,
    ...stops,
  ]
  const answers = practical
    .map(([id, question, answer]) => ({
      id,
      question,
      answer,
      room: undefined as Room | undefined,
    }))
    .concat(
      stops.flatMap((room) =>
        [
          {
            id: room.slug + '-place',
            question: '¿Dónde está este lugar del Black Whale?',
            answer: 'Nivel ' + room.number + '. ' + room.description,
          },
          { id: room.slug + '-look', question: '¿Qué puedo observar en 3D?', answer: room.look },
          {
            id: room.slug + '-source',
            question: '¿Qué capítulo sirve de referencia?',
            answer: 'Capítulo ' + room.chapter + '. ' + room.evidence,
          },
        ].map((q) => ({ ...q, question: room.name + ' · ' + q.question, room })),
      ),
    )
  return { tiers, stops, movies, resources, answers }
}
export function spanishDocuments(): SearchDocument[] {
  const doc = (
    item: { name: string; path: string; description: string; visibleFrom?: number },
    aliases: string[] = [],
  ): SearchDocument => ({
    id: 'page:' + item.path,
    kind: 'page',
    chapter: item.visibleFrom ?? null,
    dated: true,
    category: 'none',
    href: item.path,
    title: item.name,
    titleEn: item.name,
    titleFr: item.name,
    text: item.description,
    excerpt: item.description,
    aliases,
  })
  return [
    ...pages.map((p) => doc(p, p.path === root ? variants : [])),
    ...floors.map((f) =>
      doc(
        f,
        ['piso', 'planta', 'nivel', 'cubierta'].flatMap((n) => [
          n + ' ' + f.number,
          n + ' ' + f.number + ' del Black Whale',
        ]),
      ),
    ),
    ...rooms.map((r) =>
      doc(r, [...(roomAliases[r.slug] ?? []), r.name + ' Black Whale', r.name + ' Ballena Negra']),
    ),
    ...videos.map((v) => ({ ...doc({ ...v, name: v.title }), onlyUncapped: true })),
    ...catalog().answers.map((q) =>
      doc(
        {
          path: faq + '#' + q.id,
          name: q.question,
          description: q.answer,
          visibleFrom: q.room?.visibleFrom,
        },
        alternateQuestions(q.id),
      ),
    ),
  ]
}
