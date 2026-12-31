import * as T from 'three'
import { detail, footContacts } from './performance'
import { wrapInAura } from '$film/tour/humanAuraSkin'
import { makeFilmFigure } from './filmCast'
import { lift, moveAt, poseMove, seedPose, smooth } from './motion'
import type { ActorCue, Aura, Point, Role, Shot } from '../../src/lib/scenery/arena/types'

const auraColours: Record<Role, number> = {
  hisoka: 0xe895dc,
  chrollo: 0xbdbce9,
  referee: 0xc4b0a2,
  decoy: 0xbdc7f3,
  puppet: 0xc9a49e,
  civil: 0xb5a0a7,
}
const auraStrength: Record<Aura, number> = {
  ten: 0.21,
  ren: 0.65,
  ken: 0.52,
  ryu: 0.45,
  ko: 0.71,
  gyo: 0.76,
  in: 0.055,
  zetsu: 0,
}
function auraOutline() {
  const verts = Array.from({ length: 53 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 52
    const flare = 1 + 0.08 * Math.sin(a * 11) + 0.07 * Math.sin(a * 27 + 1)
    const weight = 0.84 + 0.16 * Math.cos(a)
    return new T.Vector3(0.5 * Math.cos(a) * flare * weight, 0.52 * Math.sin(a), 0)
  })
  return new T.BufferGeometry().setFromPoints(verts)
}
const shellShape = auraOutline()

function filmAura(model: ReturnType<typeof makeFilmFigure>, role: Role) {
  if (role !== 'hisoka' && role !== 'chrollo') return undefined
  const [colour, level] =
    role === 'hisoka' ? ([0xe375d4, 'ren'] as const) : ([0xe2e7ff, 'ten'] as const)
  const layer = wrapInAura(T, model.turns, { colour, level })
  const material = (layer[0].material as T.ShaderMaterial).clone()
  for (const mesh of layer) mesh.material = material
  return { layer, material }
}

export type Performer = ReturnType<typeof makePerformer>
export function makePerformer(cue: ActorCue, index: number) {
  const root = new T.Group()
  const model = makeFilmFigure(cue.role, index, cue.role === 'decoy' || cue.costume === 'borrowed')
  const double = cue.endRole ? makeFilmFigure(cue.endRole, index, cue.role === 'decoy') : undefined
  const alternate = cue.swapFace ? undefined : double
  const masks =
    cue.swapFace && double ? attachFaceDouble(model.rig.head, double.rig.head) : undefined
  const animateDetail = detail(model, cue.role)
  const contacts = footContacts(root)
  const skin = filmAura(model, cue.role)
  const alternateSkin = alternate && cue.endRole ? filmAura(alternate, cue.endRole) : undefined
  root.add(model.root)
  if (alternate) root.add(alternate.root)
  const shell = new T.Line(
    shellShape,
    new T.LineBasicMaterial({
      color: auraColours[cue.role],
      opacity: 0,
      transparent: true,
      depthWrite: false,
    }),
  )
  root.add(shell)
  return {
    index,
    animateDetail,
    contacts,
    root,
    model,
    alternate,
    shell,
    cue,
    skin,
    alternateSkin,
    masks,
  }
}

function attachFaceDouble(base: T.Group, donor: T.Group) {
  const original = new T.Group()
  original.add(...base.children.slice())
  const disguise = new T.Group()
  disguise.add(...donor.children.slice())
  disguise.scale.copy(donor.scale).divide(base.scale)
  base.add(original, disguise)
  return { original, disguise }
}

function where(cue: ActorCue, t: number) {
  const p = new T.Vector3(...cue.at)
  const end = new T.Vector3(...(cue.end ?? cue.at))
  if (!cue.via) return p.lerp(end, smooth(t))
  const via = new T.Vector3(...cue.via)
  return t < 0.5 ? p.lerp(via, smooth(t * 2)) : via.lerp(end, smooth(t * 2 - 1))
}

function wounds(model: Performer['model'], cue: ActorCue, t: number) {
  const { rig } = model
  const leftHand = cue.wound === 'hand' || cue.wound === 'both'
  const rightLeg = cue.wound === 'leg' || cue.wound === 'both'
  // The archived rig names joints from the front camera's point of view.
  model.joints.hands[1].visible = !leftHand
  rig.knees[0].visible = !rightLeg
  rig.head.visible = t < (cue.headlessFrom ?? 2)
}

function auraAt(actor: Performer, aura: Aura | undefined, t: number) {
  actor.shell.visible = aura === 'gyo' || aura === 'ko' || aura === 'ryu' || aura === 'in'
  if (!aura) return
  const s = 0.96 + Math.sin(t * 24) * 0.025
  actor.shell.material.opacity = auraStrength[aura]
  actor.shell.position.set(0, 0.92, 0)
  actor.shell.scale.set(s, 1.95 * s, s)
  if (aura === 'gyo') {
    actor.shell.position.set(0, 1.59, 0.075)
    actor.shell.scale.set(0.38, 0.12, 0.3)
  }
  if (aura === 'ko' || aura === 'ryu') {
    actor.shell.position.set(0.33, aura === 'ko' ? 1.12 : 0.85 + 0.46 * Math.sin(t * 6), 0.2)
    actor.shell.scale.set(0.61, 0.51, 0.63)
  }
}

function continuityAura(shot: Shot, role: Role, aura: Aura | undefined) {
  if (aura === 'zetsu') return 0
  const mode = aura
    ? { ten: 0.31, ren: 0.55, ken: 0.48, in: 0.1, ko: 0.25, gyo: 0.22, ryu: 0.35 }[aura]
    : 0
  if (role === 'chrollo') {
    if (shot.chapter === 353 || shot.id === '354-C02') return mode * 0.3
    return Math.max(mode, shot.sourceFrame > 37 * 24 ? 0.47 : 0)
  }
  if (shot.sourceFrame < 52 * 24) return mode
  return Math.max(mode, shot.chapter === 354 ? 0.18 : 0.28)
}

const point = (p: Point) => new T.Vector3(...p)
export function placePerformer(
  actor: Performer,
  time: { progress: number; seconds: number },
  shot: Shot,
) {
  const { cue, root, model, alternate, skin, alternateSkin, masks } = actor
  const phase = actor.index * 2.39996
  const delay = cue.role === 'puppet' ? 0.105 * Math.sin(phase) : 0
  const t = time.progress - delay * 4 * time.progress * (1 - time.progress)
  const swapped = t >= (cue.switchAt ?? 0.52)
  const picked = swapped ? (alternate ?? model) : model
  model.root.visible = picked === model
  if (alternate) alternate.root.visible = picked === alternate
  if (masks) {
    masks.original.visible = !swapped
    masks.disguise.visible = swapped
  }
  const target = cue.face ?? cue.end ?? [0, cue.at[1], 0]
  const face = point(target).lerp(point(cue.endFace ?? target), t)
  const move = moveAt(cue, t)
  const line = where(cue, t)
  root.position.copy(line)
  root.position.y += lift(move)
  root.rotation.y = Math.atan2(face.x - line.x, face.z - line.z)
  // Close details use the same articulated body, with the named joints driving props.
  picked.lod.near.visible = true
  picked.lod.far.visible = false
  picked.animate(time.seconds, seedPose(move), {
    transitionSeconds: 0,
    motion: (rig) => poseMove(Object.assign(rig, { joints: picked.joints }), move),
  })
  const effort = Math.sin(move.t * Math.PI)
  if (cue.role === 'puppet') {
    picked.rig.figure.rotation.z += 0.13 * Math.cos(phase) * effort
    picked.rig.head.rotation.y += 0.18 * Math.sin(phase) * effort
    picked.rig.arms[actor.index % 2].rotation.z += 0.32 * effort * Math.cos(phase)
  }
  if (picked === model) actor.animateDetail(move.action, time.seconds + actor.index * 0.49, effort)
  wounds(picked, cue, t)
  actor.contacts(picked, shot, move.action)
  const aura = swapped ? (cue.endAura ?? cue.aura) : cue.aura
  const activeSkin = picked === alternate ? alternateSkin : skin
  if (activeSkin) {
    const strength = continuityAura(shot, picked === alternate ? cue.endRole! : cue.role, aura)
    activeSkin.material.uniforms.u_opacity.value = strength
    activeSkin.material.uniforms.u_time.value = shot.sourceFrame / 24 + time.seconds
    for (const mesh of activeSkin.layer) mesh.visible = strength > 0
  }
  auraAt(actor, aura, time.seconds)
  root.updateMatrixWorld(true)
}

export function attachment(
  actor: Performer,
  options: { hand?: 'left' | 'right' | 'foot'; progress: number },
) {
  const model =
    options.progress >= (actor.cue.switchAt ?? 0.52)
      ? (actor.alternate ?? actor.model)
      : actor.model
  const joint =
    options.hand === 'foot'
      ? model.joints.feet[0]
      : model.joints.hands[options.hand === 'left' ? 0 : 1]
  return joint.getWorldPosition(new T.Vector3())
}
