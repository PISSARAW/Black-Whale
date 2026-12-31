import { roomActivity } from '$lib/tour/roomActivity'
import { twoShot } from './staging'
import * as T from 'three'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { hasLikeness } from '@black-whale/scene-kit/tour/humanProfiles'
import { lightFigure } from './photography'
import { marks, vantage, travel, offset } from './blocking'
import { act, part, eyeHeight, type Performer } from './acting'
import { crossing } from './crossing'
import { buildRoom, type SetPiece } from './room'
import { clamp, smooth, type Actor, type Camera } from './model'
import type { Feed } from './feeds'
import type { Clock } from './exterior'

function identityFor(name: string) {
  const id = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
  const short = id.replace(/-hui-guo-rou$/, '').replaceAll('-', '')
  return [id, 'prince-' + short, 'queen-' + short, short].find(hasLikeness) ?? id
}
function performer(actor: Actor, aura: boolean) {
  const identity = identityFor(actor.identity ?? actor.name)
  return buildHumanFigure({
    THREE: T,
    seen: {
      ...actor.shown!,
      kind: 'avatar',
      size: 0.42,
      human: {
        role: 'witness',
        pose: 'idle',
        identity,
        ...actor.shown?.human,
        aura: aura ? 'ren' : 'none',
      },
    },
    glow: (color, opacity) => new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 }),
  })
}

function stageCast(set: SetPiece, feed: Feed, nen: boolean) {
  const spots = marks(set, feed.crew)
  const pair = feed.stop?.kind === null || feed.comparison === 'canon' ? twoShot(set, spots) : null
  const actors: Performer[] = (pair?.cast ?? spots).map((mark, i) => {
    const actor = feed.crew[i]
    const model = performer(actor, nen && i === 0)
    lightFigure(model.root, set.light)
    set.scene.add(model.root)
    const direction = part(actor, i, feed.action ?? '')
    const target = actor.entityId === feed.actor?.entityId
    return {
      ...mark,
      model,
      direction,
      target,
      activity: roomActivity(set.room),
      stride: direction.passive ? 0 : mark.stride,
    }
  })
  return { actors, pair }
}
type Cast = Performer[]
function animate(cast: Cast, set: SetPiece, { clock, nen }: { clock: Clock; nen: boolean }) {
  for (const body of cast) act(body, clock, set.floor)
  const energy = nen ? 0.58 + 0.23 * Math.sin(clock.reduced ? 0 : clock.time * 5) : 0
  set.light.update(
    clock.hour,
    cast.map((b) => b.model.root.position),
    energy,
  )
  const exposure = set.light.uniforms.day.value
  set.panes.material.color.setRGB(
    0.06 + 0.67 * exposure,
    0.14 + 0.72 * exposure,
    0.29 + 0.69 * exposure,
  )
}
function aimEyes(camera: T.PerspectiveCamera, clock: Clock, body: Cast[number]) {
  camera.position.copy(body.model.root.position)
  camera.position.y += eyeHeight(body)
  const { yaw, pitch } = clock.rig
  camera.rotation.set(pitch, body.model.root.rotation.y + yaw + Math.PI, 0, 'YXZ')
}
function sweepFor(clock: Clock, style: Camera) {
  return clock.reduced || style !== 'director' ? 0 : smooth(clock.progress) - 0.5
}
function orbit(
  set: SetPiece,
  cast: Cast,
  view: { camera: T.PerspectiveCamera; clock: Clock; style: Camera; angle: number },
) {
  const { camera, clock, style, angle } = view
  const { rig } = clock
  const lead = cast[0]
  const aim = lead
    ? lead.model.root.position.clone()
    : new T.Vector3(set.center[0], set.floor, set.center[1])
  const shoulder = style === 'shoulder' && lead
  const sweep = sweepFor(clock, style)
  const yaw = (shoulder ? lead.yaw + Math.PI + 0.28 : angle) + rig.yaw + sweep * 0.28
  const base = shoulder ? 2.05 : 2.85 - sweep * 1.55
  const d = Math.min(Math.max(0.45, travel(set, [aim.x, aim.z], yaw)), base / rig.scale)
  if (!shoulder)
    camera.fov = Math.max(
      camera.fov,
      Math.min(96, (2 * Math.atan2(1.05, d * rig.scale) * 180) / Math.PI),
    )
  const h = clamp(1.52 + rig.pitch * d - 0.26 * sweep, set.height * 0.15, set.height - 0.15)
  const eye = lead ? eyeHeight(lead) : 1.55
  aim.y += shoulder ? eye - 0.09 : eye - clamp(d * 0.16, 0.16, 0.53)
  if (shoulder) {
    aim.x += 0.34 * Math.cos(yaw)
    aim.z -= 0.34 * Math.sin(yaw)
  }
  camera.position.set(aim.x + d * Math.sin(yaw), set.floor + h, aim.z + d * Math.cos(yaw))
  camera.lookAt(aim)
  moveCamera(set, camera, clock)
}
function moveCamera(set: SetPiece, camera: T.PerspectiveCamera, { rig }: Clock) {
  const pan = Math.hypot(rig.x, rig.z)
  if (pan > 0) {
    const origin: [number, number] = [camera.position.x, camera.position.z]
    const ray = Math.atan2(rig.x, rig.z)
    const point = offset(origin, ray, Math.min(pan, travel(set, origin, ray)))
    camera.position.set(point[0], camera.position.y, point[1])
  }
}
function setPath(set: SetPiece, cast: Cast, feed: Feed) {
  if (!feed.stop || feed.future || !cast[0]) return
  const paired = !!feed.paired && cast.length > 1
  const stationary = cast.slice(paired ? 2 : 1)
  const track = crossing(
    set,
    feed.stop,
    stationary.map((body) => body.at),
  )
  if (!track) return
  for (const body of stationary) body.stride = 0
  cast[0].path = { track, paired, behind: false }
  if (paired) cast[1].path = { track, paired, behind: true }
}
function shotClock(clock: Clock, feed: Feed) {
  if (feed.stop) {
    const { start, end } = feed.stop
    return { ...clock, progress: clamp((clock.time - start) / (end - start), 0, 1) }
  }
  if (feed.comparison === 'canon') return { ...clock, progress: Math.min(1, clock.time / 4) }
  return clock
}
function railAngle(lead: Performer, clock: Clock) {
  const yaw = lead.model.root.rotation.y
  return yaw + (clock.progress < 0.48 ? 0.28 : Math.PI - 0.28)
}
function rise(
  camera: T.PerspectiveCamera,
  set: SetPiece,
  flight: { actor?: Performer; lift: number },
) {
  const { actor, lift } = flight
  const [x, z] = actor?.at ?? set.center
  const start = camera.quaternion.clone()
  const origin = camera.position.clone()
  camera.position.set(x, set.floor + set.height - 0.09, z + 0.045)
  camera.lookAt(x, set.floor, z)
  camera.quaternion.slerp(start, 1 - lift)
  camera.position.lerp(origin, 1 - lift)
  camera.fov += (96 - camera.fov) * lift
}
function eyeClearance(set: SetPiece, point: readonly [number, number], yaw: number) {
  let d = 0.27
  while (d < 3.6 && set.eyeClear(offset(point, yaw, d + 0.045))) d += 0.045
  return d
}
function portrait(
  lead: Performer,
  set: SetPiece,
  view: { camera: T.PerspectiveCamera; clock: Clock },
) {
  const { camera, clock } = view
  const { rig } = clock
  const aim = lead.model.root.position.clone()
  aim.y += eyeHeight(lead) - 0.055
  const yaw = lead.model.root.rotation.y + rig.yaw + 0.21
  // The walking clearance includes tables and seats well below eye level.
  // Limit portrait lenses against walls, so passing a chair cannot snap the framing.
  const d = Math.min(eyeClearance(set, [aim.x, aim.z], yaw), 1.23 / rig.scale)
  camera.fov = clamp(
    (2 * Math.atan2(0.32 / Math.min(1, camera.aspect), d * rig.scale) * 180) / Math.PI,
    21,
    88,
  )
  camera.position.set(
    aim.x + Math.sin(yaw) * d,
    aim.y + 0.085 + rig.pitch * d,
    aim.z + Math.cos(yaw) * d,
  )
  camera.lookAt(aim)
  moveCamera(set, camera, clock)
}
export function cabin(feed: Feed, nen: boolean) {
  const set = buildRoom(feed.room!)
  const camera = new T.PerspectiveCamera(54, 1, 0.035, 120)
  const { actors, pair } = stageCast(set, feed, nen)
  const cast = [...actors].sort((a, b) => Number(b.target) - Number(a.target))
  setPath(set, actors, feed)
  const angle = pair?.angle ?? vantage(set, cast)
  function prepareCamera(clock: Clock, aspect: number, style: Camera) {
    const eyes = style === 'eyes' && cast[0]
    if (cast[0]) cast[0].model.root.visible = !eyes
    camera.aspect = aspect
    camera.fov = eyes ? clamp(74 / clock.rig.scale, 27, 105) : aspect < 1 ? 72 : 54
    return eyes
  }
  function update(shared: Clock, aspect: number, style: Camera) {
    const clock = shotClock({ ...shared, hour: feed.hour ?? shared.hour }, feed)
    animate(actors, set, { clock, nen })
    const eyes = prepareCamera(clock, aspect, style)
    if (eyes) aimEyes(camera, clock, eyes)
    else if (style === 'portrait' && cast[0]) portrait(cast[0], set, { camera, clock })
    else if (pair && style === 'director') {
      const t = sweepFor(clock, style)
      const yaw = pair.angle + clock.rig.yaw + 0.1 * t
      const d = Math.min(
        Math.max(0.45, travel(set, pair.mid, yaw)),
        (3.4 - 0.7 * t) / clock.rig.scale,
      )
      const at = offset(pair.mid, yaw, d)
      camera.fov = Math.max(
        camera.fov,
        Math.min(96, (Math.atan2(1.48 / Math.min(1, aspect), d * clock.rig.scale) * 360) / Math.PI),
      )
      camera.position.set(
        at[0],
        set.floor + clamp(1.52 + clock.rig.pitch * d, 0.3, set.height - 0.18),
        at[1],
      )
      camera.lookAt(pair.mid[0], set.floor + 1.22, pair.mid[1])
      moveCamera(set, camera, clock)
    } else {
      const rail = cast[0]?.path ? railAngle(cast[0], clock) : angle
      orbit(set, cast, { camera, clock, style, angle: rail })
    }
    if (clock.lift) rise(camera, set, { actor: cast[0], lift: clock.lift })
    camera.updateProjectionMatrix()
  }
  return { scene: set.scene, camera, update }
}
