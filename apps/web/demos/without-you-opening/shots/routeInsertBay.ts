import * as THREE from 'three'
import { ease, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { handAt } from '../greeting'
import { launchBayStage, positionCast } from '../launchBay'
import { arc } from '../passage'

const alongGate = v(1, 0, 0)
const up = v(0, 1, 0)
export const pressure = (t: number) => ease(0.27, 0.7, t)

export function keyFrame(
  camera: THREE.PerspectiveCamera,
  opts: { key: THREE.Vector3; push: THREE.Vector3; distance: number },
) {
  const { key, distance, push } = opts
  const from = push.clone().cross(up).normalize()
  const focus = key.clone().addScaledVector(push, -distance * 0.088)
  const origin = focus
    .clone()
    .addScaledVector(from, distance)
    .addScaledVector(push, -distance * 0.32)
    .addScaledVector(up, distance * 0.185)
  frame(camera, { at: origin, look: focus, fov: 34 })
  const level = from.cross(push)
  camera.up.copy(level)
  camera.lookAt(focus)
}

export function indexOn(
  who: Performer,
  opts: {
    tip: THREE.Vector3
    direction: THREE.Vector3
    palm: THREE.Vector3
    weight: number
    index: number
  },
) {
  const { tip, direction, palm, weight, index } = opts
  const reach = tip.clone().addScaledVector(direction, -0.064)
  const pole = who.root.localToWorld(v(index ? 0.48 : -0.44, 0.92, 0.13))
  const hand = handAt(who, index, { at: reach, toward: palm, fingers: direction, pole })
  if (!hand) return
  hand.pose('point', weight)
  const pad = hand.fingers[1]!.distal.localToWorld(v(0, -0.013, 0))
  reach.add(tip.clone().sub(pad))
  handAt(who, index, { at: reach, toward: palm, fingers: direction, pole })
}

function indicator(gate: ReturnType<typeof launchBayStage>['bay']['gate']) {
  const diode = new THREE.Mesh(
    new THREE.SphereGeometry(0.0088, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0x4d7659,
      emissive: 0x87fac3,
      emissiveIntensity: 0.02,
    }),
  )
  diode.position.set(-0.04, -0.046, 0.037)
  gate.button.parent!.add(diode)
  return diode
}

function revealCamera(t: number, camera: THREE.PerspectiveCamera, mark: THREE.Vector3) {
  keyFrame(camera, { key: mark, push: alongGate, distance: 0.24 })
  const move = ease(0.84, 5.9, t)
  const lift = ease(2.12, 7.98, t)
  const from = v(-10.81 - 0.27 * lift, 1.42 + 0.16 * lift, 0.27 + 0.04 * lift)
  const at = camera.position.clone().lerp(from, move)
  const look = mark
    .clone()
    .add(v(-0.018, 0, 0))
    .lerp(v(-1.17, 1.13 + 0.1 * lift, -0.18), ease(0.83, 4.5, t))
  frame(camera, { at, look, fov: 34 + 10 * move })
  camera.near = 0.008 + 0.014 * move
  camera.updateProjectionMatrix()
}

export function routeInsertBay(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { bay, cast } = launchBayStage()
  const diode = indicator(bay.gate)
  const chrome = new THREE.PointLight(0xffdab7, 0.21, 2.55, 1.64)
  const leak = new THREE.SpotLight(0xffc083, 18, 18, 0.43, 0.74, 1.69)
  const top = new THREE.PointLight(0x9cd4e1, 18, 14, 1.59)
  top.position.set(-1.48, 3.21, -1.26)
  bay.scene.add(chrome, leak, leak.target, top)
  return (t: number) => {
    const local = 4.26 + 0.88 * t
    bay.gate.pose(local)
    positionCast(local, cast)
    const button = bay.gate.button.getWorldPosition(v())
    const touchEnds = ease(1.03, 1.48, t)
    const stroke = pressure(t)
    if (touchEnds < 0.99) {
      const tip = button
        .clone()
        .add(v(-0.017 - 0.064 * (1 - stroke) - 0.18 * touchEnds, 0.004 + 0.019 * touchEnds, -0.004))
      indexOn(cast.kacho, {
        tip,
        direction: alongGate,
        palm: v(0.02, -0.32, 0.95),
        weight: 0.66 + 0.34 * stroke,
        index: 0,
      })
    }
    diode.material.emissiveIntensity = 2.5 * ease(0.59, 0.78, t)
    chrome.position.copy(button).add(v(-0.28, 0.15, 0.2))
    chrome.intensity = 0.15 + 0.29 * arc(t, [0.24, 0.54, 0.76, 1.22])
    leak.position.set(-7.64, 1.09, -0.16)
    leak.target.position.set(-10.99, 0.03, 0.27)
    leak.intensity = 38 * arc(t, [0.74, 1.48, 2.92, 4.31])
    top.intensity = 3.2 + 17.8 * ease(1.73, 4.6, t)
    revealCamera(t, camera, button)
    renderer.render(bay.scene, camera)
  }
}
