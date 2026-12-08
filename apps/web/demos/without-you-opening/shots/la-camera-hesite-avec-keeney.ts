import * as THREE from 'three'
import { ease, face, fitShoulders, type Performer } from '../cast'
import { escapeAtSeaStage } from '../escapeAtSea'
import { frame, v } from '../escapeCamera'
import { launchBayStage } from '../launchBay'
import { arc, progress } from '../passage'
import { touch } from '../wormMotion'
import { litActor } from './routeMusicHall'
import score from './routeMusicScore.json'

const cue = score['la-camera-hesite-avec-keeney']
export const duration = cue.duration

function railing(scene: THREE.Scene) {
  const rail = new THREE.Group()
  const steel = new THREE.MeshStandardMaterial({ color: 0x716e65, metalness: 0.4, roughness: 0.39 })
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 1.26, 12), steel)
  top.rotation.z = Math.PI / 2
  top.position.set(5.13, 1.02, -0.86)
  rail.add(top)
  for (const x of [4.63, 5.68]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.033, 1.0, 12), steel)
    leg.position.set(x, 0.51, -0.86)
    rail.add(leg)
  }
  scene.add(rail)
}

function waitWithKeeney(t: number, keeney: Performer) {
  const departs = ease(cue.launch, cue.impact - 0.18, t)
  const listens = arc(t, [
    cue.impact - 0.35,
    cue.impact + 0.14,
    cue.impact + 0.47,
    cue.impact + 1.04,
  ])
  const goodbye = arc(t, [
    cue.impact + 0.39,
    cue.impact + 0.78,
    cue.impact + 1.04,
    cue.impact + 1.62,
  ])
  keeney.update(t * 0.61 + 65.07)
  keeney.root.position.set(5.12, 0, -0.67)
  keeney.root.rotation.y = 1.68
  keeney.head.rotation.y += 0.21 * departs - 0.14 * listens
  keeney.head.rotation.x += 0.042 + 0.15 * departs - 0.08 * listens
  keeney.rig.torso.rotation.set(0, 0, 0)
  keeney.rig.torso.position.y += 0.009 * Math.sin(t * 2.64) + 0.01 * listens
  face(keeney, {
    t: t + 44.92,
    look: 0.48 + 0.32 * departs - 0.25 * listens,
    details: {
      brow: 0.24 - 0.04 * departs + 0.12 * listens,
      mouthPress: 0.16 + 0.24 * goodbye + 0.11 * listens,
      gazeY: -0.009 - 0.015 * departs + 0.011 * listens,
    },
  })
  const point = v(5.43 + 0.06 * goodbye, 1.043 + 0.087 * goodbye, -0.85 + 0.026 * goodbye)
  touch(keeney, 1, {
    point,
    amount: 0.98,
    fingers: v(0.31, -0.76 + 0.29 * goodbye, -0.51),
    palm: v(0.03 + 0.77 * goodbye, -0.91 + 0.71 * goodbye, -0.25),
    pole: v(5.19, 0.89 + 0.07 * goodbye, -0.99),
    pose: 'book',
  })
}

function seaBehindThePortal(scene: THREE.Scene) {
  const { water, skyDome } = escapeAtSeaStage(false)
  const oldMatte = scene.children.filter(
    (item) => item instanceof THREE.Mesh && [33, 59].includes(item.position.x),
  )
  scene.remove(...oldMatte)
  water.root.position.y = -3.59
  skyDome.scale.setScalar(0.79)
  scene.add(water.root, skyDome)
  const edge = new THREE.PointLight(0xa2c5fb, 23, 10, 1.76)
  edge.position.set(9.17, 3.57, -1.23)
  const amber = new THREE.PointLight(0xffcc95, 12, 6.7, 1.49)
  amber.position.set(5.88, 2.62, 0.84)
  scene.add(edge, amber)
  return { water, skyDome, amber, edge }
}

function followLaunch(
  t: number,
  camera: THREE.PerspectiveCamera,
  { keeney, hull }: { keeney: Performer; hull: THREE.Vector3 },
) {
  if (t < 3.55) {
    const roll = ease(cue.launch, 3.55, t)
    frame(camera, {
      at: [-3.19 + 0.73 * roll, 1.12 + 0.08 * roll, 0.76 - 0.2 * roll],
      look: hull.clone().add(v(0.78, 0.59, 0.36)),
      fov: 54 - 3 * roll,
    })
    return
  }
  if (t >= cue.pan) {
    const drift = ease(cue.pan, duration, t)
    frame(camera, {
      at: [10.13 + 0.55 * drift, 1.35 - 0.16 * drift, -1.74 - 0.07 * drift],
      look: hull.clone().add(v(2.1 + 0.77 * drift, 0.87, -0.05)),
      fov: 48 - 7 * drift,
    })
    return
  }
  const settles = ease(3.55, cue.pan, t)
  const at = v(6.18 + 0.08 * settles, 1.57 - 0.035 * settles, -0.42 + 0.08 * settles)
  const faceAt = keeney.head.getWorldPosition(v()).add(v(0.012, -0.087, -0.034))
  frame(camera, { at, look: faceAt, fov: 42 - 3 * settles })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { bay, cast } = launchBayStage(false, true)
  bay.gate.pose(20)
  cast.kacho.root.visible = false
  cast.fugetsu.root.visible = false
  const { keeney } = cast
  const { hero } = bay
  fitShoulders(keeney, 0.047)
  litActor(keeney.root)
  railing(bay.scene)
  const { water, skyDome, amber, edge } = seaBehindThePortal(bay.scene)
  const start = hero.root.position.clone()
  const rail = new THREE.BoxGeometry(13.39, 0.065, 0.1)
  const guide = new THREE.MeshStandardMaterial({
    color: 0x73828a,
    roughness: 0.47,
    metalness: 0.44,
  })
  for (const side of [-1, 1]) {
    const runner = new THREE.Mesh(rail, guide)
    runner.position.set(5.38, 0.035, start.z + 0.93 * side)
    bay.scene.add(runner)
  }
  return (t: number) => {
    waitWithKeeney(t, keeney)
    const slide = 18.1 * progress(t, [cue.launch, cue.impact + 0.31, 0.54])
    const after = Math.max(0, t - cue.impact)
    const drift = 3.31 * after * (1 - 0.25 * ease(0, 6, after))
    const afloat = ease(cue.impact - 0.31, cue.impact + 0.56, t)
    const wave = 0.62 * (slide + drift) + 0.43 * start.z - 1.94 * t
    hero.root.position
      .copy(start)
      .add(v(slide + drift, (-4.54 + 0.28 * Math.sin(wave)) * afloat, 0.102 * after))
    hero.root.rotation.z =
      -0.14 * arc(t, [cue.impact - 0.42, cue.impact - 0.09, cue.impact + 0.24, cue.impact + 1.33]) +
      0.073 * Math.cos(wave) * afloat
    hero.cradle.position.x = -Math.max(0, hero.root.position.x - 10.3)
    hero.cradle.position.y = -hero.root.position.y
    hero.cradle.rotation.z = -hero.root.rotation.z
    hero.cradle.visible = afloat < 0.65
    amber.intensity =
      12 + 15 * arc(t, [cue.launch, cue.launch + 0.6, cue.impact - 0.73, cue.impact + 0.16])
    edge.intensity = 17 + 7 * (1 - ease(cue.impact, cue.impact + 0.72, t))
    water.clock.value = t
    water.wake.value.set(hero.root.position.x, hero.root.position.z)
    water.wakeStrength.value = afloat * (1 - 0.62 * ease(8, duration, t))
    followLaunch(t, camera, { keeney, hull: hero.root.position })
    skyDome.position.copy(camera.position)
    renderer.render(bay.scene, camera)
  }
}
