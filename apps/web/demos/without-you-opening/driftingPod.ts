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

export function driftFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  stage: ReturnType<typeof adrift>,
) {
  const elapsed = t + 9.55
  const x = 0.3 + 0.23 * t
  const z = -0.76 + 0.21 * t
  const swell = 0.62 * x + 0.43 * z - 1.94 * elapsed
  const cross = -0.44 * x + 0.86 * z - 2.72 * elapsed
  stage.water.clock.value = elapsed
  stage.boat.position.set(x, -0.65 + 0.49 * Math.sin(swell) + 0.22 * Math.sin(cross), z)
  stage.boat.rotation.set(
    0.044 * Math.cos(cross),
    -0.32 + 0.038 * Math.sin(t * 0.84),
    0.125 * Math.cos(swell) - 0.052 * Math.cos(cross),
  )
  camera.up.set(0, 1, 0)
  camera.position.set(-10.9, 4.73, 34.3)
  stage.skyDome.position.copy(camera.position)
  stage.skyDome.scale.setScalar(0.7)
  camera.lookAt(-0.22, 2.54, -0.32)
  camera.fov = 38
  camera.updateProjectionMatrix()
}

function stillFigure(actor: ReturnType<typeof performer>) {
  reset(actor, 83.2)
  actor.root.position.set(0.89, 0.15, -1.93)
  actor.root.rotation.y = Math.PI / 2 + 0.06
  actor.rig.figure.rotation.set(-Math.PI / 2 + 0.039, 0.055, -0.062)
  actor.head.rotation.set(0.105, -0.3, -0.085)
  actor.rig.legs[0]!.rotation.x -= 0.083
  actor.rig.legs[1]!.rotation.x -= 0.122
  touch(actor, 0, {
    point: v(-0.19, 0.105, -1.3),
    amount: 0.98,
    fingers: v(-0.22, 0.055, 0.97),
    palm: v(-0.08, 0.95, 0.22),
    pole: v(0.2, 0.21, -1.51),
    pose: 'relaxed',
  })
  touch(actor, 1, {
    point: v(0.14, 0.176, -2.29),
    amount: 0.95,
    fingers: v(0.77, -0.16, -0.59),
    palm: v(0.12, 0.95, -0.18),
    pole: v(-0.12, 0.15, -2.42),
    pose: 'relaxed',
  })
  face(actor, { t: 3.11, details: { eye: 0.035, brow: 0.095, mouthPress: 0.08, jaw: 0.008 } })
}

function reflectedColours(kacho: ReturnType<typeof performer>) {
  const colours: {
    material: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial
    base: THREE.Color
  }[] = []
  kacho.root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const material = object.material
    if (!(
      material instanceof THREE.MeshBasicMaterial || material instanceof THREE.MeshStandardMaterial
    ))
      return
    const isolated = material.clone()
    object.material = isolated
    colours.push({ material: isolated, base: isolated.color.clone() })
  })
  return colours
}

export function cabinAdrift() {
  const cabin = podCabinStage(true)
  const kacho = performer({
    id: 'prince-kacho',
    royalCostume: 'twins-banquet',
    position: [0, 0, 0],
  })
  earpieces(kacho).forEach((piece) => {
    piece.visible = true
  })
  stillFigure(kacho)
  cabin.pose(21)
  cabin.hatch.pose(0.11)
  cabin.lights.fill.color.set(0xb0bad2)
  cabin.lights.fill.groundColor.set(0x35303e)
  cabin.lights.fill.intensity = 0.28
  cabin.lights.pendant.intensity = 0.45
  cabin.lights.dock.intensity = 0.09
  cabin.scene.background = new THREE.Color(0x121b30)
  const reflected = new THREE.SpotLight(0xb4c9f1, 9.2, 4.4, 0.68, 0.8, 1.7)
  reflected.position.set(0.47, 1.82, -2.03)
  reflected.target.position.set(-0.23, 0.08, -1.47)
  const soft = new THREE.PointLight(0xb6aed3, 0.23, 3.2, 1.54)
  soft.position.set(-0.24, 0.72, -1.85)
  cabin.scene.add(kacho.root, reflected, reflected.target, soft)
  return { cabin, kacho, reflected, colours: reflectedColours(kacho) }
}

export function cabinAfterEscape(
  t: number,
  camera: THREE.PerspectiveCamera,
  stage: ReturnType<typeof cabinAdrift>,
) {
  const shift = ease(0.3, 2.2, t)
  const slips = ease(4.51, 7.48, t)
  for (const { material, base } of stage.colours) {
    material.color.copy(base).multiplyScalar(0.37 + 0.42 * shift - 0.22 * slips)
  }
  stage.reflected.intensity = 1.45 + 4.4 * shift - 1.24 * ease(3.24, 4.5, t) - 2.01 * slips
  stage.reflected.target.position.set(
    0.18 - 0.57 * shift + 0.4 * slips,
    0.065,
    -1.49 - 0.48 * shift - 0.2 * slips,
  )
  camera.up.set(0, 1, 0)
  camera.position.set(0.28, 0.91, -0.89)
  camera.lookAt(-0.13, 0.14, -1.87)
  camera.fov = 55
  camera.updateProjectionMatrix()
}
