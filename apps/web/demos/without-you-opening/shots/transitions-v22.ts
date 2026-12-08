import { groundStride } from '../physicalContact'
import * as THREE from 'three'
import { ease, face, fitShoulders } from '../cast'
import { cabinAdrift } from '../driftingPod'
import { benjaminEntry, envelope, strategy } from '../justiceFinaleSets'
import { wingStage } from '../justiceEnding'
import { arc, progress, walk } from '../passage'
import { reset } from '../reunionActing'
import { finalKacho } from '../withoutYou'
import { touch } from '../wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function view(
  camera: THREE.PerspectiveCamera,
  lens: { from: THREE.Vector3; at: THREE.Vector3; fov: number },
) {
  camera.position.copy(lens.from)
  camera.up.set(0, 1, 0)
  camera.lookAt(lens.at)
  camera.fov = lens.fov
  camera.updateProjectionMatrix()
}

export const seaTail = {
  duration: 2,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const cabin = cabinAdrift()
    return (t: number) => {
      finalKacho(camera, cabin, 7.708333333 + t * 0.45)
      renderer.render(cabin.cabin.scene, camera)
    }
  },
}

function roomThreshold(scene: THREE.Scene) {
  const jamb = new THREE.MeshStandardMaterial({ color: 0x57616b, roughness: 0.8 })
  const frame = new THREE.Group()
  frame.position.set(3.1, 0, -3.87)
  for (const x of [-0.61, 0.61]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.115, 2.26, 0.21), jamb)
    post.position.set(x, 1.13, 0)
    frame.add(post)
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 0.21), jamb)
  lintel.position.y = 2.26
  frame.add(lintel)
  scene.add(frame)
}

export const emptyRoomApproach = {
  duration: 63 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = wingStage()
    const { kacho, scene, portal, fugetsu, kaiser, steiner } = stage
    for (const actor of [fugetsu, kaiser, steiner]) actor.root.visible = false
    portal.door.visible = false
    fitShoulders(kacho, 0.029)
    roomThreshold(scene)
    return (t: number) => {
      const approaches = progress(t, [0.19, 2.46, 0.42])
      const searches = ease(1.38, 2.51, t)
      kacho.root.position.set(3.35 - 0.63 * approaches, 0, -4.18 + 0.73 * approaches)
      kacho.root.rotation.y = -0.69 - 0.26 * searches
      reset(kacho, 38 + t)
      walk(kacho, 0.95 * approaches, arc(t, [0.12, 0.57, 2.06, 2.53]))
      kacho.rig.figure.rotation.x += 0.06 * arc(t, [0.19, 0.62, 1.9, 2.45])
      groundStride(kacho)
      stage.shadeKacho()
      kacho.head.rotation.y -= 0.27 * searches
      kacho.head.rotation.x += 0.048 * searches
      face(kacho, {
        t: t + 6.46,
        look: -0.24 * searches,
        details: { brow: 0.27 + 0.16 * searches, mouthPress: 0.11 },
      })
      const from = kacho.root.position
        .clone()
        .add(v(0.67 - 0.22 * searches, 1.57, -0.94 + 0.06 * searches))
      const at = kacho.head.getWorldPosition(v()).add(v(-0.15 - 0.23 * searches, 0.055, 0.15))
      view(camera, { from, at, fov: 41 + 2 * searches })
      renderer.render(scene, camera)
    }
  },
}

function sealView(camera: THREE.PerspectiveCamera, paper: THREE.Object3D) {
  const centre = paper.localToWorld(v(0, -0.023, 0.006))
  view(camera, {
    from: paper.localToWorld(v(0.03, 0.04, 0.35)),
    at: centre,
    fov: 40,
  })
}

function holdLetter(who: ReturnType<typeof strategy>['kacho'], paper: THREE.Object3D) {
  const direction = paper.getWorldQuaternion(new THREE.Quaternion())
  touch(who, 0, {
    point: paper.localToWorld(v(-0.119, -0.044, 0.031)),
    amount: 0.97,
    fingers: v(0.46, 0.88, 0.03).applyQuaternion(direction),
    palm: v(0.23, 0.03, -0.96).applyQuaternion(direction),
    pole: who.root.localToWorld(v(-0.47, 0.78, 0.09)),
    pose: 'book',
  })
}

function sealOffice(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const office = strategy()
  const paper = envelope()
  office.phone.visible = false
  office.scene.add(paper)
  return (t: number) => {
    const { kacho } = office
    const settles = ease(0, 0.9, t)
    reset(kacho, 43.1 + t)
    paper.position.copy(kacho.root.localToWorld(v(-0.143, 0.94 + 0.041 * settles, 0.39)))
    paper.rotation.set(-0.48 + 0.13 * settles, 2.9, -0.12 + 0.04 * settles)
    holdLetter(kacho, paper)
    sealView(camera, paper)
    renderer.render(office.scene, camera)
  }
}

function sealCorridor(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, fugetsu, kaiser, butch } = benjaminEntry()
  const paper = envelope()
  scene.add(paper)
  return (t: number) => {
    const reveals = ease(0.2, 1.56, t)
    reset(fugetsu, 134 + t)
    reset(kaiser, 134 + t)
    reset(butch, 134 + t)
    fugetsu.root.position.set(-0.48, 0, -1.6 + 0.12 * reveals)
    fugetsu.root.rotation.y = 0.04
    kaiser.root.position.z = -1.43 + 0.12 * reveals
    butch.head.rotation.y -= 0.11 * reveals
    butch.head.rotation.x += 0.14 * reveals
    paper.position.copy(fugetsu.root.localToWorld(v(-0.25, 1.06 - 0.06 * reveals, 0.23)))
    paper.rotation.set(-0.35, -0.24 + Math.PI + 0.34 * reveals, -0.08)
    holdLetter(fugetsu, paper)
    const close = paper.localToWorld(v(0.03, 0.04, 0.35))
    const seal = paper.localToWorld(v(0, -0.023, 0.006))
    const gaze = butch.head.getWorldPosition(v()).add(v(0, -0.24, 0))
    view(camera, {
      from: close.lerp(v(-1.22, 1.45, -1.88), reveals),
      at: seal.lerp(gaze, reveals),
      fov: 40 + 10 * reveals,
    })
    renderer.render(scene, camera)
  }
}

export const letterCut = {
  duration: 64 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const office = sealOffice(renderer, camera)
    const corridor = sealCorridor(renderer, camera)
    return (t: number) => (t < 1 ? office(t) : corridor(t - 1))
  },
}
