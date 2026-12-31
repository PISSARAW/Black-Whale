import type { MangaCastStaging } from '$lib/tour/mangaViews'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { theShip } from '$lib/tour/blueprint'
import {
  blocksTheFloor,
  distanceToBoundary,
  pointInPolygon,
  structureFootprint,
} from '$lib/tour/geometry'
import clock from '$lib/server/positionClock.json'
import concert from '../../../../../data/ship/melody-concert.json'

export type Actor = MangaCastStaging & {
  source?: 'panel'
  detail?: 'sprout' | 'collar'
  raised?: boolean
  pointing?: boolean
  witness?: string
}
type Lens = { space: string; at: Vec2; heading: number }
const delegates = clock.find((e) => e.id === '369.3')!.people
const front = ['loberry', 'belerainte', 'furykov', 'barrigen']
const students = [...front, ...delegates.filter((id) => !front.includes(id))]

function classroom(index: number, attack: boolean) {
  const attacked = attack && index >= 2
  const people: Actor[] = students.map((characterId, i) => ({
    characterId,
    at: [-1.4 + Math.floor(i / 4) * 1.48, 1 + (i % 4) * 1.14],
    heading: -Math.PI / 2,
    pose: attacked && characterId === 'barrigen' ? 'fallen' : 'idle',
    detail: attack && index === 1 && characterId === 'barrigen' ? 'collar' : undefined,
    pointing: attack && index === 0 && characterId === 'loberry',
    raised: !attack && index === 2 && ['furykov', 'belerainte'].includes(characterId),
  }))
  people.push({ characterId: 'kurapika', at: [-3.75, 4.12], heading: 1.75 })
  if (attack && index >= 2) people[3].at = [-1.42, 4.87]
  if (attack && index === 0)
    people.push({
      characterId: 'silent-majority',
      at: [-3.8, 1.14],
      floorOffset: 1.15,
      heading: 1.1,
      witness: 'loberry',
    })
  if (attack && index === 4) people.splice(3, 1)
  return { people, line: attack || index > 0 }
}

// Only distribute people explicitly present together. A scene can follow two
// simultaneous events (e.g. the twins leave while Melody stays on stage).
const inFrame: Record<string, number[][]> = {
  'silent-majority': [[], [], [], [], [], [0, 1], [0, 1, 2], [0, 1, 2, 3, 4]],
  'suite-1014': [[], [1], [0, 1]],
  camilla: [
    [0, 1],
    [0, 1],
    [0, 1, 2],
  ],
  luini: [
    [0, 1, 2],
    [0, 1, 2, 3],
    [1, 2, 3],
  ],
  melody: [[0], [0, 1], [0], [0]],
  theta: [
    [0, 1],
    [0, 1],
    [0, 1, 2],
  ],
  'room-3101': [[0], [0, 1], [0]],
  'heil-ly': [
    [0, 1],
    [0, 1, 2, 3],
    [0, 1],
    [0, 1],
  ],
  longhi: [
    [0, 1],
    [0, 1],
    [0, 1],
  ],
  hisoka: [[0], [0, 1], [0]],
  morena: [
    [0, 1],
    [0, 1],
    [0, 1],
  ],
  casino: [[0], [0, 1], [0]],
}

function suggestedPositions(lens: Lens) {
  const ship = theShip()
  const room = ship.spaces.get(lens.space)!
  const plan = ship.plans.get(room.tierId)!
  const fixtures = plan.structures
    .filter((s) => s.spaceId === room.id && s.kind !== 'platform' && blocksTheFloor(s))
    .map(structureFootprint)
  const sin = Math.sin(lens.heading),
    cos = Math.cos(lens.heading)
  const valid = (at: Vec2) =>
    pointInPolygon(at, room.footprint) &&
    distanceToBoundary(at, room.footprint) > 0.27 &&
    !fixtures.some((f) => pointInPolygon(at, f) || distanceToBoundary(at, f) < 0.24)
  const candidates: Vec2[] = []
  for (const distance of [2.85, 3.8, 2, 4.85, 1.36, 6.1]) {
    for (const shift of [-0.24, 0.24, 0, -0.55, 0.55]) {
      const x = lens.at[0] + distance * (shift * cos - sin)
      const z = lens.at[1] - distance * (cos + shift * sin)
      if (valid([x, z])) candidates.push([x, z])
    }
  }
  return candidates
}

function fit(actors: Actor[], points: Vec2[]) {
  return points.find(([x, z]) => actors.every(({ at }) => Math.hypot(at[0] - x, at[1] - z) > 0.95))
}

function posture(key: string, id: string): Partial<Actor> {
  if (key === 'silent-majority.7' && id === 'yuri') return { detail: 'sprout', heading: -1.6 }
  if (id === 'woody') return { pose: 'fallen', at: [8.65, 8.48], heading: -0.13 }
  if (key === 'room-3101.1' && id === 'tassi') return { pose: 'fallen' }
  if (key === 'camilla.1') return { pose: id === 'musse' ? 'fallen' : 'kneeling' }
  if (key === 'hisoka.1' && id === 'bonolenov-ndongo') return { bonolenovDisguise: 'hisoka' }
  return concertPosture(key, id)
}

function concertPosture(key: string, id: string): Partial<Actor> {
  if (key === 'melody.3') return { at: [-0.58, -4.2], heading: 0.6 }
  if (key === 'melody.0')
    return {
      at: [concert.performer.at[0], concert.performer.at[1]],
      heading: concert.performer.heading,
      pose: 'flute',
    }
  if (key === 'melody.1')
    return id === 'prince-fugetsu'
      ? { at: [0.38, -0.88], heading: 1.04 }
      : { at: [1.48, -0.41], heading: -1.64 }
  return {}
}

function orientation(lens: Lens, at: Vec2, index: number) {
  const facing = Math.atan2(lens.at[0] - at[0], lens.at[1] - at[1])
  return index < 0 ? facing : facing + (index % 2 === 0 ? -0.66 : 0.66)
}

type SetUp = { ids: string[]; lens: Lens; staging?: readonly MangaCastStaging[]; masked: boolean }
function panelPosition(scene: SetUp, id: string) {
  return scene.staging?.find(
    (p) => p.characterId === id && (!p.spaceId || p.spaceId === scene.lens.space),
  )
}

export function stagingFor(slug: string, index: number, scene: SetUp) {
  if (scene.masked) return { people: [] as Actor[], line: false }
  if (slug === 'nen-lessons' || (slug === 'silent-majority' && index <= 4))
    return classroom(index, slug === 'silent-majority')
  return castInRoom(slug, index, scene)
}
function castInRoom(slug: string, index: number, scene: SetUp) {
  const { lens, ids } = scene
  const people: Actor[] = []
  const candidates = suggestedPositions(lens)
  for (const n of inFrame[slug][index]) {
    const characterId = ids[n]
    const published = panelPosition(scene, characterId)
    const pose = posture(slug + '.' + index, characterId)
    const at = published?.at ?? pose.at ?? fit(people, candidates)
    if (!at) continue
    const heading = orientation(lens, at, ids.length > 1 ? n : -1)
    people.push({
      characterId,
      at,
      heading,
      unmasked: slug === 'theta',
      ...pose,
      ...published,
      source: published ? 'panel' : undefined,
    })
  }
  if (slug === 'melody' && index === 3)
    people.push({ characterId: 'without-you', at: [0.64, -3.9], heading: -0.39 })
  return { people, line: false }
}
