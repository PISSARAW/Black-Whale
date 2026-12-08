import * as T from 'three'
import { part, reachJoint } from './tour-pose'
import {
  contactShadow,
  ease,
  freshCleaner,
  grounded,
  litFloor,
  orient,
  sides,
  v,
} from './tour-v4-rig'
import { landingPlatforms, orangeTool } from './tour-v4-solo'
import { armArc } from './tour-v6-arms'

function hideEffects(scene: T.Scene, pattern: RegExp) {
  scene.traverse((node) => {
    if (pattern.test(node.name)) node.visible = false
  })
}

function blueJet(scene: T.Scene) {
  const drain = new T.Mesh(
    new T.BoxGeometry(0.52, 0.15, 0.52),
    new T.MeshStandardMaterial({ color: 0x566e7b, metalness: 0.55, roughness: 0.42 }),
  )
  drain.position.set(1.02, 0.075, 0.75)
  const coal = new T.Mesh(
    new T.DodecahedronGeometry(0.18, 0),
    new T.MeshStandardMaterial({ color: 0x785643, roughness: 0.95 }),
  )
  const lines = Array.from({ length: 5 }, (_, i) => {
    const bar = new T.Mesh(
      new T.BoxGeometry(0.44, 0.028, 0.022),
      new T.MeshStandardMaterial({ color: 0x223846, metalness: 0.5 }),
    )
    bar.position.set(1.02, 0.153, 0.58 + i * 0.08)
    return bar
  })
  const marker = new T.Object3D()
  const spray = new T.InstancedMesh(
    new T.SphereGeometry(0.02, 6, 5),
    new T.MeshBasicMaterial({ color: 0x99ecff }),
    92,
  )
  spray.frustumCulled = false
  scene.add(drain, coal, ...lines, spray)
  const drainEntry = v(0.91, 0.3, 0.76)
  const wash = v(0, 0, 0)
  return ({ origin, time }: { origin: T.Vector3; time: number }) => {
    const running = ease(time, 0.28, 0.49) * (1 - ease(time, 1.18, 1.51))
    const dislodge = ease(time, 0.71, 1.18)
    coal.position.copy(drainEntry).add(v(0.47 * dislodge, -0.24 * dislodge ** 2, 0.22 * dislodge))
    coal.scale.setScalar(1 - 0.36 * dislodge)
    coal.rotation.set(dislodge * 2.7, dislodge * 0.52, dislodge * -4.1)
    wash.copy(drainEntry).lerp(coal.position, 0.78)
    for (let i = 0; i < spray.count; i++) {
      const flow = (time * 4.9 + i * 0.618) % 1
      const splashing = i > 65
      const live = (i % 66) / 66 < running
      marker.position.copy(origin).lerp(wash, flow)
      if (splashing) {
        marker.position.copy(wash)
        marker.position.y += (0.25 + (0.34 * (i % 4)) / 4) * Math.sin(Math.PI * flow)
        marker.position.x += 0.54 * flow
        marker.position.z += 0.31 * Math.sin(i * 3.27) * flow
      } else {
        marker.position.y += 0.19 * Math.sin(flow * Math.PI) + Math.cos(i * 2.3) * flow * 0.032
        marker.position.z += Math.sin(i * 3.1) * flow * 0.042
      }
      marker.scale.setScalar(live && (!splashing || time > 0.43) ? 0.65 + 0.38 * running : 0.001)
      marker.updateMatrix()
      spray.setMatrixAt(i, marker.matrix)
    }
    spray.instanceMatrix.needsUpdate = true
  }
}

export function runningWater(scene: T.Scene, stableArms = false) {
  hideEffects(scene, /^(fx-water|fx-gouttes|fx-ring)/)
  const actor = freshCleaner(scene, 'blue', true)
  actor.position.set(-1.04, 0, 0.43)
  actor.rotation.set(0, 0.75, 0, 'YXZ')
  const body = grounded(actor, -0.02)
  const arms = sides.map((side) => reachJoint(actor, 'arm', side))
  const left = armArc(actor, 'left')
  const right = armArc(actor, 'right')
  const head = part(actor, 'head')!
  const shadow = contactShadow(scene)
  litFloor(scene, 0x4c5a73).position.z = -0.33
  const water = blueJet(scene)
  const nozzle = new T.Vector3()
  return (_: number, time: number) => {
    const first = ease(time, 0.02, 0.52)
    const second = ease(time, 0.48, 0.99)
    const brake = ease(time, 1.04, 1.47)
    const push = ease(time, 0.15, 0.58)
    const pass = ease(time, 0.46, 1.23)
    body.rest()
    actor.position.x += 0.31 * first + 0.34 * second + 0.22 * brake
    actor.position.z += 0.135 * first - 0.15 * second
    actor.position.y -= 0.084 * push + 0.089 * Math.sin(brake * Math.PI)
    actor.rotation.set(
      0.06 + 0.14 * push - 0.075 * brake,
      0.75 + 0.52 * pass - 0.24 * brake,
      -0.12 * push + 0.15 * brake,
      'YXZ',
    )
    head.rotation.set(0.09 + 0.2 * push - 0.15 * brake, 0.31 * push - 0.14 * pass, -0.035)
    body.settle([
      v(
        0.55 * first + 0.4 * brake,
        0.14 * Math.sin(first * Math.PI) + 0.1 * Math.sin(brake * Math.PI),
        0.2 * first + 0.13 * brake,
      ),
      v(0.87 * second - 0.026 * brake, 0.17 * Math.sin(second * Math.PI), -0.24 * second),
    ])
    if (stableArms) {
      const flow = ease(time, 0.13, 0.52) * (1 - ease(time, 1.18, 1.51))
      const recovery = ease(time, 1.13, 1.62)
      right.pose(-0.23 - 0.49 * flow - 0.1 * recovery, 0.23 + 0.44 * flow, 0.22 + 0.05 * flow)
      left.pose(-0.17 + 0.23 * push - 0.28 * brake, 0.26 + 0.31 * push, 0.21 + 0.1 * push)
      right.hand.localToWorld(nozzle.set(0.012, -0.074, 0.038))
    } else {
      const leading = v(
        actor.position.x + 0.19 + 0.32 * push,
        1.18 + 0.12 * pass - 0.26 * brake,
        0.64 + 0.13 * push,
      )
      arms[0].aim(leading, v(actor.position.x - 0.21, 0.99, 0.89))
      arms[1].aim(
        v(actor.position.x - 0.33 + 0.21 * second, 0.94 + 0.17 * first, 0.38),
        v(actor.position.x - 0.57, 0.87, 0.32),
      )
      orient(
        arms[0].end,
        new T.Euler(-0.15 + 0.35 * brake, 1.15 - 0.39 * pass, 0.49 + 0.28 * push, 'YXZ'),
      )
      arms[0].end.localToWorld(nozzle.set(0.02, -0.071, 0.045))
    }
    shadow.position.set(actor.position.x + 0.03, 0.005, actor.position.z + 0.12)
    water({ origin: nozzle, time })
  }
}

export function elasticOrange(scene: T.Scene, stableArms = false) {
  const planted = Boolean(scene.userData.v9)
  hideEffects(scene, /^(fx-|epave-carrosserie)/)
  const actor = freshCleaner(scene, 'orange', true)
  actor.position.set(-1.22, 0, 0.72)
  actor.rotation.set(0, 1.28, 0, 'YXZ')
  const body = grounded(actor, 0)
  const arms = sides.map((side) => reachJoint(actor, 'arm', side))
  const hook = orangeTool(arms[0].end)
  const left = armArc(actor, 'left')
  const right = armArc(actor, 'right')
  const head = part(actor, 'head')!
  landingPlatforms(scene)
  const shadow = contactShadow(scene)
  const scrap = new T.Mesh(
    new T.BoxGeometry(0.26, 0.082, 0.2),
    new T.MeshStandardMaterial({ color: 0xc98e4c, roughness: 0.53, metalness: 0.55 }),
  )
  const eyelet = new T.Mesh(
    new T.TorusGeometry(0.055, 0.013, 8, 24),
    new T.MeshStandardMaterial({ color: 0xffc483 }),
  )
  eyelet.position.set(-0.03, 0.06, 0.01)
  scrap.add(eyelet)
  scene.add(scrap)
  const onFloor = v(1.09, 0.061, 0.86)
  const pullPoint = new T.Vector3()
  return (_: number, time: number) => {
    const stride = ease(time, 0.015, 0.29)
    const compress = ease(time, 0.08, 0.29) * (1 - ease(time, 0.295, 0.4))
    const flight = T.MathUtils.clamp((time - 0.32) / 0.67, 0, 1)
    const arc = 4 * flight * (1 - flight)
    const absorb = planted ? 1.13 : 1.15
    const settle = ease(time, 0.94, absorb) * (1 - ease(time, absorb, planted ? 1.52 : 1.41))
    const follow = ease(time, 1.0, 1.3)
    const pick = ease(time, planted ? 1.12 : 1.25, planted ? 1.45 : 1.64)
    const advance = 0.25 * stride + 1.28 * flight + 0.23 * follow
    body.rest()
    actor.position.x += advance
    actor.position.y += 0.41 * arc - 0.14 * compress - 0.155 * settle - 0.062 * pick
    actor.position.z += 0.075 * flight
    actor.rotation.set(
      0.08 + 0.3 * compress + 0.32 * arc + 0.29 * settle + 0.13 * pick,
      1.28 - 0.26 * flight - 0.35 * follow,
      -0.12 * arc + 0.09 * settle,
      'YXZ',
    )
    head.rotation.set(0.07 + 0.18 * settle + 0.22 * pick, -0.15 * arc + 0.19 * follow, -0.02)
    const front = 0.18 + 1.52 * flight
    body.settle([
      v(
        0.45 * stride + (front - 0.45) * ease(flight, 0, 0.88) + 0.37 * arc,
        0.083 * Math.sin(Math.PI * stride) * (1 - flight) + 0.53 * arc,
        0.03 + 0.1 * arc,
      ),
      v(
        1.49 * flight - 0.2 * arc + 0.53 * follow,
        0.49 * arc + 0.15 * Math.sin(Math.PI * follow),
        -0.02 - 0.13 * arc,
      ),
    ])
    const heelRoll = 0.45 * compress - 0.22 * arc
    body.feet[1].end.rotateX(heelRoll)
    if (stableArms) {
      left.pose(
        -0.22 + 0.21 * compress - 0.37 * arc - 0.1 * settle - 0.24 * pick,
        0.31 + 0.49 * arc + 0.36 * pick,
        0.23 + 0.07 * arc,
      )
      right.pose(
        -0.16 + 0.29 * compress - 0.57 * arc + 0.15 * follow,
        0.39 + 0.39 * arc,
        0.2 + 0.16 * settle,
      )
      const holder = hook.parent!
      holder.rotation.set(0.21 * arc + 0.48 * pick, 0.05, 0.08 + 0.17 * pick)
    } else {
      arms[0].aim(
        v(actor.position.x + 0.31 + 0.35 * pick, 1.02 + 0.38 * arc - 0.37 * pick, 0.99),
        v(actor.position.x - 0.17, 0.89 + 0.34 * arc, 1.23),
      )
      arms[1].aim(
        v(
          actor.position.x - 0.38 + 0.52 * arc + 0.28 * settle,
          0.96 + 0.64 * arc + 0.12 * settle,
          0.53 - 0.08 * arc,
        ),
        v(actor.position.x - 0.42, 0.87 + 0.4 * arc, 0.39),
      )
      orient(arms[0].end, new T.Euler(-0.15 + 0.24 * arc - 0.3 * pick, 0.89, 0.19 - 0.21 * arc))
    }
    hook.getWorldPosition(pullPoint)
    pullPoint.y = Math.max(0.051, pullPoint.y - 0.083)
    scrap.position
      .copy(onFloor)
      .lerp(pullPoint, planted ? ease(time, 1.26, 1.47) : ease(time, 1.42, 1.73))
    scrap.rotation.z = 0.25 * pick
    shadow.position.set(actor.position.x, 0.004, actor.position.z + 0.11)
    shadow.visible = flight < 0.28 || flight > 0.65
    shadow.material.opacity = 0.95 - 0.56 * arc
  }
}
