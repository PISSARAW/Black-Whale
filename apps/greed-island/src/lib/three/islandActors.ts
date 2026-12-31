import {
  aiai,
  antokiba,
  bunzen,
  dorias,
  lakeOverlook,
  limeiro,
  masadora,
  port,
  rockyArea,
  rubicuta,
  soufrabi,
  wolfForestCrossing,
  type Point,
} from '@black-whale/island-kit/geography'
import { antokibaRivalRoute } from '../antokibaTraffic'
import { banditRivalAnchor, banditRivalRoute } from '../banditTraffic'
import { bunzenRivalRoute } from '../bunzenTraffic'
import type { Book } from '../cards/book'
import { forgetActorPositions, publishActorPositions } from '../cards/effects/actorPositions'
import { fieldTrialCreature } from '../cards/effects/creatureTrials'
import { gameTime, type FieldProp } from '../cards/effects/state'
import { agendaPoint } from '../cards/rivalAgenda'
import { rivalStops } from '../cards/rivalCircuit'
import { rivalWalkPose } from '../cards/rivalWalking'
import { distance } from '../terrain'
import type { ActorPose } from '../localPatrol'
import { fieldCreatures, type CreatureId } from '../bestiary/creatures'
import { lakeRivalRoute } from '../lakeTraffic'
import { limeiroRivalRoute } from '../limeiroTraffic'
import { rubicutaRivalRoute } from '../rubicutaTraffic'
import { aiaiRivalRoute } from '../aiaiTraffic'
import { doriasRivalRoute } from '../doriasTraffic'
import { masadoraRivalRoute } from '../masadoraTraffic'
import { portRivalRoute } from '../portTraffic'
import { isRockyCreature, rockyCreature } from '../rockyWildlife'
import { rockyCampGround, rockyCampRivalRoute, rockyRivalAnchor } from '../rockyCamp'
import { shisoRivalRoute } from '../shisoTraffic'
import { soufrabiRivalRoute } from '../soufrabiTraffic'
import { streetWalker } from '../streetWalk'
import { townResidentMotion } from './townResidentMotion'
import { makeWolfPatrol } from '../wolfPatrol'

type ActorKind = 'rival' | 'resident' | CreatureId
export type IslandActorPose = ActorPose & { kind: ActorKind }
type Snapshot = { props: FieldProp[]; poses: Map<number, IslandActorPose> }
type Frame = { book: Book; position: Point; elapsed: number }

const localRivalRoutes = [
  { center: banditRivalAnchor, range: 9, route: banditRivalRoute },
  { center: rockyRivalAnchor, range: 9, route: rockyCampRivalRoute },
  { center: soufrabi, range: 23, route: soufrabiRivalRoute },
  { center: bunzen, range: 20, route: bunzenRivalRoute },
  { center: limeiro, range: 22, route: limeiroRivalRoute },
  { center: port, range: 16, route: portRivalRoute },
  { center: lakeOverlook, range: 9, route: lakeRivalRoute },
  { center: masadora, range: 19, route: masadoraRivalRoute },
]

export function islandActors() {
  const rivals = new Map<number, { anchor: Point; step: ReturnType<typeof streetWalker> }>()
  const wildlife = new Map<number, ReturnType<typeof rockyCreature>>()
  const residents = townResidentMotion()
  const scoutKey = -5560
  let patrol: ReturnType<typeof makeWolfPatrol> | undefined
  let snapshot: Snapshot = { props: [], poses: new Map() }
  let owner: Book | undefined

  function rivalRoute(prop: FieldProp & { actor: string }, book: Book, index: number) {
    const prairie = shisoRivalRoute(prop.point, prop.actor)
    if (prairie) return prairie
    const terraceGap = distance(prop.point, rubicuta)
    // The local walking areas overlap between the three towns.
    if (
      terraceGap <= 20 &&
      [antokiba, dorias].every((center) => terraceGap < distance(prop.point, center))
    )
      return rubicutaRivalRoute(prop.point, prop.actor, index)
    if (distance(prop.point, aiai) <= 20) return aiaiRivalRoute(prop.point, prop.actor, index)
    if (distance(prop.point, dorias) <= 21) return doriasRivalRoute(prop.point, prop.actor, index)
    const local = localRivalRoutes.find(
      ({ center, range }) => distance(prop.point, center) <= range,
    )
    if (local) return local.route(prop.point, index)
    if (distance(prop.point, antokiba) <= 20)
      return antokibaRivalRoute(prop.point, Boolean(agendaPoint(book, prop.actor)))
  }

  function localRival(prop: FieldProp & { actor: string }, frame: Frame, returning: boolean) {
    if (distance(frame.position, prop.point) > 50) return
    let rival = rivals.get(prop.key)
    if (!rival || distance(rival.anchor, prop.point) > 0.001) {
      const index = Math.abs(prop.key)
      const route = rivalRoute(prop, frame.book, index)
      if (!route) return
      const stand = distance(prop.point, rockyRivalAnchor) <= 9 ? rockyCampGround : undefined
      rival = { anchor: prop.point, step: streetWalker(route, index, { rival: true, stand }) }
      rivals.set(prop.key, rival)
    }
    return rival.step(frame.position, frame.elapsed, returning)
  }

  function rivalMotion(prop: FieldProp & { actor: string }, frame: Frame) {
    const walking = rivalWalkPose(frame.book, prop.actor)
    const life = frame.book.rivalLife
    const pauseInTown =
      life?.phase === 'rest' &&
      (rivalStops[life.stop]?.id === 'start' ||
        [dorias, aiai, rubicuta].some((center) => distance(prop.point, center) <= 12))
    if (walking && !pauseInTown) {
      rivals.delete(prop.key)
      return walking
    }
    const returning = Boolean(
      walking && pauseInTown && life.until - gameTime(frame.book.field, Date.now()) <= 3_900,
    )
    return localRival(prop, frame, returning)
  }

  function placeRival(prop: FieldProp, frame: Frame, next: Snapshot) {
    if (!prop.actor) return prop
    const motion = rivalMotion({ ...prop, actor: prop.actor }, frame)
    if (!motion) return prop
    next.poses.set(prop.key, { ...motion.pose, kind: 'rival' })
    return { ...prop, point: motion.point }
  }

  function placePack(prop: FieldProp, frame: Frame, next: Snapshot) {
    if (!prop.wild || prop.id !== '598' || distance(frame.position, wolfForestCrossing) > 38)
      return prop
    patrol ??= makeWolfPatrol()
    const [leader, ...scouts] = patrol(frame.position, frame.elapsed)
    for (const [index, scout] of scouts.entries()) {
      const key = scoutKey - index
      next.props.push({
        key,
        point: scout.point,
        form: 'creature',
        name: 'Loup de la meute',
        size: 0.96,
      })
      next.poses.set(key, { ...scout.pose, kind: 'wolfPack' })
    }
    next.poses.set(prop.key, { ...leader.pose, kind: 'wolfChief' })
    return { ...prop, point: leader.point }
  }

  function placeRockyCreature(prop: FieldProp, frame: Frame, next: Snapshot) {
    if (!prop.wild || !prop.id || distance(frame.position, rockyArea) > 52) return prop
    if (fieldTrialCreature(prop.id)) return prop
    const id = prop.source ?? prop.id
    const creature = fieldCreatures[prop.id]
    if (!creature || !isRockyCreature(id)) return prop
    let step = wildlife.get(prop.key)
    if (!step) {
      step = rockyCreature(id, prop.point)
      wildlife.set(prop.key, step)
    }
    const { point, pose } = step(frame.position, frame.elapsed, Boolean(prop.link))
    next.poses.set(prop.key, { ...pose, kind: creature.id })
    const link = prop.link && ([point, prop.link[1]] as [Point, Point])
    return { ...prop, point, link }
  }

  function discardAbsent(poses: Snapshot['poses']) {
    for (const actors of [rivals, wildlife]) {
      for (const key of actors.keys()) if (!poses.has(key)) actors.delete(key)
    }
    if (!poses.has(scoutKey)) patrol = undefined
  }

  function advance(props: FieldProp[], frame: Frame) {
    if (owner && owner !== frame.book) forgetActorPositions(owner)
    owner = frame.book
    const next: Snapshot = { props: [], poses: new Map() }
    const positions = new Map<string, { anchor: Point; point: Point }>()
    for (const prop of props) {
      const resident = residents.step(prop, frame.position, frame.elapsed)
      if (resident) {
        next.props.push({ ...prop, point: resident.point })
        next.poses.set(prop.key, { ...resident.pose, kind: 'resident' })
        continue
      }
      const wild =
        prop.id === '598' ? placePack(prop, frame, next) : placeRockyCreature(prop, frame, next)
      const active = placeRival(wild, frame, next)
      next.props.push(active)
      const actor = prop.actor ?? prop.source
      if (actor && active !== prop)
        positions.set(actor, { anchor: prop.point, point: active.point })
    }
    publishActorPositions(frame.book, positions)
    discardAbsent(next.poses)
    snapshot = next
    return next
  }

  return {
    advance,
    pointFor(prop: FieldProp) {
      const point =
        snapshot.poses.has(prop.key) && snapshot.props.find(({ key }) => key === prop.key)?.point
      return point ? { ...prop, point } : prop
    },
    clear() {
      if (owner) forgetActorPositions(owner)
      rivals.clear()
      wildlife.clear()
      residents.clear()
      patrol = undefined
      snapshot = { props: [], poses: new Map() }
    },
  }
}
