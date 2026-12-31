import { stateAnswer } from './stateQuestion'
import { assessAlibi, encounterAt, type PositionResult } from '@black-whale/world-model'
import { foldSearch } from '@black-whale/archive/search/text'
import { visiblePeople, movements, type WindowFilters } from './warPeople'
import { worldScenes, roomNumber, royalRoom, type ScenePoint } from './worldScenes'
import { planTrip } from '$lib/shipRoutes'
import type { WorldQuestion } from './worldQuestion'

type Person = { id: string; canonicalName: string }
type Request = { scope: WindowFilters; question: WorldQuestion; people: Person[] }
export type WorldCitation = { chapter: number; href: string; text: string; sources?: string[] }

async function subjects(text: string, chapter: number) {
  const words = new Set(text.split(' '))
  return (await visiblePeople(chapter)).filter((p) => {
    const name = foldSearch(p.canonicalName)
    const first = name.split(' ')[0]
    return (' ' + text + ' ').includes(' ' + name + ' ') || (first.length >= 4 && words.has(first))
  })
}

function sceneLink(scene: ScenePoint, text: string, other?: ScenePoint): WorldCitation {
  const anchors = new Set([...scene.position.eventIds, ...(other?.position.eventIds ?? [])])
  anchors.delete(scene.eventId)
  const sources = [...anchors].map((id) => '/events/' + encodeURIComponent(id))
  return {
    chapter: scene.chapter,
    href: '/events/' + encodeURIComponent(scene.eventId),
    text: '#' + scene.sequence + ' · ' + text,
    sources,
  }
}

const statuses = {
  CONFIRMED: ['confirmée', 'confirmed'],
  PROBABLE: ['probable', 'probable'],
  POSSIBLE: ['possible', 'possible'],
  LAST_KNOWN: ['dernière position connue', 'last known'],
  CONFLICT: ['sources contradictoires', 'conflicting sources'],
  UNKNOWN: ['indéterminée', 'unknown'],
}
function place(position: PositionResult, fr: boolean) {
  const number = roomNumber(position.locationId)
  if (number) return (fr ? 'chambre ' : 'room ') + number
  const tier = position.locationId?.match(/^tier-(\d+)(?:-|$)/)?.[1]
  return tier ? (fr ? 'niveau ' : 'tier ') + tier : ''
}

function detail(scene: ScenePoint, person: Person, fr: boolean) {
  const { position } = scene
  const label = place(position, fr)
  if (!label || position.status === 'LAST_KNOWN') return ''
  return person.canonicalName + ' · ' + label + ' (' + statuses[position.status][fr ? 0 : 1] + ')'
}

function meetingLabel(status: 'NECESSARY' | 'POSSIBLE', fr: boolean) {
  if (status === 'NECESSARY') return fr ? 'Coprésence attestée' : 'Confirmed co-presence'
  return fr ? 'Coprésence possible' : 'Possible co-presence'
}

function meeting(points: ScenePoint[], request: Request) {
  const [a, b] = points
  const { people, scope, question } = request
  const fr = scope.locale === 'fr'
  const status = encounterAt(a, b).status
  if (status === 'UNKNOWN') return []
  const room = question.rooms[0]
  if (room && !points.every((p) => roomNumber(p.position.locationId) === room)) return []
  const names = people.map((p) => p.canonicalName).join(' + ')
  const where = place(a.position, fr)
  if (!where) return []
  if (status === 'EXCLUDED')
    return [
      sceneLink(
        a,
        detail(a, people[0], fr) +
          ' · ' +
          detail(b, people[1], fr) +
          (fr ? ' — Rencontre exclue à cet instant.' : ' — Encounter excluded at this instant.'),
      ),
    ]
  const label = meetingLabel(status, fr)
  return [
    sceneLink(
      a,
      names +
        ' · ' +
        where +
        ' — ' +
        label +
        (fr ? '. Échange non établi.' : '. Interaction unconfirmed.'),
      b,
    ),
  ]
}

function presence(point: ScenePoint, request: Request) {
  const { question, people, scope } = request
  const fr = scope.locale === 'fr'
  const observed = detail(point, people[0], fr)
  if (!observed) return []
  const room = question.rooms[0]
  if (!room) return [sceneLink(point, observed)]
  if (!point.exact) return []
  // The proposed room belongs to the question. It never enters the evidence index.
  const claim = {
    ...point,
    exact: true,
    position: {
      ...point.position,
      locationId: royalRoom(room),
      status: 'POSSIBLE' as const,
      sourceIds: ['query'],
    },
  }
  const status = assessAlibi(claim, point).status
  const verdict = {
    COMPATIBLE: ['compatible', 'compatible'],
    CONTRADICTORY: ['contredite', 'contradicted'],
    UNKNOWN: ['indéterminée', 'undetermined'],
  }[status][fr ? 0 : 1]
  return [
    sceneLink(
      point,
      observed +
        (fr ? ' — Présence en chambre ' : ' — Presence in room ') +
        room +
        ' ' +
        verdict +
        (fr ? ' à cet instant.' : ' at this instant.'),
    ),
  ]
}

function routeEnds(question: WorldQuestion, fr: boolean) {
  const { rooms, text } = question
  if (rooms.length !== 2 || rooms.some((r) => !roomNumber(royalRoom(r)))) return []
  const parts = text.split(/\b\d+\b/)
  return rooms.map((number, i) => {
    const corridor = /\b(?:couloir|corridor|hallway)\b/.test(parts[i])
    const slug = royalRoom(number)
    const prefix = fr ? 'Couloir devant ' : 'Corridor outside '
    return {
      slug: corridor ? slug.replace('sector-room', 'sector-corridor-outside-room') : slug,
      label: corridor ? prefix + number : number,
    }
  })
}
async function access(scope: WindowFilters, question: WorldQuestion) {
  const fr = scope.locale === 'fr'
  const [from, to] = routeEnds(question, fr)
  if (!from || !to || from.slug === to.slug) return []
  const { shipAtlas } = await import('./shipRoutes')
  const { theShip } = await import('$lib/tour/blueprint')
  // Use the entire cited plan for detours. Never return the names of intermediate locations.
  const locations = theShip().blueprint.spaces.flatMap((s) =>
    s.locationId ? [{ slug: s.locationId }] : [],
  )
  const atlas = shipAtlas(locations, scope.chapter)
  const index = (slug: string) => String(atlas.places.findIndex((p) => p.location === slug))
  const trip = planTrip(atlas, { from: index(from.slug), to: index(to.slug) })
  if (!trip) return []
  const message = trip.path.length
    ? fr
      ? 'Passage sur le plan, durée et autorisation inconnues.'
      : 'Mapped passage, duration and permission unknown.'
    : fr
      ? 'Connexion indéterminée sur ce plan partiel.'
      : 'Connection unknown on this partial plan.'
  return [
    {
      chapter: scope.chapter,
      href: '/ship?positions=world',
      text: from.label + ' → ' + to.label + ' · ' + message,
    },
  ]
}

async function trajectory(scope: WindowFilters, person: Person) {
  const { hits } = await movements({ ...scope, query: '' })
  return hits
    .filter((h) => h.id === person.id)
    .map((h) => {
      const state = scope.locale === 'fr' ? 'Étape répertoriée' : 'Recorded stop'
      const door = h.door
        ? (scope.locale === 'fr' ? ' devant la chambre ' : ' outside room ') + h.door
        : ''
      const params = new URLSearchParams({
        view: 'positions',
        q: h.name,
        chapter: String(h.chapter),
      })
      return {
        chapter: h.chapter,
        href: '/war?' + params,
        text: state + ' · ' + h.name + ' — ' + h.place + door + (h.probable ? ' (probable)' : ''),
      }
    })
}

function valid(question: WorldQuestion, count: number) {
  switch (question.kind) {
    case 'encounter':
      return count === 2 && question.rooms.length <= 1
    case 'theory':
      return (
        (count === 2 && question.rooms.length <= 1) || (count === 1 && question.rooms.length === 1)
      )
    case 'alibi':
      return count === 1 && question.rooms.length === 1
    default:
      return count === 1
  }
}

export async function worldAnswers(
  scope: WindowFilters,
  question: WorldQuestion,
): Promise<WorldCitation[]> {
  if (question.kind === 'access') return access(scope, question)
  const people = await subjects(question.text, scope.chapter)
  if (!valid(question, people.length)) return []
  if (question.kind === 'state') return stateAnswer(scope, people[0].id, question.stateKind)
  if (question.kind === 'trajectory') return trajectory(scope, people[0])
  if (question.rooms.some((n) => !roomNumber(royalRoom(n)))) return []
  const scenes = await worldScenes(
    scope,
    people.map((p) => p.id),
    question.kind === 'position',
  )
  const request = { scope, question, people }
  return scenes
    .reverse()
    .flatMap((points) =>
      people.length === 2 ? meeting(points, request) : presence(points[0], request),
    )
}
