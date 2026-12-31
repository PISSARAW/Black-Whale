import * as T from 'three'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { box, child, flat, interior, pointLight, receiveLight, stage } from './stage'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import { curtainHair, hideEarrings, reachChild } from './childhood-kurta'

function graffinoProjection() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const ink = canvas.getContext('2d')!
  ink.translate(256, 150)
  ink.fillStyle = '#1c202b'
  ink.beginPath()
  ink.moveTo(-143, 28)
  ink.lineTo(-103, -8)
  ink.lineTo(-105, -64)
  ink.quadraticCurveTo(-75, -121, 0, -123)
  ink.quadraticCurveTo(100, -118, 102, -69)
  ink.lineTo(112, -15)
  ink.lineTo(167, 30)
  ink.lineTo(155, 95)
  ink.lineTo(106, 57)
  ink.quadraticCurveTo(48, 192, 0, 164)
  ink.quadraticCurveTo(-62, 177, -106, 64)
  ink.lineTo(-163, 109)
  ink.closePath()
  ink.fill()
  ink.strokeStyle = '#d2a96e'
  ink.lineWidth = 6
  ink.beginPath()
  ink.ellipse(0, -56, 32, 20, 0, 0, Math.PI * 2)
  ink.moveTo(-64, 11)
  ink.quadraticCurveTo(0, 45, 70, 4)
  ink.stroke()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.Mesh(
    new T.PlaneGeometry(0.88, 0.66),
    new T.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false }),
  )
}

export function meteorPerformance() {
  const scene = interior({ color: 0xefb877, darkness: 0.29 })
  scene.background = new T.Color(0x221b1d)
  const model = child(scene, 'chrollo-lucilfer')
  model.root.traverse((part) => {
    if (
      part.name === 'chrollo-high-collar' ||
      /^chrollo-coat-cross|chrollo-sleeve-crosses/.test(part.name)
    )
      part.visible = false
    if (part instanceof T.Mesh && part.material instanceof T.MeshBasicMaterial) {
      if ([0x766957, 0xcfbfa3, 0x83745e].includes(part.material.color.getHex())) {
        part.material = flat(0xc3b29c)
      }
    }
  })
  const fabric = new T.MeshLambertMaterial({ color: 0xc3b29c })
  for (const [index, arm] of model.rig.arms.entries()) {
    const elbow = arm.getObjectByName(index === 0 ? 'elbow-left' : 'elbow-right')!
    for (const part of arm.children) part.visible = part === elbow
    const sleeve = new T.Mesh(
      new T.LatheGeometry(
        [
          [0, -0.307],
          [0.063, -0.292],
          [0.078, -0.16],
          [0.075, -0.029],
          [0.051, 0.028],
          [0, 0.051],
        ].map(([r, y]) => new T.Vector2(r, y)),
        24,
      ),
      fabric,
    )
    arm.add(sleeve)
  }
  curtainHair(model.head, true)
  hideEarrings(model.head)
  const face = createExpressionFace({
    THREE: T,
    head: model.head,
    mouth: model.head.getObjectByName('face-mouth') as T.Mesh,
    skin: 0xcaa88d,
  })
  receiveLight(model.root)
  const y = model.head.getWorldPosition(new T.Vector3()).y
  scene.add(box([3.95, 2.22, 0.046], [0, 0.99, -0.72], 0x8c6b59))
  const projection = graffinoProjection()
  projection.position.set(0.39, y + 0.062, -0.684)
  scene.add(projection)
  const microphone = new T.Group()
  const capsule = new T.Mesh(new T.SphereGeometry(0.021, 16, 12), flat(0x665c56))
  capsule.scale.y = 0.79
  capsule.position.y = 0.049
  const grip = new T.Mesh(new T.CylinderGeometry(0.012, 0.009, 0.08, 14), flat(0x292527))
  grip.position.y = 0.008
  microphone.add(grip, capsule)
  scene.add(microphone)
  pointLight(scene, { color: 0xffd49d, power: 4.1, at: [-0.33, y + 0.22, 0.53] })
  const contact = new T.Vector3()
  return stage(
    scene,
    {
      camera: [0.065, y + 0.042, 0.97],
      target: [0.048, y - 0.067, 0.04],
      lens: 33,
      move: [-0.064, 0.012, -0.08],
    },
    (t) => {
      model.update(t)
      const cry = T.MathUtils.smoothstep(t, 0.1, 0.37)
      model.head.rotation.set(-0.045 + 0.14 * cry, 0.02, -0.045 * (1 - cry))
      model.root.rotation.y = -0.08 + 0.08 * cry
      drawExpressionFace(
        face,
        {
          ...EXPRESSION_REST,
          eye: 0.83 + 0.66 * cry,
          brow: -0.22 * cry,
          jaw: 0.16 + 0.95 * cry,
          smile: 0.24 + 0.37 * cry,
          mouthWidth: 0.34 * cry,
          effort: 0.16 * cry,
        },
        t,
      )
      contact.set(0.027, y - 0.165 + 0.025 * cry, 0.132 + 0.025 * cry)
      microphone.position.copy(reachChild(model, 'left', { target: contact, pose: 'fist' }))
      microphone.position.z += 0.021
      microphone.rotation.z = -0.12
      contact.set(-0.096, y - 0.244 + 0.068 * cry, 0.148)
      reachChild(model, 'right', { target: contact, pose: 'guard' })
      projection.material.opacity = 0.07 + 0.81 * cry
    },
  )
}

export function adolescentChrollo() {
  const scene = interior({ color: 0xb6afb5, darkness: 0.24 })
  scene.background = new T.Color(0x211d22)
  const model = filmActor('chrollo-lucilfer', scene, { room: 'meteor-city-founding' })
  for (const name of [
    'chrollo-white-headband',
    'signature-forehead-cross',
    'chrollo-high-collar',
  ]) {
    const part = model.root.getObjectByName(name)
    if (part) part.visible = false
  }
  curtainHair(model.rig.head, false)
  hideEarrings(model.rig.head)
  receiveLight(model.root)
  model.play(0)
  const position = model.rig.head.getWorldPosition(new T.Vector3())
  scene.add(
    box([0.043, 2.42, 0.09], [-0.48, 1.09, -0.27], 0x3f343d),
    box([0.043, 2.42, 0.09], [0.49, 1.09, -0.27], 0x3f343d),
  )
  return stage(
    scene,
    { camera: [0, position.y, 0.94], target: [0, position.y - 0.032, 0], lens: 26 },
    (t) => model.face(t, { eye: 0.75, brow: 0.08, mouthPress: 0.32 }),
  )
}

export function scrapTimber(scene: T.Scene) {
  const tones = [0x5d4b42, 0x867261, 0x726053, 0x59483f]
  const floor = box([12, 0.09, 12], [0, -0.056, -2.7], 0x382e2c)
  floor.material.roughness = 0.97
  scene.add(floor)
  for (let i = 0; i < 10; i++) {
    const debris = box(
      [0.83 + (i % 3) * 0.32, 1.14 + (i % 5) * 0.27, 0.23],
      [-5.5 + 1.19 * i, 0.46 + 0.18 * Math.sin(i), -4.59 - 0.46 * Math.cos(i)],
      i % 2 ? 0x50443e : 0x413b38,
    )
    debris.rotation.z = Math.sin(i * 3.9) * 0.23
    debris.material.roughness = 0.93
    scene.add(debris)
  }
  for (let i = 0; i < 38; i++) {
    const far = i < 22
    const slab = box(
      far ? [0.35 + (i % 5) * 0.24, 1 + (i % 6) * 0.28, 0.12] : [0.29, 0.076, 0.47 + (i % 4) * 0.4],
      [
        far ? (i % 2 ? 1 : -1) * (0.25 + (i % 11) * 0.35) : Math.sin(i * 18.7) * 3.85,
        far ? 0.6 + (i % 7) * 0.19 : -0.035,
        far ? -2.44 - (i % 5) * 0.21 : 0.9 - (i % 9) * 0.28,
      ],
      tones[i % tones.length],
    )
    slab.rotation.set(
      far ? 0.26 * Math.sin(i) : 0.07 * Math.cos(i * 1.2),
      0.6 * Math.cos(i),
      far ? 0.59 * Math.sin(i * 7.2) : 0.04 * Math.sin(i),
    )
    slab.material.roughness = far ? 0.9 : 0.97
    if (far && i % 3 === 0) {
      const scuff = box([0.025, 0.59, 0.002], [0.091, 0.1, 0.061], 0x856a50)
      scuff.rotation.z = 0.13
      slab.add(scuff)
    }
    scene.add(slab)
  }
}
