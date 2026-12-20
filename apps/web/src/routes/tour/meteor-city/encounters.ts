import { createChatter, type Caption } from './chatter'
import { companion, snapshot, type Leader, type Pose } from './companions'
import { MathUtils, type Scene } from 'three'
import { disposeBanquetDetails } from '$lib/tour/banquetDetailBuilder'
import { childFigure } from './thirdPerson'
import { animateChild } from './childMotion'
import { children } from './players'
import { createWalk, distance, type ChildId } from './roaming'
import { district, eyeHeight, type Area } from './walking'

export type Encounter = { id: ChildId; talking: boolean } | null
interface View extends Leader {
  area: Area
  walking: boolean
}
function resident(id: ChildId) {
  const walk = createWalk(id)
  let actor: ReturnType<typeof childFigure> | undefined
  let cycle = 0,
    yaw = 0,
    level = 0

  let local: typeof walk.p | undefined
  let height = 0
  function leave(area: Area) {
    if (!actor?.cast.model.root.visible) return
    const { x, y, z } = actor.cast.model.root.position
    local = { x, z, area }
    height = y
  }
  function follow(scene: Scene, pose: Pose, time: number) {
    local = undefined
    const figure = show(scene)
    const { root } = figure.cast.model
    root.position.set(pose.x, pose.motion.feet, pose.z)
    const turn = pose.yaw - root.rotation.y
    root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.35
    root.visible = true
    animateChild(
      figure.cast,
      { action: pose.action, cycle: pose.cycle, time: time / 1000 },
      pose.motion,
    )
    figure.groundFeet(pose.action, pose.motion)
  }
  function show(scene: Scene) {
    if (!actor) {
      actor = childFigure(id)
      scene.add(actor.cast.model.root)
    }
    return actor
  }
  function hide() {
    local = undefined
    if (actor) actor.cast.model.root.visible = false
  }
  function dispose() {
    if (actor) disposeBanquetDetails(actor.cast.model.root)
    actor = undefined
  }
  function step(dt: number, watch: boolean, v: View) {
    if (local && !watch) {
      const next = { x: local.x + Math.sin(yaw) * dt, z: local.z + Math.cos(yaw) * dt }
      const floor = v.terrain.floor(next, height, 0.32)
      if (floor === null || Math.abs(floor - height) > 0.4) {
        yaw += 2.1
        return 0
      }
      height = floor
      Object.assign(local, next)
      cycle += dt / 0.89
      return dt
    }
    const { x, z } = walk.p
    if (watch) return 0
    const moved = walk.advance(dt)
    if (moved > 0) yaw = Math.atan2(walk.p.x - x, walk.p.z - z)

    cycle += moved / 0.89
    return moved
  }
  const offset = { x: 0, z: 0 }
  function sidestep(v: View, neighbors: { id: ChildId; p: typeof walk.p }[], dt: number) {
    const p = walk.p
    const others = neighbors.filter((n) => n.id !== id).map((n) => n.p)
    const visitor = v.camera.position
    let x = 0,
      z = 0
    for (const other of [visitor, ...others]) {
      const gap = distance(p, other)
      if (gap > 1.3) continue
      // Use the perpendicular to the route to keep passing children apart.
      const ax = Math.cos(yaw),
        az = -Math.sin(yaw)
      const side = (p.x - other.x) * ax + (p.z - other.z) * az
      const clearance = other === visitor ? 0.83 : 0.45
      const shift =
        (side < 0 ? -1 : 1) *
        Math.max(0, clearance - Math.abs(side)) *
        Math.min(1, (1.3 - gap) * 1.8)
      x += ax * shift
      z += az * shift
    }
    const candidate = {
      x: p.x + MathUtils.damp(offset.x, x, 10, dt),
      z: p.z + MathUtils.damp(offset.z, z, 10, dt),
    }
    if (v.terrain.floor(candidate, eyeHeight(p.area, p.z) - 1.62, 0.32) === null) return p
    offset.x = candidate.x - p.x
    offset.z = candidate.z - p.z
    return candidate
  }
  function draw(
    scene: Scene,
    v: View,
    state: { watch: boolean; moved: number; dt: number; near: { id: ChildId; p: typeof walk.p }[] },
  ) {
    const p = local ?? sidestep(v, state.near, state.dt)
    const y = v.terrain.floor(p, local ? height : eyeHeight(v.area, p.z) - 1.62, 0.32)
    if (y === null) return hide()
    const actor = show(scene)
    const { root } = actor.cast.model
    const { watch, moved, dt } = state
    const visitor = v.camera.position
    const heading = watch ? Math.atan2(visitor.x - p.x, visitor.z - p.z) : yaw
    const turn = heading - root.rotation.y
    if (!root.visible || root.position.lengthSq() === 0) root.rotation.y = heading
    else root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 9))
    root.visible = true
    level = Math.abs(level - y) > 0.3 ? y : MathUtils.damp(level, y, 14, dt)
    root.position.set(p.x, level, p.z)
    const motion = { feet: level, ground: y, velocity: 0, airborne: false, grip: null }
    const action = moved ? 'walk' : 'idle'
    animateChild(actor.cast, { action, cycle, time: v.time / 1000 }, motion)
    if (watch) {
      const rig = actor.cast.rig
      rig.head.rotation.x -= 0.11 + 0.045 * Math.sin(v.time * 0.006)
      rig.arms[1].rotation.z = 1.15
      actor.cast.model.joints.elbows[1].rotation.set(
        -0.3,
        0,
        1.66 + 0.29 * Math.sin(v.time * 0.009),
      )
    }
    actor.groundFeet(action, motion)
  }
  function audible(v: View) {
    const root = actor?.cast.model.root
    if (!root?.visible) return false
    const from = v.camera.position
    const d = distance(root.position, from)
    return d <= 8 && Math.abs(root.position.y + 1.4 - from.y) <= 4
  }
  return {
    audible,
    id,
    get p() {
      return local ?? walk.p
    },
    leave,
    follow,
    step,
    hide,
    dispose,
    draw,
  }
}

type Resident = ReturnType<typeof resident>
function inSight(person: Resident, v: View) {
  const { p } = person
  const from = v.camera.position
  const d = distance(p, from)
  const y = eyeHeight(p.area, p.z) - 0.58
  if (d < 0.42 || d > 3.6 || Math.abs(y - from.y) > 1.65) return false
  const yaw = v.camera.rotation.y
  const forward = (from.x - p.x) * Math.sin(yaw) + (from.z - p.z) * Math.cos(yaw)
  if (forward < d * 0.55) return false
  for (let t = 0.1; t < 1; t += 0.12 / d) {
    if (
      v.terrain.obstructed({
        x: from.x + (p.x - from.x) * t,
        z: from.z + (p.z - from.z) * t,
        y: from.y + (y - from.y) * t,
      })
    )
      return false
  }
  return true
}

export function createEncounters(
  scene: Scene,
  notify: (value: Encounter) => void,
  party?: (ids: ChildId[]) => void,
) {
  let chatter: ReturnType<typeof createChatter> | undefined
  function listen(speak: (line: Caption | null) => void, busy?: () => boolean) {
    chatter = createChatter(speak, busy)
  }
  const people = children.map(([id]) => resident(id))
  const members = new Map<Resident, ReturnType<typeof companion>>()
  let area: Area = 'city'
  function changed() {
    party?.([...members.keys()].map((a) => a.id))
  }
  function invite() {
    if (!talking || !current) return
    const slots = new Set([...members.values()].map((m) => m.slot))
    let slot = 0
    while (slots.has(slot)) slot++
    members.set(current, companion(current.p, slot))
    close()
    changed()
  }
  function release(id: string) {
    const a = people.find((p) => p.id === id)
    if (!a || !members.delete(a)) return
    a.leave(area)
    cooldown.set(a, last + 1200)
    changed()
  }
  function regroup() {
    chatter?.reset()
    members.forEach((m) => m.reset())
  }
  function follow(v: View) {
    if (!members.size || !v.walking) return
    const frame = snapshot(v)
    const group = [{ x: frame.x, z: frame.z }]
    for (const [a, member] of members) {
      const pose = member.advance(frame, v.terrain, group)
      group.push(pose)
      a.follow(scene, pose, v.time)
    }
  }
  let self = ''
  let current: Resident | undefined
  let talking = false,
    until = 0,
    last = 0
  const cooldown = new Map<Resident, number>()
  function close() {
    if (!current) return
    cooldown.set(current, last + 4500)
    current = undefined
    talking = false
    notify(null)
  }
  function interact() {
    if (!current) return
    if (talking) return close()
    chatter?.reset()
    talking = true
    notify({ id: current.id, talking })
  }
  function choose(v: View, near: Resident[]) {
    if (current && (!near.includes(current) || !inSight(current, v))) close()
    if (current && !talking && last > until) close()
    if (current || !v.walking) return
    current = near
      .filter((a) => (cooldown.get(a) ?? 0) <= last && inSight(a, v))
      .sort((a, b) => distance(a.p, v.camera.position) - distance(b.p, v.camera.position))[0]
    if (current) {
      until = last + 6500
      notify({ id: current.id, talking: false })
    }
  }
  function chat(v: View) {
    if (!v.walking || talking || !chatter) return
    chatter.tick({
      time: v.time,
      place: district(v.area, v.camera.position),
      position: v.camera.position,
      motion: v.motion,
      fast: v.fast,
      speakers: people.filter((a) => a.audible(v)).map((a) => a.id),
    })
  }
  function tick(v: View) {
    const dt = last ? Math.min(0.4, (v.time - last) / 1000) : 0.016
    last = v.time
    area = v.area
    follow(v)
    const near = people.filter(
      (a) =>
        !members.has(a) &&
        a.id !== self &&
        a.p.area === v.area &&
        distance(a.p, v.camera.position) < 25,
    )
    choose(v, near)
    for (const a of people) {
      if (members.has(a)) continue
      const watch = a === current
      const moved = a.step(dt, watch || !!chatter?.participating(a.id), v)
      if (!near.includes(a) || a.p.area !== v.area) a.hide()
      else a.draw(scene, v, { watch, moved, dt, near })
    }
    chat(v)
    return near.length > 0 || members.size > 0
  }
  function exclude(id: string) {
    if (current?.id === id) close()
    release(id)
    self = id
    people.find((a) => a.id === id)?.dispose()
  }
  return {
    listen,
    answer: () => chatter?.answer(performance.now()),
    invite,
    release,
    regroup,
    tick,
    close,
    interact,
    exclude,
    dispose: () => people.forEach((a) => a.dispose()),
  }
}
