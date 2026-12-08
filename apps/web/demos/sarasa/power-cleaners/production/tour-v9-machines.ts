import * as T from 'three'
import { part } from './tour-pose'
import { cylinder, ease, v } from './tour-v4-rig'

function transferGuide(scene: T.Scene, distance: T.Vector3) {
  const guide = new T.Group()
  const track = new T.MeshStandardMaterial({ color: 0x7d919e, metalness: 0.69, roughness: 0.29 })
  const crosspiece = new T.MeshStandardMaterial({
    color: 0x3e555a,
    metalness: 0.55,
    roughness: 0.37,
  })
  for (const z of [-0.28, -0.06]) {
    const start = v(0, -0.16, z)
    guide.add(cylinder([start, start.clone().add(distance)], track, 0.034))
  }
  for (const p of [0.07, 0.48, 0.89]) {
    const center = distance
      .clone()
      .multiplyScalar(p)
      .add(v(0, -0.16, 0))
    guide.add(
      cylinder(
        [center.clone().add(v(0, 0, -0.37)), center.clone().add(v(0, 0, 0.016))],
        crosspiece,
        0.035,
      ),
    )
  }
  scene.add(guide)
  return guide
}

export function brushTransfer(scene: T.Scene) {
  const roller = part(part(scene, 'seconde-brosse-independante')!, 'roller-brush')!
  const axle = part(scene, 'module-moteur-orange')!
  const guide = transferGuide(scene, v(-1.15, 0.93, 0.75))
  const carriage = new T.Mesh(
    new T.BoxGeometry(0.31, 0.085, 0.31),
    new T.MeshStandardMaterial({ color: 0x485c68, metalness: 0.58, roughness: 0.47 }),
  )
  scene.add(carriage)
  const origin = v(0, 0, 0)
  return (_: number, time: number) => {
    roller.getWorldPosition(origin)
    guide.position.copy(origin).add(v(-0.29, 0.63, 1.23))
    guide.visible = time >= 1.07
    carriage.visible = axle.visible
    carriage.position.copy(axle.position).add(v(0, -0.156, -0.12))
  }
}

const cleanerColors = [0xff638e, 0x4bf0a2, 0xffd23c, 0xff4143, 0xff8a35, 0xbc64ff, 0x54a9ff]

function signalLamps(scene: T.Scene, center: T.Vector3) {
  const ring = new T.Group()
  ring.position.copy(center).add(v(0, 0, 1.02))
  const backing = new T.MeshStandardMaterial({ color: 0x303443, roughness: 0.55 })
  const housing = new T.CylinderGeometry(0.17, 0.17, 0.16, 12)
  housing.rotateX(Math.PI / 2)
  const glass = new T.SphereGeometry(0.101, 12, 8)
  const lamps = cleanerColors.map((color, i) => {
    const angle = Math.PI / 2 - (i * Math.PI * 2) / cleanerColors.length
    const cap = new T.Mesh(housing, backing)
    cap.position.set(Math.cos(angle) * 3.78, Math.sin(angle) * 3.78, 0)
    const lamp = new T.Mesh(glass, new T.MeshBasicMaterial({ color }))
    lamp.position.z = 0.09
    cap.add(lamp)
    ring.add(cap)
    return { lamp, color: new T.Color(color) }
  })
  scene.add(ring)
  return lamps
}

export function rotorTransfer(scene: T.Scene) {
  const rotor = part(scene, 'rotor-mobile')!
  const center = rotor.getWorldPosition(v(0, 0, 0))
  const guide = transferGuide(scene, v(-1.35, 0, 0))
  const socket = new T.Mesh(
    new T.BoxGeometry(0.36, 0.34, 0.1),
    new T.MeshStandardMaterial({ color: 0x303f54, metalness: 0.65, roughness: 0.37 }),
  )
  socket.position.copy(center).add(v(0.71, 0, 0.73))
  const lamps = signalLamps(scene, center)
  scene.add(socket)
  return (_: number, time: number) => {
    const retract = ease(time, 0.72, 1.09)
    guide.position.copy(center).add(v(2.04 + 1.47 * retract, 0, 0.9))
    guide.visible = retract < 0.99
    socket.visible = retract < 0.99
    for (const [i, { lamp, color }] of lamps.entries()) {
      const relay = ease(time, 0.73 + i * 0.045, 0.99 + i * 0.045)
      lamp.material.color.copy(color).multiplyScalar(0.18 + 1.15 * relay)
    }
  }
}

export function rotorTitleLamps(scene: T.Scene) {
  const rotor = part(scene, 'rotor-mobile')!
  signalLamps(scene, rotor.getWorldPosition(v(0, 0, 0)))
}
