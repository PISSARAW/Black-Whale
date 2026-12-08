import * as T from 'three'
import { tourOpening } from './cinema'

export type Motion = (seconds: number, phase: number) => void

const axisX = new T.Vector3(1, 0, 0)

export const axisY = new T.Vector3(0, 1, 0)

const axisZ = new T.Vector3(0, 0, 1)

function limb(person: T.Object3D, name: string) {
  let result: T.Object3D | undefined
  person.traverse((part) => {
    if (!result && (part.name === name || part.name.replace(/_\d+$/, '') === name)) result = part
  })
  return result
}

export function collectMotion(scene: T.Scene, id: string) {
  const action: Motion[] = []
  const people: T.Object3D[] = []
  const running = id === 'P2-03' || id === 'P3-07'
  const jumping = ['P1-03', 'P3-02', 'P3-04'].includes(id)
  const riding = id === 'P1-09'
  const confined = ['P1-01', 'P2-02', 'P2-05', 'P3-06'].includes(id)
  const scalePart = (node: T.Object3D, k: number, baseline: T.Vector3) =>
    node.scale.copy(baseline).multiplyScalar(k)
  function turn(
    node: T.Object3D,
    axis: T.Vector3,
    { speed, amplitude = 0, phase = 0 }: { speed: number; amplitude?: number; phase?: number },
  ) {
    const base = node.quaternion.clone()
    const delta = new T.Quaternion()
    action.push((t) =>
      node.quaternion
        .copy(base)
        .multiply(
          delta.setFromAxisAngle(
            axis,
            amplitude ? Math.sin(t * speed + phase) * amplitude : t * speed,
          ),
        ),
    )
  }
  scene.traverse((node) => {
    const name = node.name
    if (/^clean-(red|pink|blue|yellow|green|purple|orange)-(armor|civil)(_[0-9]+)?$/.test(name))
      people.push(node)
    if (name.startsWith('rotor-mobile')) turn(node, axisZ, { speed: 0.62 })
    if (name.startsWith('cage-rotor')) turn(node, axisX, { speed: 1.34, amplitude: 0.31 })
    if (name.startsWith('cyclone-ferraille')) turn(node, axisY, { speed: 1.02 })
    if (name.startsWith('roller-brush')) turn(node, axisX, { speed: 5.6 })
    if (name.startsWith('bras-de-grue') || name.startsWith('fleche-superieure-articulee'))
      turn(node, axisY, { speed: 0.91, amplitude: 0.14 })
    if (name.startsWith('balayeuse-annulaire-suspendue')) turn(node, axisY, { speed: 1.82 })
    if (name.startsWith('rotary-control'))
      turn(node, axisZ, { speed: 2, amplitude: 0.56, phase: -0.88 })
    if (name.startsWith('rotating-drum')) turn(node, axisX, { speed: -7.2 })
    if (riding && name.startsWith('wheel-')) turn(node, axisY, { speed: 9.0 })
    if (name.startsWith('fx-')) {
      const base = node.scale.clone()
      const position = node.position.clone()
      if (name.startsWith('fx-water') || name.startsWith('fx-smoke'))
        turn(node, axisZ, { speed: 0.73 })
      action.push((t) => {
        scalePart(node, 1 + 0.065 * Math.sin(t * 7.9), base)
        node.position.copy(position)
        node.position.y += 0.043 * Math.sin(t * 6.6)
      })
    }
    if (name.startsWith('poussiere') || name.startsWith('masse-de-nuages')) {
      const position = node.position.clone()
      action.push((t) => {
        node.position.x = position.x + t * 0.19
      })
    }
    if (name.startsWith('étincelle') || name.startsWith('etincelle')) {
      const v = node.position.clone()
      const seed = 0.5 + (Math.abs(v.x * 12.313 + v.z * 2.35) % 1)
      action.push((t) => {
        const cycle = (t * (1.07 + seed) * 1.6 + seed) % 1
        node.position.copy(v)
        node.position.y += cycle * 0.42
        node.position.x += v.x * cycle * 0.19
        node.position.z += v.z * cycle * 0.19
        node.visible = cycle < 0.59 + seed * 0.19
      })
    }
  })
  people.forEach((person, index) => {
    const rest = person.position.clone()
    const tilt = person.quaternion.clone()
    const yaw = person.rotation.y
    const delta = new T.Quaternion()
    const forward = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    const localX = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw))
    action.push((t, p) => {
      const rhythm = t * 12.55 + index * 0.93
      person.position.copy(rest)
      person.quaternion.copy(tilt)
      if (running) {
        person.position
          .addScaledVector(forward, (p - 0.32) * 0.74)
          .addScaledVector(localX, Math.sin(rhythm) * 0.03)
        person.position.y += 0.082 * (1 - Math.cos(rhythm * 2))
        person.quaternion.multiply(delta.setFromAxisAngle(axisZ, 0.075 * Math.sin(rhythm)))
      } else if (jumping) {
        person.position.addScaledVector(forward, (p - 0.29) * 0.59)
        person.position.y += 0.24 * Math.sin(Math.PI * p)
        person.quaternion.multiply(delta.setFromAxisAngle(axisZ, (p - 0.42) * 0.23))
      } else if (!confined) {
        person.position.y += Math.sin(t * 4.3 + index) * 0.015
        person.quaternion.multiply(delta.setFromAxisAngle(axisZ, Math.sin(t * 3.4 + index) * 0.024))
      }
    })
    const head = limb(person, 'head')
    if (head)
      turn(head, axisY, {
        speed: confined ? 3.5 : 2.6,
        amplitude: confined ? 0.022 : 0.068,
        phase: index * 0.51,
      })
    for (const [i, name] of [
      'shoulder-left',
      'shoulder-right',
      'hip-left',
      'hip-right',
      'elbow-left',
      'elbow-right',
      'knee-left',
      'knee-right',
    ].entries()) {
      const joint = limb(person, name)
      if (!joint) continue
      const magnitude = running ? (i < 4 ? 0.6 : 0.25) : jumping ? 0.17 : confined ? 0 : 0.036
      if (magnitude)
        turn(joint, axisX, {
          speed: running ? 12.55 : 6.4,
          amplitude: magnitude,
          phase: (i % 2) * Math.PI + index * 0.93 + (i >= 2 && i < 4 ? Math.PI : 0),
        })
    }
    person.traverse((child) => {
      if (!/^face-eye(?:-base)?-(left|right)(?:_\d+)?$/.test(child.name)) return
      const scale = child.scale.y
      action.push((t) => {
        const blink = Math.max(0, 1 - Math.abs(t - 0.82 - index * 0.069) / 0.098)
        child.scale.y = scale * (1 - 0.91 * blink)
      })
    })
  })
  if (id === 'P2-07') {
    const machine = scene.getObjectByName('grue-balayeuse-monumentale')
    if (machine) turn(machine, axisZ, { speed: 2.1, amplitude: 0.035 })
  }
  if (id === 'P3-05' && !tourOpening) {
    const monster = scene.getObjectByName('grafino-empilement-ferraille')
    if (monster) {
      for (const side of ['left', 'right']) {
        const claw = monster.getObjectByName('shoulder-' + side)
        if (claw)
          turn(claw, axisX, { speed: 3.8, amplitude: 0.29, phase: side === 'left' ? 0.16 : 1.04 })
      }
      const baseline = monster.position.clone()
      action.push((_, p) => {
        monster.position.copy(baseline)
        monster.position.z += p * 0.36
      })
    }
  }
  return action
}
