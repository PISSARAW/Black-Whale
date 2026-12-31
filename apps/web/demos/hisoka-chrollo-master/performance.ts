import * as T from 'three'
import { humanHandRig } from '$film/tour/humanHandRig'
import { humanHandRig as tourHand } from '$filmTour/tour/humanHandRig'
import { attachArticulations } from './chapter357/articulations'
import type { makeFilmFigure } from './filmCast'
import type { Action, Role, Shot } from '../../src/lib/scenery/arena/types'
import { groundAt } from '../../src/lib/scenery/arena/set'
import { contactShadow } from './lighting'

type Model = ReturnType<typeof makeFilmFigure>
const finishes = new WeakMap<T.MeshBasicMaterial, T.MeshLambertMaterial>()
function surface(node: T.Object3D) {
  if (!(node instanceof T.Mesh)) return
  const m = node.material
  if (
    !(m instanceof T.MeshBasicMaterial) ||
    m.transparent ||
    m.map ||
    m.side === T.BackSide ||
    !m.visible
  )
    return
  if (!node.geometry.attributes.normal || m.color.getHex() < 0x121212) return
  let lit = finishes.get(m)
  if (!lit) {
    lit = new T.MeshLambertMaterial({ color: m.color, side: m.side, vertexColors: m.vertexColors })
    finishes.set(m, lit)
  }
  node.material = lit
}

export function detail(model: Model, role: Role) {
  const rig = Object.assign(model.rig, { joints: model.joints })
  const bend = role === 'hisoka' ? attachArticulations(rig, 'hisoka') : undefined
  model.root.traverse(surface)
  const eyes = ['left', 'right'].flatMap((side) => {
    const eye = rig.head.getObjectByName('face-eye-' + side)
    return eye ? [{ eye, height: eye.scale.y }] : []
  })
  const hands = model.joints.hands.map((h) => tourHand(h) ?? humanHandRig(h))
  return (action: Action, seconds: number, effort: number) => {
    bend?.()
    const blink = 1 - T.MathUtils.smoothstep(Math.abs((seconds % 3.6) - 1.42), 0.015, 0.094)
    for (const { eye, height } of eyes)
      eye.scale.y = height * (1 - 0.18 * effort) * (1 - 0.93 * blink)
    for (const hand of hands) {
      hand?.setDetailed(true)
      if (action === 'punch') hand?.pose('fist', 0.8 + 0.2 * effort)
      if (action === 'reach') hand?.pose('relaxed', 1)
      if (action === 'pull') hand?.pose('fist', 0.45 + 0.5 * effort)
    }
  }
}

const sole = new T.Box3()
const planted = new Set([
  'guard',
  'punch',
  'swing',
  'pull',
  'reach',
  'crouch',
  'kick',
  'stamp',
  'toss',
])
function settle(root: T.Group, model: Model, shot: Shot) {
  const floor = groundAt(root.position.x, root.position.z, shot)
  if (Math.abs(root.position.y - floor) > 0.12) return
  root.updateMatrixWorld(true)
  let bottom = Infinity
  model.joints.feet.forEach((foot, i) => {
    if (model.rig.knees[i].visible) bottom = Math.min(bottom, sole.setFromObject(foot, true).min.y)
  })
  if (Number.isFinite(bottom)) root.position.y += T.MathUtils.clamp(floor - bottom, -0.13, 0.19)
}

export function footContacts(root: T.Group) {
  const stains = [contactShadow(), contactShadow()]
  root.add(...stains)
  return (model: Model, shot: Shot, action: Action) => {
    if (planted.has(action)) settle(root, model, shot)
    model.joints.feet.forEach((foot, i) => {
      const stain = stains[i]
      const pos = foot.getWorldPosition(new T.Vector3())
      const floor = groundAt(pos.x, pos.z, shot)
      const rise = pos.y - floor
      stain.visible = model.rig.knees[i].visible && rise < 0.32 && rise > -0.12
      stain.material.opacity = 0.68 * (1 - T.MathUtils.smoothstep(rise, 0.08, 0.32))
      stain.scale.set(0.23, 0.4, 1)
      pos.y = floor + 0.019
      stain.position.copy(root.worldToLocal(pos))
    })
  }
}

// Raise the lens gradually before it reaches the near side of a moving extra.
export function clearLens(camera: T.Camera, roots: T.Group[], shot: Shot) {
  const p = camera.position
  p.y = Math.max(p.y, groundAt(p.x, p.z, shot) + 0.16)
  for (const { position: q } of roots) {
    const d = Math.hypot(p.x - q.x, p.z - q.z)
    const weight = 1 - T.MathUtils.smoothstep(d, 0.36, 1.08)
    if (p.y > q.y - 0.15) p.y = Math.max(p.y, q.y + 2.06 - 2.4 * (1 - weight))
  }
}
