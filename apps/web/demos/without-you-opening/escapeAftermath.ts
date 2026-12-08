import * as THREE from 'three'
import { ease } from './cast'
import { bedsideEpilogue, epilogueRoom, returnThroughDoor } from './epilogueRoom'
import { heldHands } from './escapeReturnStaging'
import { tunnelFrame } from './escapeReunion'
import { crawlFromThreshold, poseWithdrawal, reunionHandoff } from './escapeWithdrawal'
import type { MouthAt } from './passage'
import { poseReunion } from './reunionActing'
import { poseTunnelDoor, reunionTunnel, type ReunionTunnel } from './reunionTunnel'

const v = () => new THREE.Vector3()

function withdrawalFrame(t: number, camera: THREE.PerspectiveCamera, tunnel: ReunionTunnel) {
  const { kacho, fugetsu } = tunnel.twins
  const k = kacho.head.getWorldPosition(v())
  const f = fugetsu.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 3.5) {
    const loosens = ease(0.26, 2.85, t)
    tunnelFrame(reunionHandoff + t, camera, tunnel)
    camera.position.x += 0.014 * loosens
    camera.position.z += 0.14 * loosens
    camera.lookAt(
      k
        .lerp(f, 0.52 + 0.12 * loosens)
        .add(new THREE.Vector3(0.01, -0.255 + 0.062 * loosens, -0.02)),
    )
  } else if (t < 6.38) {
    const shifts = ease(3.82, 7.45, t)
    camera.position.set(-0.46 + 0.067 * shifts, 0.91 - 0.047 * shifts, 1.65 + 0.1 * shifts)
    camera.lookAt(k.lerp(f, 0.25 + 0.12 * shifts).add(new THREE.Vector3(0, -0.13, 0)))
    camera.fov = 54
  }
  camera.updateProjectionMatrix()
}

function crawlFrame(t: number, camera: THREE.PerspectiveCamera, tunnel: ReunionTunnel) {
  const z = 0.5 * (tunnel.twins.kacho.root.position.z + tunnel.twins.fugetsu.root.position.z)
  const moves = ease(7.51, 11.79, t)
  camera.up.set(0, 1, 0)
  camera.position.set(0.51 - 0.27 * moves, 0.68 - 0.076 * moves, z + 1.89 - 0.12 * moves)
  camera.lookAt(0.039, 0.44 + 0.032 * moves, z + 0.26)
  camera.fov = 59
  camera.updateProjectionMatrix()
}

function inTunnel(
  t: number,
  camera: THREE.PerspectiveCamera,
  view: { tunnel: ReunionTunnel; mouthAt: MouthAt },
) {
  const { tunnel, mouthAt } = view
  poseTunnelDoor(reunionHandoff + t, tunnel)
  tunnel.tube.scale.x = t < 7.5 ? 2.23 : 3.49
  if (tunnel.far) tunnel.far.scale.x = tunnel.tube.scale.x
  if (t <= 0.042) {
    poseReunion(reunionHandoff + t, tunnel, { mouthAt })
    tunnelFrame(reunionHandoff + t, camera, tunnel)
  } else if (t < 7.5) {
    poseWithdrawal(t, tunnel, mouthAt)
    withdrawalFrame(t, camera, tunnel)
  } else {
    crawlFromThreshold(t, tunnel.twins)
    crawlFrame(t, camera, tunnel)
  }
}

export function escapeAftermath(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const tunnel = reunionTunnel(true)
  const deck = new THREE.Mesh(
    new THREE.PlaneGeometry(2.64, 5.35).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x312936 }),
  )
  deck.position.set(0, 0.012, 3.13)
  const spill = new THREE.PointLight(0xb29cbe, 1.6, 3, 1.6)
  tunnel.scene.add(deck, spill)
  const room = epilogueRoom()
  return (t: number, mouthAt: MouthAt) => {
    if (t < 12) {
      deck.visible = t >= 7.5
      spill.visible = deck.visible
      inTunnel(t, camera, { tunnel, mouthAt })
      spill.position.copy(camera.position).add(new THREE.Vector3(0.12, 0.39, -0.54))
      if (t >= 6.375 && t < 7.5) heldHands(t, camera, tunnel)
      renderer.render(tunnel.scene, camera)
    } else {
      if (t < 16.5) returnThroughDoor(t - 5, camera, room)
      else bedsideEpilogue(t - 5, camera, room)
      renderer.render(room.scene, camera)
    }
  }
}
