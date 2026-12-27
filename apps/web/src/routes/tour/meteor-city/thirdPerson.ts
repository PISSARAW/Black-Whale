import { MathUtils, PerspectiveCamera, Vector3, type Scene } from 'three'
import { disposeBanquetDetails } from '$lib/tour/banquetDetailBuilder'
import { buildFounder } from '../../../../demos/sarasa/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../../demos/sarasa/meteor-city/cast/foundersKuroro'
import { foundersUvo } from '../../../../demos/sarasa/meteor-city/cast/foundersUvo'
import { foundersMachi } from '../../../../demos/sarasa/meteor-city/cast/foundersMachi'
import { animateChild, actionFor, type Motion, type Action } from './childMotion'
import type { Terrain } from './terrain'

const roster = [...foundersKuroro, ...foundersUvo, ...foundersMachi]
const { clamp, damp } = MathUtils
interface Frame {
  time: number
  fast: boolean
  motion: Motion
  terrain: Terrain
}

function followCamera() {
  const view = new PerspectiveCamera(55, 1, 0.04, 1600)
  const target = new Vector3(),
    back = new Vector3(),
    probe = new Vector3()
  let reach = 4
  return (source: PerspectiveCamera, frame: Frame, dt: number) => {
    const yaw = source.rotation.y
    const pitch = clamp(source.rotation.x - 0.21, -1.13, 0.56)
    target.copy(source.position)
    target.y -= 0.74
    back.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
    let safe = 0
    for (let d = 0.15; d <= 3.35; d += 0.12) {
      probe.copy(target).addScaledVector(back, d)
      if (frame.terrain.obstructed(probe)) break
      safe = d
    }
    reach = Math.min(safe, damp(reach, safe, 7, dt))
    view.position.copy(target).addScaledVector(back, reach)
    view.rotation.set(pitch, yaw, 0, 'YXZ')
    const fov = clamp(55 + 28 * (2.55 - reach), 55, 86)
    if (view.aspect !== source.aspect || view.fov !== fov) {
      view.fov = fov
      view.aspect = source.aspect
      view.updateProjectionMatrix()
    }
    return { view, near: reach < 0.88, recovering: safe - reach > 0.015 }
  }
}

export function childFigure(id: string) {
  const design = roster.find((d) => d.id === id)
  if (!design) throw new Error('Unknown Meteor City cast member')
  const cast = buildFounder(design, 'child')
  const { root, joints } = cast.model
  const shadow = root.getObjectByName('contact-shadow')
  const shoes = joints.feet.map((foot) => foot.getObjectByName('shoe-sole-and-toecap') ?? foot)
  const point = new Vector3()
  function groundFeet(action: Action, motion: Motion) {
    if (action !== 'jump' && action !== 'climb') {
      root.updateMatrixWorld(true)
      const bottom = Math.min(...shoes.map((s) => s.getWorldPosition(point).y))
      root.position.y += motion.feet + 0.047 - bottom
    }
    if (shadow) shadow.position.y = motion.ground - root.position.y + 0.012
  }
  return { cast, groundFeet }
}

export function createPlayer(scene: Scene, id: string) {
  const { cast, groundFeet } = childFigure(id)
  const { root } = cast.model
  const follow = followCamera()
  const previous = new Vector3()
  let last = 0,
    cycle = 0,
    until = 0
  let previousAction: Action = 'idle'
  scene.add(root)
  function reset() {
    last = 0
    root.visible = false
  }
  function position(source: PerspectiveCamera, motion: Motion, dt: number) {
    const p = source.position
    const dx = p.x - previous.x,
      dz = p.z - previous.z
    const distance = last ? Math.hypot(dx, dz) : 0
    previous.copy(p)
    const grip = motion.grip
    if (!last) root.rotation.y = source.rotation.y + Math.PI
    if (grip) root.rotation.y = Math.atan2(grip.end.x - grip.start.x, grip.end.z - grip.start.z)
    else if (distance > 0.0001) {
      const turn = Math.atan2(dx, dz) - root.rotation.y
      root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 20))
    }
    root.position.set(p.x, motion.feet, p.z)
    return distance
  }
  function frame(source: PerspectiveCamera, f: Frame) {
    const dt = clamp((f.time - last) / 1000, 0, 0.1)
    const distance = position(source, f.motion, dt)
    last = f.time
    const action = actionFor(f.motion, distance, f.fast)
    if (action !== previousAction) until = f.time + 160
    previousAction = action
    if (action === 'walk' || action === 'run') cycle += distance / (action === 'run' ? 1.94 : 0.89)
    animateChild(cast, { action, cycle, time: f.time / 1000 }, f.motion)
    groundFeet(action, f.motion)
    const { view, near, recovering } = follow(source, f, dt)
    root.visible = !near
    return { camera: near ? source : view, redraw: recovering || f.time < until || distance > 0 }
  }
  return { root, frame, reset, dispose: () => disposeBanquetDetails(root) }
}
