import { expect, it } from 'vitest'
import * as THREE from 'three'
import appearance from '../../../../../data/characters/appearance.json'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'

const glow = (color: number, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })

function person(identity: string): HumanLook {
  return {
    id: identity,
    kind: 'avatar',
    spaceId: 'room',
    tierId: 'tier-1',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xffffff,
    stage: 0,
    hidden: false,
    human: { role: 'witness', identity, pose: 'idle', aura: 'none' },
  }
}

function checkJaw(root: THREE.Object3D, id: string) {
  const skull =
    root.getObjectByName('manga-face') ??
    root.getObjectByName('kurapika-face') ??
    root.getObjectByName('franklin-square-jaw') ??
    root.getObjectByName('human-face')!
  const skin = skull.children[1] as THREE.Mesh
  const head = skull.parent!
  const neck =
    root.getObjectByName('manga-neck') ??
    root.getObjectByName('kurapika-neck') ??
    root.getObjectByName('human-neck')!
  root.updateMatrixWorld(true)
  skin.geometry.computeBoundingBox()
  const y = skin.geometry.boundingBox!.min.y * 0.82
  const origin = skin.localToWorld(new THREE.Vector3(0, y, 1))
  const direction = skin
    .localToWorld(new THREE.Vector3(0, y, 0))
    .sub(origin)
    .normalize()
  const ray = new THREE.Raycaster(origin, direction)
  const chin = head.worldToLocal(ray.intersectObject(skin, false)[0].point)
  for (const yaw of [-0.32, 0, 0.32]) {
    head.rotation.set(0.24, yaw, 0, 'YXZ')
    root.updateMatrixWorld(true)
    ray.ray.origin.copy(head.localToWorld(chin.clone())).z += 1
    ray.ray.direction.set(0, 0, -1)
    const hit = ray.intersectObject(neck, false)[0]
    expect(hit?.distance ?? Infinity, id).toBeGreaterThan(1)
  }
}

function checkMouth(root: THREE.Object3D, id: string) {
  const mouth = root.getObjectByName('face-mouth') as THREE.Mesh
  const lines = root.getObjectByName('clash-face-contours') as THREE.Mesh | undefined
  if (lines) {
    const points = lines.geometry.getAttribute('position')
    const lips = new THREE.Box3(
      new THREE.Vector3(-0.04, -0.15, 0.08),
      new THREE.Vector3(0.04, -0.075, 0.22),
    )
    const point = new THREE.Vector3()
    for (let i = 0; i < points.count; i++) {
      if (lips.containsPoint(point.fromBufferAttribute(points, i).applyMatrix4(lines.matrix)))
        throw new Error(`${id} has a fixed stroke across the speaking mouth`)
    }
  }
  if (!mouth.visible || mouth.userData.expressionTeeth) return
  if (['feitan-portor', 'bonolenov-ndongo', 'melody', 'illumi'].includes(id)) return
  expect(mouth.morphTargetDictionary, id).toEqual({ jawOpen: 0, pain: 1, smile: 2 })
}

it('keeps the jaw and speaking lips clear across the cast, including three-quarter nods', () => {
  for (const identity of [
    ...appearance.declared.map(({ id }) => id),
    'gon-freecss',
    'anonymous-witness',
  ]) {
    const { root } = buildHumanFigure({ THREE, glow, seen: person(identity) })
    checkJaw(root, identity)
    checkMouth(root, identity)
  }
}, 30000)
