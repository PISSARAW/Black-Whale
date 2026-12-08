import * as THREE from 'three'
import { ease, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { handAt } from '../greeting'
import { launchBayStage, positionCast } from '../launchBay'
import { arc } from '../passage'

const alongGate = v(1, 0, 0)
const up = v(0, 1, 0)
export const pressure = (t: number) => ease(.27, .70, t)

export function keyFrame(camera: THREE.PerspectiveCamera,
  opts: { key: THREE.Vector3; push: THREE.Vector3; distance: number }) {
  const { key, distance, push } = opts
  const from = push.clone().cross(up).normalize()
  const focus = key.clone().addScaledVector(push, -distance * .088)
  const origin = focus.clone().addScaledVector(from, distance)
    .addScaledVector(push, -distance * .32).addScaledVector(up, distance * .185)
  frame(camera, { at: origin, look: focus, fov: 34 })
  const level = from.cross(push)
  camera.up.copy(level)
  camera.lookAt(focus)
}

export function indexOn(who: Performer,
  opts: { tip: THREE.Vector3; direction: THREE.Vector3; palm: THREE.Vector3; weight: number; index: number }) {
  const { tip, direction, palm, weight, index } = opts
  const reach = tip.clone().addScaledVector(direction, -.064)
  const pole = who.root.localToWorld(v(index ? .48 : -.44, .92, .13))
  const hand = handAt(who, index, { at: reach, toward: palm, fingers: direction, pole })
  if (!hand) return
  hand.pose('point', weight)
  const pad = hand.fingers[1]!.distal.localToWorld(v(0, -.013, 0))
  reach.add(tip.clone().sub(pad))
  handAt(who, index, { at: reach, toward: palm, fingers: direction, pole })
}

function indicator(gate: ReturnType<typeof launchBayStage>['bay']['gate']) {
  const diode = new THREE.Mesh(new THREE.SphereGeometry(.0088, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x4d7659, emissive: 0x87fac3, emissiveIntensity: .02 }))
  diode.position.set(-.040, -.046, .037)
  gate.button.parent!.add(diode)
  return diode
}

function revealCamera(t: number, camera: THREE.PerspectiveCamera, mark: THREE.Vector3) {
  keyFrame(camera, { key: mark, push: alongGate, distance: .24 })
  const move = ease(.84, 5.9, t)
  const lift = ease(2.12, 7.98, t)
  const from = v(-10.81 - .27 * lift, 1.42 + .16 * lift, .27 + .04 * lift)
  const at = camera.position.clone().lerp(from, move)
  const look = mark.clone().add(v(-.018, 0, 0))
    .lerp(v(-1.17, 1.13 + .10 * lift, -.18), ease(.83, 4.5, t))
  frame(camera, { at, look, fov: 34 + 10 * move })
  camera.near = .008 + .014 * move
  camera.updateProjectionMatrix()
}

export function routeInsertBay(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { bay, cast } = launchBayStage()
  const diode = indicator(bay.gate)
  const chrome = new THREE.PointLight(0xffdab7, 0.21, 2.55, 1.64)
  const leak = new THREE.SpotLight(0xffc083, 18, 18, .43, .74, 1.69)
  const top = new THREE.PointLight(0x9cd4e1, 18, 14, 1.59)
  top.position.set(-1.48, 3.21, -1.26)
  bay.scene.add(chrome, leak, leak.target, top)
  return (t: number) => {
    const local = 4.26 + .88 * t
    bay.gate.pose(local)
    positionCast(local, cast)
    const button = bay.gate.button.getWorldPosition(v())
    const touchEnds = ease(1.03, 1.48, t)
    const stroke = pressure(t)
    if (touchEnds < .99) {
      const tip = button.clone().add(v(-.017 - .064 * (1 - stroke) - .18 * touchEnds, .004 + .019 * touchEnds, -.004))
      indexOn(cast.kacho, { tip, direction: alongGate, palm: v(.02, -.32, .95),
        weight: .66 + .34 * stroke, index: 0 })
    }
    diode.material.emissiveIntensity = 2.5 * ease(.59, .78, t)
    chrome.position.copy(button).add(v(-.28, .15, .20))
    chrome.intensity = .15 + .29 * arc(t, [.24, .54, .76, 1.22])
    leak.position.set(-7.64, 1.09, -.16)
    leak.target.position.set(-10.99, .03, .27)
    leak.intensity = 38 * arc(t, [.74, 1.48, 2.92, 4.31])
    top.intensity = 3.2 + 17.8 * ease(1.73, 4.6, t)
    revealCamera(t, camera, button)
    renderer.render(bay.scene, camera)
  }
}
