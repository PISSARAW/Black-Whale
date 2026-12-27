import * as T from 'three'
import type { Cast357 } from './cast'
import { reachFor } from './hisokaBlocking'
import { ribbon } from './ribbon'

const pink = 0xf69ccd
const ease = T.MathUtils.smoothstep
const up = new T.Vector3(0, 1, 0)
const down = new T.Vector3(0, -1, 0)
const ray = new T.Raycaster()
const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const finger = 0.053

function woundPoint(torso: T.Object3D, x: number) {
  const wound = torso.getObjectByName('open-collar-injury')!
  const origin = torso.localToWorld(point(x, 0.382, 0.42))
  const direction = point(0, 0, -1).transformDirection(torso.matrixWorld)
  ray.set(origin, direction)
  const hit = ray.intersectObject(wound, false)[0]?.point
  return (hit ?? torso.localToWorld(point(x, 0.382, 0.096))).addScaledVector(direction, -0.003)
}

function handAt(actor: Cast357, side: number, mark: { grip: T.Vector3; axis: T.Vector3 }) {
  const { rig, joints } = actor.built
  const wrist = joints.hands[side]
  const end = mark.grip.clone().addScaledVector(mark.axis, -finger)
  reachFor(rig, side, {
    target: rig.figure.worldToLocal(end),
    bend: point(side === 0 ? -0.84 : 0.86, -0.32, 0.41),
  })
  const turn = wrist.parent!.getWorldQuaternion(new T.Quaternion()).invert()
  wrist.quaternion.copy(turn.multiply(new T.Quaternion().setFromUnitVectors(down, mark.axis)))
  return wrist.localToWorld(point(0, -finger, 0))
}

function makeNeedle(root: T.Group) {
  const needle = new T.Group()
  needle.name = 'machi-suture-needle'
  const shaft = new T.CatmullRomCurve3([
    point(0, -0.016, 0),
    point(0, 0.014, 0),
    point(0, 0.05, 0),
    point(0, 0.081, 0),
  ])
  const steel = new T.MeshBasicMaterial({ color: 0xe9ebed })
  const curve = new T.Mesh(new T.TubeGeometry(shaft, 12, 0.00175, 6, false), steel)
  const tip = new T.Mesh(new T.ConeGeometry(0.0018, 0.012, 8), steel)
  tip.position.y = 0.085
  const eye = new T.Mesh(new T.TorusGeometry(0.0042, 0.0011, 6, 12), steel)
  eye.position.y = -0.016
  eye.name = 'machi-needle-eye'
  needle.add(curve, tip, eye)
  root.add(needle)
  return needle
}

function curve(a: T.Vector3, b: T.Vector3, lift: number) {
  const centre = a.clone().lerp(b, 0.5).addScaledVector(up, lift)
  return new T.QuadraticBezierCurve3(a, centre, b)
}

function needlePose(a: T.Vector3, b: T.Vector3, t: number) {
  const lower = ease(t, 0.24, 0.46)
  const pass = ease(t, 0.44, 0.58)
  const draw = ease(t, 0.59, 0.78)
  const recoil = ease(t, 0.85, 0.98)
  const end = a.clone().lerp(b, pass)
  const arc = 0.012 * Math.sin(pass * Math.PI)
  const tip = point(0.29, 1.59, -0.66).lerp(end, lower)
  tip.add(point(0.125 * draw + 0.07 * recoil, 0.109 * draw + 0.098 * recoil + arc, 0.043 * draw))
  const axis = point(-0.65, -0.28, -0.24)
    .lerp(point(-0.76, -0.62, -0.14), lower * (1 - draw))
    .lerp(point(-0.56, -0.32, -0.21), draw)
    .normalize()
  return { axis, grip: tip.addScaledVector(axis, -0.091), draw, recoil }
}

// Only the sewing rig uses this light. Keep the ink contours and the glowing thread unlit.
export function lightSewingHands(arms: T.Object3D[]) {
  const finishes = new Map<T.MeshBasicMaterial, T.MeshLambertMaterial>()
  for (const arm of arms) {
    arm.traverse((part) => {
      if (!(part instanceof T.Mesh)) return
      const surface = part.material
      if (!(surface instanceof T.MeshBasicMaterial) || surface.side === T.BackSide) return
      if (surface.transparent || surface.map) return
      let finish = finishes.get(surface)
      if (!finish) {
        finish = new T.MeshLambertMaterial({ color: surface.color, side: surface.side })
        finishes.set(surface, finish)
      }
      part.material = finish
    })
  }
}

export function lightSewingScene(root: T.Scene) {
  const key = new T.DirectionalLight(0xfff4ea, 1.55)
  key.position.set(-1.3, 3.2, 1.6)
  root.add(key, new T.HemisphereLight(0xf5f8ff, 0xb9a7ba, 2.45))
}

export function makeMachiStitches(root: T.Group, sideView = false) {
  const needle = makeNeedle(root)
  const feed = ribbon(30, pink, sideView ? 0.49 : 0.73)
  const lead = ribbon(22, pink, sideView ? 0.46 : 0.62)
  const seam = ribbon(20, pink, 0.65)
  root.add(feed.model, lead.model, seam.model)

  return (actors: { hisoka: Cast357; machi: Cast357 }, t: number) => {
    const { hisoka, machi } = actors
    const torso = hisoka.built.rig.torso
    const a = woundPoint(torso, 0.028)
    const b = woundPoint(torso, 0.075)
    const pose = needlePose(a, b, t)
    const right = handAt(machi, 0, pose)
    const otherGrip = point(0.39, 1.44, -0.245).add(
      point(0.055 * pose.draw, 0.07 * pose.draw + 0.07 * pose.recoil, 0.085 * pose.draw),
    )
    if (sideView) otherGrip.add(point(0.088, 0.035, 0.086).multiplyScalar(ease(t, 0.654, 0.74)))
    const otherAxis = right.clone().sub(otherGrip).normalize()
    const left = handAt(machi, 1, { grip: otherGrip, axis: otherAxis })

    needle.position.copy(right)
    needle.quaternion.setFromUnitVectors(up, pose.axis)
    const eye = needle.localToWorld(point(0, -0.016, 0))
    const visible = ease(t, 0.08, 0.25) * (1 - ease(t, 0.86, 0.99))
    const engaged = ease(t, 0.45, 0.61) * (1 - ease(t, 0.81, 0.96))
    const drawThrough = sideView
      ? new T.CatmullRomCurve3([
          left,
          left
            .clone()
            .lerp(eye, 0.46)
            .add(point(0.07, 0.024, 0.094)),
          eye,
        ])
      : curve(left, eye, -0.043 + 0.035 * pose.draw)
    feed.place(drawThrough, visible)
    lead.place(curve(eye, b, 0.033 * (1 - pose.draw)), engaged)
    const loop = 0.027 - 0.014 * pose.draw
    seam.place(curve(a, b, loop), engaged)
  }
}
