import * as T from 'three'
import { part, placeWorld, preserveRig, reachJoint } from './tour-pose'

const between = T.MathUtils.smoothstep
const axisZ = new T.Vector3(0, 0, 1)

function seatRider(figure: T.Object3D, bike: T.Object3D) {
  const hips = [part(figure, 'hip-left')!, part(figure, 'hip-right')!]
  const legs = [reachJoint(figure, 'leg', 'left'), reachJoint(figure, 'leg', 'right')]
  const seat = new T.Vector3()
  const pelvis = new T.Vector3()
  const grip = new T.Vector3()
  const knee = new T.Vector3()
  const point = new T.Vector3()
  const leanAxis = new T.Vector3(1, 0, 0)
  const orientation = new T.Quaternion()
  const lean = new T.Quaternion()
  return (pitch: number) => {
    bike.getWorldQuaternion(orientation).multiply(lean.setFromAxisAngle(leanAxis, pitch))
    const local = figure
      .parent!.getWorldQuaternion(new T.Quaternion())
      .invert()
      .multiply(orientation)
    figure.quaternion.copy(local)
    hips[0].getWorldPosition(pelvis).lerp(hips[1].getWorldPosition(point), 0.5)
    bike.localToWorld(seat.set(0, 1.25, -0.28))
    figure.getWorldPosition(point).add(seat.sub(pelvis))
    placeWorld(figure, point)
    for (const [i, leg] of legs.entries()) {
      const side = i === 0 ? -1 : 1
      bike.localToWorld(grip.set(side * 0.24, 0.58, -0.06))
      bike.localToWorld(knee.set(side * 0.4, 0.94, 0.33))
      leg.aim(grip, knee)
    }
  }
}

export function yellowRide(scene: T.Scene) {
  const rider = part(scene, 'clean-yellow-armor')!
  const bike = part(scene, 'moto-jaune-projecteur-protege')!
  const slope = bike.parent!
  const vehicle = new T.Group()
  slope.add(vehicle)
  vehicle.attach(bike)
  vehicle.attach(rider)
  const initial = vehicle.position.clone()
  const riderRest = preserveRig(rider)
  const sit = seatRider(rider, bike)
  const helmet = part(rider, 'head')!
  const arms = [reachJoint(rider, 'arm', 'left'), reachJoint(rider, 'arm', 'right')]
  const wheels = [part(bike, 'wheel-front')!, part(bike, 'wheel-rear')!]
  const wheelStarts = wheels.map((wheel) => wheel.quaternion.clone())
  const headLamp = part(bike, 'headlamp')
  if (headLamp instanceof T.Mesh)
    headLamp.material = new T.MeshStandardMaterial({
      color: 0xffe3a8,
      emissive: 0xffb040,
      emissiveIntensity: 2.5,
    })
  const point = new T.Vector3()
  const elbow = new T.Vector3()
  const spin = new T.Quaternion()
  const road = new T.Vector3(0.23, 0, -1.02)
  const oldSparks = part(scene, 'fx-etincelles')
  if (oldSparks) oldSparks.visible = false
  const sparks = new T.InstancedMesh(
    new T.BoxGeometry(0.012, 0.012, 0.15),
    new T.MeshBasicMaterial({ color: 0xffb53f }),
    55,
  )
  const spark = new T.Object3D()
  spark.rotation.x = -0.48
  sparks.frustumCulled = false
  const beam = new T.SpotLight(0xffcd74, 0, 9, 0.55, 0.88, 1.42)
  scene.add(beam, beam.target)
  const rails = new T.InstancedMesh(
    new T.BoxGeometry(0.036, 0.01, 0.57),
    new T.MeshBasicMaterial({ color: 0xdfa457, transparent: true, opacity: 0.76 }),
    20,
  )
  rails.frustumCulled = false
  const paint = new T.Object3D()
  scene.add(sparks, rails)
  return (_: number, time: number) => {
    const steer = between(time, 0.06, 0.8)
    const follow = between(time, 0.78, 1.32)
    vehicle.position.copy(initial).addScaledVector(road, 1 - steer)
    vehicle.position.z += follow * 0.45
    vehicle.position.x -= steer * 0.19
    vehicle.position.y += Math.sin(Math.PI * steer) * 0.022
    vehicle.rotation.set(
      0,
      0.25 - steer * 0.52 + 0.26 * follow,
      0.07 * Math.sin(time * 6) - 0.31 * steer + 0.08 * follow,
    )
    riderRest()
    sit(0.3 + 0.19 * steer)
    helmet.rotation.x -= 0.17 * steer
    helmet.rotation.y -= 0.1 * steer
    for (const [i, arm] of arms.entries()) {
      const side = i === 0 ? -1 : 1
      bike.localToWorld(point.set(side * 0.345, 1.34, 0.49))
      bike.localToWorld(elbow.set(side * 0.52, 1.05, 0.11))
      arm.aim(point, elbow)
    }
    for (const [i, wheel] of wheels.entries())
      wheel.quaternion
        .copy(wheelStarts[i])
        .multiply(spin.setFromAxisAngle(axisZ, -time * 13 * (i === 0 ? 1 : 1.04)))
    bike.localToWorld(beam.position.set(0, 1.13, 0.91))
    bike.localToWorld(beam.target.position.set(0.03, 0.48, 5.6))
    beam.intensity = 10 + 16 * steer
    const contact = bike.localToWorld(point.set(-0.1, 0.055, -0.85))
    for (let i = 0; i < sparks.count; i++) {
      const age = (time * 4.8 + i * 0.381) % 1
      spark.position.set(
        contact.x + age * (0.24 + (i % 6) * 0.078),
        contact.y + age * (0.07 + (i % 7) * 0.053),
        contact.z - age * (0.85 + (i % 8) * 0.23),
      )
      spark.scale.setScalar((1 - age) * (0.49 + (i % 3) * 0.33))
      spark.updateMatrix()
      sparks.setMatrixAt(i, spark.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
    for (let i = 0; i < rails.count; i++) {
      const row = i < 10 ? -1 : 1
      paint.position.set(row * (1.15 + (i % 2) * 0.22), 0.008, -5 + ((i * 0.95 + time * 11.5) % 9))
      slope.updateWorldMatrix(true, false)
      paint.updateMatrix()
      paint.matrix.premultiply(slope.matrixWorld)
      rails.setMatrixAt(i, paint.matrix)
    }
    rails.instanceMatrix.needsUpdate = true
  }
}

export function yellowCivil(scene: T.Scene) {
  const figure = part(scene, 'clean-yellow-civil')!
  const head = part(figure, 'head')!
  const scarf = part(figure, 'band-tail')
  const old = part(scene, 'serviette-et-tissus')
  if (old) old.visible = false
  const bike = part(scene, 'moto-jaune-projecteur-protege')!
  bike.position.set(0.56, -0.004, 0.04)
  bike.rotation.y = 0.79
  const rest = preserveRig(figure)
  const sit = seatRider(figure, bike)
  const arms = [reachJoint(figure, 'arm', 'left'), reachJoint(figure, 'arm', 'right')]
  const ignition = new T.PointLight(0xffbd63, 0, 4)
  bike.add(ignition)
  ignition.position.set(0, 1.14, 1.04)
  const lamp = part(bike, 'headlamp')
  const surface = new T.MeshStandardMaterial({ color: 0xffe6aa, emissive: 0xffa141 })
  if (lamp instanceof T.Mesh) lamp.material = surface
  const start = bike.position.clone()
  const target = new T.Vector3()
  const elbow = new T.Vector3(0.17, 1.02, -0.04)
  return (p: number, time: number) => {
    rest()
    const turn = between(p, 0.06, 0.76)
    const thumb = between(p, 0.06, 0.27)
    const startOff = between(p, 0.54, 1)
    bike.position.copy(start)
    bike.position.z += 0.14 * startOff
    bike.rotation.z = -0.04 + 0.055 * thumb
    sit(0.26 - 0.14 * turn + 0.19 * startOff)
    head.rotation.set(0.24 - 0.39 * turn, -0.27 - 0.47 * turn + 0.5 * startOff, -0.065 * turn)
    for (const [i, arm] of arms.entries()) {
      const side = i === 0 ? -1 : 1
      bike.localToWorld(target.set(side * 0.34, 1.34, 0.49))
      if (i === 1 && p < 0.38) {
        const inspect = Math.sin(Math.PI * between(p, 0.01, 0.38))
        target.lerp(bike.localToWorld(new T.Vector3(0.12, 1.27, 0.53)), inspect * 0.77)
      }
      arm.aim(target, elbow)
    }
    ignition.intensity = 3.8 * thumb
    surface.emissiveIntensity = 0.16 + 1.85 * thumb
    if (scarf) scarf.rotation.x = -1.02 + 0.36 * Math.sin(10 * time) + 0.09 * Math.sin(time * 22)
  }
}
