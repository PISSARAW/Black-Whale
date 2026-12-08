import * as THREE from 'three'
import { ease } from './cast'
import { passageColours } from './escapeReturnStaging'
import { poseEscapePush } from './escapePush'
import { cabinAtSea } from './escapeThreat'
import { arc, type MouthAt } from './passage'
import { poseReunion } from './reunionActing'
import { poseTunnelDoor, reunionTunnel } from './reunionTunnel'
import { approachAperture, passThePose } from './twoHorizonsBlocking'
import { horizonComposite, sillReflection, skinExposure } from './twoHorizonsLight'
import { call, duration, latch, threshold } from './twoHorizonsScore.json'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const yaw = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.PI / 2)
const rollAxis = v(0, 0, 1)
const boatDoor = v(2.23, .035 + .564 * .82, -.62)
const tunnelDoor = v(0, boatDoor.y, 0)
const boatClip = new THREE.Plane(v(-1, 0, 0), boatDoor.x + .025)
const mix = THREE.MathUtils.lerp
type Cabin = ReturnType<typeof cabinAtSea>

function swell(t: number) {
  return .187 * Math.sin(t * 1.69 - .95) + .045 * Math.sin(t * 3.08 + .21)
}

function galleryCamera(
  t: number,
  camera: THREE.PerspectiveCamera,
  marks: { boatCentre: THREE.Vector3; fugetsu: THREE.Vector3 },
) {
  const leavesBoat = ease(.50, 5.98, t)
  const follows = ease(5.21, 6.38, t)
  const facesFugetsu = ease(7.81, 10.23, t)
  const listens = ease(call - .30, call + 1.72, t)
  camera.position.set(
    mix(-.30, -.035, leavesBoat) - .30 * follows - .16 * facesFugetsu,
    mix(1.00, .70, leavesBoat) - .20 * arc(t, [.55, 1.48, 2.17, 3.68])
      + .08 * follows + .21 * facesFugetsu,
    mix(-.233, 1.63, leavesBoat) + .92 * follows - .59 * facesFugetsu - .035 * listens,
  )
  camera.up.set(0, 1, 0)
  const showDoor = arc(t, [2.55, 4.04, 5.05, 6.32])
  const subject = marks.boatCentre.add(v(.18 * (1 - showDoor), 0, 0))
    .lerp(v(.005, .51, .03), showDoor * .92)
  const body = marks.fugetsu.add(v(-.14 + .17 * facesFugetsu, -.16 + .082 * listens, -.32 + .33 * facesFugetsu))
  camera.lookAt(subject.lerp(body, ease(5.15, 6.57, t)))
  camera.rotateZ(swell(t) * (.44 + .29 * leavesBoat) * (1 - ease(4.12, 5.88, t)))
  camera.fov = mix(67, 51, leavesBoat) - (10 + 4 * listens) * facesFugetsu
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

function capsuleCamera(
  output: THREE.PerspectiveCamera,
  gallery: THREE.PerspectiveCamera,
  rotation: THREE.Quaternion,
) {
  output.position.copy(gallery.position).sub(tunnelDoor).applyQuaternion(rotation).add(boatDoor)
  output.quaternion.copy(rotation).multiply(gallery.quaternion)
  output.projectionMatrix.copy(gallery.projectionMatrix)
  output.projectionMatrixInverse.copy(gallery.projectionMatrixInverse)
  output.updateMatrixWorld()
}

function cabinLight({ cabin }: Cabin) {
  const water = new THREE.SpotLight(0x9bc9ed, 6, 5.5, .48, .86, 1.35)
  water.position.set(-.76, 1.64, -2.04)
  cabin.scene.add(water, water.target)
  return (t: number) => {
    const wave = swell(t)
    cabin.lights.pendant.color.set(0xffd1a0)
    cabin.lights.pendant.intensity = 6.5
    water.target.position.set(1.24 + .71 * Math.sin(1.69 * t), .55 + wave * 2.3, -.68 + wave * 3)
    water.intensity = 4.1 + 8.7 * (.5 + .5 * Math.sin(t * 2.86 + .38)) ** 2
  }
}

function lastGrip(
  t: number,
  stage: Cabin,
  marks: { hand: THREE.Vector3; head: THREE.Vector3 },
) {
  const { kacho } = stage.twins
  const leans = ease(4.22, 5.73, t)
  const losesPurchase = ease(7.12, latch, t)
  kacho.rig.figure.rotation.x += .27 * leans - .16 * losesPurchase
  kacho.head.rotation.x -= .30 * leans
  kacho.head.rotation.y += .21 * leans
  const delta = marks.head.sub(kacho.head.getWorldPosition(v())).multiplyScalar(leans)
  kacho.root.position.x += delta.x
  kacho.root.position.z += delta.z
  kacho.rig.figure.position.y += delta.y
  touch(kacho, 1, {
    point: marks.hand,
    amount: .98 * arc(t, [threshold, 5.93, latch, 7.95]),
    fingers: v(.67, .71, -.18),
    palm: v(.89, -.23, .36),
    pole: v(1.73, .62, -.13),
    pose: 'book',
  })
}

function boatCentre(stage: Cabin, rotation: THREE.Quaternion) {
  const asTunnel = rotation.clone().invert()
  return stage.twins.fugetsu.head.getWorldPosition(v())
    .lerp(stage.twins.kacho.head.getWorldPosition(v()), .48)
    .add(v(0, -.12, 0))
    .sub(boatDoor).applyQuaternion(asTunnel).add(tunnelDoor)
}

export function twoHorizons(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const cabin = cabinAtSea(true)
  const tunnel = reunionTunnel(true)
  const gradeTunnel = passageColours(tunnel)
  const moveWater = cabinLight(cabin)
  const onKacho = skinExposure(cabin.twins.kacho.root, true)
  const onFugetsu = skinExposure(cabin.twins.fugetsu.root, true)
  const inTunnel = skinExposure(tunnel.twins.fugetsu.root, false)
  const reflectSill = sillReflection(tunnel.scene)
  const aperture = tunnel.entry.door.getObjectByName('magical-worm-destination') as THREE.Mesh
  const passes = horizonComposite(renderer, aperture)
  const cameraInBoat = camera.clone()
  const unroll = new THREE.Quaternion()
  const intoTunnel = new THREE.Quaternion()
  const relay = passThePose(cabin.twins.fugetsu, tunnel.twins.fugetsu)
  const bulkheadLight = new THREE.PointLight(0x798ba7, 1.08, 3.4, 1.45)
  bulkheadLight.position.set(-.43, .95, .89)
  tunnel.scene.add(bulkheadLight)
  tunnel.entry.dark.visible = false
  tunnel.twins.kacho.root.visible = false
  tunnel.entry.door.updateMatrixWorld(true)

  return (t: number, mouthAt: MouthAt) => {
    unroll.setFromAxisAngle(rollAxis, -swell(t)).premultiply(yaw)
    intoTunnel.copy(unroll).invert()
    poseEscapePush(Math.min(t, threshold), cabin, mouthAt)
    cabin.hands(0)
    cabin.door.door.visible = false
    approachAperture(t, cabin.twins.fugetsu)
    cabin.twins.fugetsu.root.visible = t < 6.08
    moveWater(t)
    const rockingLight = v(1.02 + .24 * Math.sin(t * 1.69), 1.57, -1.13)
    onKacho(rockingLight, .80 + .16 * Math.sin(t * 2.86))
    onFugetsu(rockingLight, .80 + .16 * Math.sin(t * 2.86))
    inTunnel(v(-.63, .94, .87), .91)
    poseTunnelDoor(t, tunnel)
    tunnel.entry.hatch.root.visible = false
    gradeTunnel(t)
    poseReunion(t, tunnel, mouthAt)
    tunnel.twins.kacho.root.visible = false
    const boatBody = cabin.twins.fugetsu.root.position.clone().sub(boatDoor).applyQuaternion(intoTunnel).add(tunnelDoor)
    relay(t, boatBody, intoTunnel)
    if (t >= 4.22 && t < latch) {
      const slippage = .022 * Math.sin(4.44 * t)
      const edge = tunnel.entry.leaf.localToWorld(v(-.72, -.03 + slippage, -.05))
      const hand = edge.sub(tunnelDoor).applyQuaternion(unroll).add(boatDoor)
      const head = v(-.153, .22, -.40).applyQuaternion(yaw).add(boatDoor)
      lastGrip(t, cabin, { hand, head })
    }
    const fugetsu = tunnel.twins.fugetsu.head.getWorldPosition(v())
    galleryCamera(t, camera, { boatCentre: boatCentre(cabin, unroll), fugetsu })
    capsuleCamera(cameraInBoat, camera, unroll)
    reflectSill(t, swell(t), 1 - ease(6.54, latch, t) ** 1.61)
    const previousClip = renderer.clippingPlanes
    renderer.clippingPlanes = [boatClip]
    passes.drawCabin(cabin.cabin.scene, cameraInBoat)
    renderer.clippingPlanes = previousClip
    passes.drawDoorway(tunnel.scene, camera)
    passes.present(1 - ease(duration - .28, duration, t))
  }
}
