import * as T from 'three'
import { humanJointSlots, type AnimatedHuman } from '@black-whale/scene-kit/tour/humanAnimation'
import { statuette } from '$lib/war/network/figures'
import { Workshop, dispose } from '$lib/war/knowledge/room/workshop'
import { shell } from '$lib/war/knowledge/room/shell'
import { furnish } from '$lib/war/knowledge/room/furniture'
import type { Stage, SetName } from '$lib/war/knowledge/setting'
import type { Entry as Article } from './entries'
type Entry = Pick<Article, 'places' | 'story' | 'id' | 'where' | 'image' | 'joint' | 'people'>
export type View = { orbit: boolean; angle: number; elevation: number; scale: number }
function venue(e: Entry): SetName | undefined {
  const pos = e.places[0]?.id ?? ''
  if (e.story === 'morena-borksen') return 'game'
  const venues: Record<string, SetName> = {
    'tier-1-vip-casino': 'casino',
    'tier-1-supreme-court': 'court',
    'tier-3-central-police-station': 'station',
  }
  if (venues[pos]) return venues[pos]
  if (pos.endsWith('room-1004')) return 'training'
  if (pos.endsWith('room-1001')) return 'office'
  if (pos.endsWith('room-1014') || e.story === 'nen-classes') return 'suite'
}
function prop(e: Entry): Stage['prop'] {
  if (e.id.includes('baby-is-not-woble')) return 'cradle'
  if (e.story === 'morena-borksen') return 'cards'
  if (e.id.includes('message-for-the-mainland')) return 'letters'
  return 'empty'
}
function direction(rig: AnimatedHuman, id: string, side: number) {
  rig.head.rotation.x += 0.215
  rig.head.rotation.y -= (id === 'prince-tserriednich' ? 0.105 : 0.41) * side
  const { elbows } = humanJointSlots(rig)
  if (id === 'prince-tserriednich') {
    rig.arms[1].rotation.set(-0.08, 0.12, 0.17)
    elbows[1].rotation.set(-0.36, -0.09, 0.22)
    rig.head.rotation.x += 0.08
  }
  if (id === 'hisoka') {
    rig.arms[0].rotation.set(-0.29, 0.21, -0.37)
    elbows[0].rotation.set(-1.35, 0.19, -0.3)
    rig.head.rotation.z = -0.16
  }
}
function position(scene: SetName | undefined, i: number, solo: boolean) {
  const side = i === 0 ? -1 : 1
  const angle = solo ? 0.52 : -side * (i ? 0.65 : 0.99)
  const x = solo ? -0.4 : side * (scene === 'casino' ? 0.53 : 0.91)
  const z = scene === 'casino' ? (i ? 0.04 : 0.72) : 1.19
  return { side, angle, x, z }
}
function composition(e: Entry) {
  const b = new Workshop()
  const scene = venue(e)
  if (scene) {
    shell(b, scene)
    furnish(b, { location: { scene, name: e.where, picture: e.image }, cast: [], prop: prop(e) })
    b.batch()
  }
  const people = e.people.slice(0, e.joint ? 2 : 1)
  for (const [i, p] of people.entries()) {
    const { side, x, z, angle } = position(scene, i, people.length === 1)
    const figure = statuette(p.id, (rig) => direction(rig, p.id, people.length === 1 ? 0 : side))
    figure.rotation.y = angle
    figure.scale.setScalar(i ? 1.88 : 1.93)
    figure.position.set(x, 0.04, z)
    figure.traverse((child) => {
      if (child instanceof T.Mesh) child.castShadow = child.receiveShadow = true
    })
    b.root.add(figure)
    b.shadow(x, figure.position.z, [0.95, 0.6])
  }
  return { root: b.root, scene }
}
function lights() {
  const light = new T.DirectionalLight('#ffe8cd', 2.15)
  light.position.set(3.31, 4.12, 1.47)
  light.castShadow = true
  Object.assign(light.shadow.camera, {
    left: -5.5,
    right: 5.5,
    top: 4.7,
    bottom: -4.7,
    near: 0.1,
    far: 23,
  })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.set(1536, 1536)
  light.shadow.bias = -0.00023
  light.shadow.normalBias = 0.012
  const rim = new T.DirectionalLight('#ffd695', 3.64)
  rim.position.set(-1.1, 2, -3.3)
  const ambient = new T.HemisphereLight('#cbd8ef', '#dbb9a2', 1.16)
  const fill = new T.DirectionalLight('#fff1da', 0.66)
  fill.position.set(-2.3, 1.31, 2.4)
  return { light, rim, ambient, fill }
}
function frame(
  camera: T.PerspectiveCamera,
  v: View,
  { aspect, tight }: { aspect: number; tight: boolean },
) {
  const distance = (v.orbit ? 14 : 3.85) / v.scale
  const y = v.orbit ? 1.32 : 1.57
  const tilt = v.orbit ? v.elevation : -0.04
  const span = distance * Math.cos(tilt)
  const angle = v.orbit ? v.angle : -0.16
  camera.position.set(
    span * Math.sin(angle),
    y + distance * Math.sin(tilt),
    span * Math.cos(angle) + (v.orbit ? 0 : 0.64),
  )
  camera.lookAt(0, y, v.orbit ? 0 : 0.64)
  camera.aspect = aspect
  camera.fov = v.orbit ? Math.max(31, 45 / aspect) : Math.max(15.6, (tight ? 31 : 44) / aspect)
  camera.updateProjectionMatrix()
}
export function camera(canvas: HTMLCanvasElement, e: Entry) {
  const { root, scene } = composition(e)
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const world = new T.Scene()
  const lens = new T.PerspectiveCamera(26, 1, 0.02, 52)
  const { light, rim, ambient, fill } = lights()
  world.add(root, light, rim, ambient, fill)
  function render(view: View) {
    const { clientWidth: w, clientHeight: h } = canvas
    const ratio = Math.min(2, 1800 / w, devicePixelRatio * 1.6)
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
    }
    frame(lens, view, { aspect: w / h, tight: scene === 'casino' || e.people.length === 1 })
    renderer.render(world, lens)
  }
  function release() {
    dispose(root)
    light.shadow.dispose()
    renderer.dispose()
  }
  return { render, release, room: !!scene }
}
