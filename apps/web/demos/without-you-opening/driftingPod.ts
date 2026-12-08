import * as THREE from 'three'
import { ease, face, performer } from './cast'
import { earpieces } from './concertIntro'
import { escapeAtSeaStage } from './escapeAtSea'
import { podCabinStage } from './podFarewellSet'
import { reset } from './reunionActing'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export function adrift() {
  const sea = escapeAtSeaStage(false)
  sea.water.wakeStrength.value = 0
  return sea
}

export function driftFrame(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof adrift>) {
  const elapsed = t + 9.55
  const x = .3 + .23 * t
  const z = -.76 + .21 * t
  const swell = .62 * x + .43 * z - 1.94 * elapsed
  const cross = -.44 * x + .86 * z - 2.72 * elapsed
  stage.water.clock.value = elapsed
  stage.boat.position.set(x, -.65 + .49 * Math.sin(swell) + .22 * Math.sin(cross), z)
  stage.boat.rotation.set(.044 * Math.cos(cross), -.32 + .038 * Math.sin(t * .84), .125 * Math.cos(swell) - .052 * Math.cos(cross))
  camera.up.set(0, 1, 0)
  camera.position.set(-10.9, 4.73, 34.3)
  stage.skyDome.position.copy(camera.position)
  stage.skyDome.scale.setScalar(.70)
  camera.lookAt(-.22, 2.54, -.32)
  camera.fov = 38
  camera.updateProjectionMatrix()
}

function stillFigure(actor: ReturnType<typeof performer>) {
  reset(actor, 83.2)
  actor.root.position.set(.89, .15, -1.93)
  actor.root.rotation.y = Math.PI / 2 + .06
  actor.rig.figure.rotation.set(-Math.PI / 2 + .039, .055, -.062)
  actor.head.rotation.set(.105, -.30, -.085)
  actor.rig.legs[0]!.rotation.x -= .083
  actor.rig.legs[1]!.rotation.x -= .122
  touch(actor, 0, {
    point: v(-.19, .105, -1.30),
    amount: .98,
    fingers: v(-.22, .055, .97),
    palm: v(-.08, .95, .22),
    pole: v(.20, .21, -1.51),
    pose: 'relaxed',
  })
  touch(actor, 1, {
    point: v(.14, .176, -2.29),
    amount: .95,
    fingers: v(.77, -.16, -.59),
    palm: v(.12, .95, -.18),
    pole: v(-.12, .15, -2.42),
    pose: 'relaxed',
  })
  face(actor, { t: 3.11, details: { eye: 0.035, brow: .095, mouthPress: .08, jaw: .008 } })
}

function reflectedColours(kacho: ReturnType<typeof performer>) {
  const colours: { material: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial; base: THREE.Color }[] = []
  kacho.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const material = object.material
    if (!(material instanceof THREE.MeshBasicMaterial || material instanceof THREE.MeshStandardMaterial)) return
    const isolated = material.clone()
    object.material = isolated
    colours.push({ material: isolated, base: isolated.color.clone() })
  })
  return colours
}

export function cabinAdrift() {
  const cabin = podCabinStage(true)
  const kacho = performer({ id: 'prince-kacho', royalCostume: 'twins-banquet', position: [0, 0, 0] })
  earpieces(kacho).forEach((piece) => { piece.visible = true })
  stillFigure(kacho)
  cabin.pose(21)
  cabin.hatch.pose(.11)
  cabin.lights.fill.color.set(0xb0bad2)
  cabin.lights.fill.groundColor.set(0x35303e)
  cabin.lights.fill.intensity = .28
  cabin.lights.pendant.intensity = .45
  cabin.lights.dock.intensity = .09
  cabin.scene.background = new THREE.Color(0x121b30)
  const reflected = new THREE.SpotLight(0xb4c9f1, 9.2, 4.4, .68, .80, 1.7)
  reflected.position.set(.47, 1.82, -2.03)
  reflected.target.position.set(-.23, .08, -1.47)
  const soft = new THREE.PointLight(0xb6aed3, .23, 3.2, 1.54)
  soft.position.set(-.24, .72, -1.85)
  cabin.scene.add(kacho.root, reflected, reflected.target, soft)
  return { cabin, kacho, reflected, colours: reflectedColours(kacho) }
}

export function cabinAfterEscape(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof cabinAdrift>) {
  const shift = ease(.30, 2.20, t)
  const slips = ease(4.51, 7.48, t)
  for (const { material, base } of stage.colours) {
    material.color.copy(base).multiplyScalar(.37 + .42 * shift - .22 * slips)
  }
  stage.reflected.intensity = 1.45 + 4.40 * shift - 1.24 * ease(3.24, 4.50, t) - 2.01 * slips
  stage.reflected.target.position.set(.18 - .57 * shift + .40 * slips, .065, -1.49 - .48 * shift - .20 * slips)
  camera.up.set(0, 1, 0)
  camera.position.set(.28, .91, -.89)
  camera.lookAt(-.13, .14, -1.87)
  camera.fov = 55
  camera.updateProjectionMatrix()
}
