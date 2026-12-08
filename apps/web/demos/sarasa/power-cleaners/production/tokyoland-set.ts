import * as T from 'three'
import { box, cable, group, mesh, oval, tube } from '../models/geometry'

const cream = 0xffe6bc
const teal = 0x417c7d
const rose = 0xbf5356

function lettering(parent: T.Object3D) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#284558'
  ink.fillRect(0, 0, canvas.width, canvas.height)
  ink.strokeStyle = '#ffce86'
  ink.lineWidth = 9
  ink.strokeRect(21, 21, 982, 214)
  ink.fillStyle = '#ffeac5'
  ink.textAlign = 'center'
  ink.textBaseline = 'middle'
  ink.font = '900 127px sans-serif'
  ink.fillText('TOKYOLAND', 512, 132, 860)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const sign = new T.Mesh(new T.PlaneGeometry(3.35, 0.84), new T.MeshBasicMaterial({ map }))
  sign.position.set(0, 3.04, 0.16)
  parent.add(sign)
}

function entrance(scene: T.Scene) {
  const gate = group('façade à damier', scene, [0.8, 0, -2.95])
  box(gate, 'auvent', { size: [6.8, 0.26, 0.96], at: [0, 2.62, 0], color: rose })
  box(gate, 'fronton', { size: [6.5, 0.97, 0.35], at: [0, 3.05, -0.1], color: cream })
  lettering(gate)
  for (const x of [-3.14, -1.12, 1.12, 3.14]) {
    box(gate, 'pilier', { size: [0.25, 2.52, 0.45], at: [x, 1.26, -0.09], color: teal })
    box(gate, 'socle', { size: [0.38, 0.18, 0.55], at: [x, 0.09, -0.09], color: cream })
  }
  for (let column = 0; column < 16; column++) {
    for (let row = 0; row < 2; row++) {
      const color = (column + row) % 2 ? 0x293d53 : cream
      box(gate, 'carreau du damier', {
        size: [0.4, 0.27, 0.045],
        at: [-3 + column * 0.4, 2.37 - row * 0.27, 0.16],
        color,
      })
    }
  }
  for (const x of [-2.1, 2.12]) {
    box(gate, 'guichet', { size: [1.5, 1.45, 0.63], at: [x, 0.72, -0.75], color: 0xacceba })
    box(gate, 'vitre du guichet', {
      size: [1.27, 0.56, 0.035],
      at: [x, 1.05, -0.41],
      color: 0x426474,
    })
    box(gate, 'comptoir', { size: [1.55, 0.08, 0.27], at: [x, 0.72, -0.32], color: cream })
  }
}

function wheel(scene: T.Scene) {
  const at: [number, number, number] = [-8.35, 4.65, -12.8]
  const hub = group('grande roue', scene, at)
  const turning = group('roue', hub)
  mesh(turning, 'jante', { geometry: new T.TorusGeometry(3.26, 0.05, 8, 80), color: cream })
  mesh(turning, 'jante intérieure', {
    geometry: new T.TorusGeometry(3.02, 0.04, 8, 80),
    color: rose,
  })
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5
    const x = 3.2 * Math.cos(angle)
    const y = 3.2 * Math.sin(angle)
    tube(turning, 'rayon', {
      a: [0, 0, 0],
      b: [x, y, 0],
      ra: 0.024,
      rb: 0.024,
      color: cream,
      sides: 6,
    })
    box(turning, 'nacelle', {
      size: [0.45, 0.32, 0.3],
      at: [x, y, 0.1],
      color: i % 2 ? rose : teal,
    })
  }
  tube(hub, 'jambe de roue', {
    a: [-1.6, -4.65, 0.04],
    b: [0, 0, 0.04],
    ra: 0.1,
    rb: 0.06,
    color: teal,
  })
  tube(hub, 'jambe de roue', {
    a: [1.6, -4.65, 0.04],
    b: [0, 0, 0.04],
    ra: 0.1,
    rb: 0.06,
    color: teal,
  })
  return turning
}

function queues(scene: T.Scene) {
  for (const x of [-3.4, -2.0, 2.64, 4.04]) {
    for (let i = 0; i < 5; i++) {
      const z = -2.28 + i * 0.75
      tube(scene, 'potelet de file', {
        a: [x, 0.05, z],
        b: [x, 0.76, z],
        ra: 0.023,
        rb: 0.017,
        color: teal,
        sides: 8,
      })
      oval(scene, 'bouton du potelet', {
        radii: [0.055, 0.049, 0.055],
        at: [x, 0.76, z],
        color: cream,
      })
      if (i < 4)
        cable(scene, 'cordon de file', {
          points: [
            [x, 0.71, z],
            [x, 0.62, z + 0.375],
            [x, 0.71, z + 0.75],
          ],
          radius: 0.017,
          color: rose,
        })
    }
  }
}

export function makePark(scene: T.Scene) {
  scene.background = new T.Color(0xa6c8cb)
  scene.fog = new T.Fog(0xc3d1c5, 10, 40)
  const ground = mesh(scene, 'allée du parc', {
    geometry: new T.PlaneGeometry(150, 100),
    color: 0xcfaa91,
  })
  ground.rotation.x = -Math.PI / 2
  for (let i = -10; i <= 10; i++) {
    box(scene, 'joint du pavage', {
      size: [0.012, 0.003, 24],
      at: [i * 0.89, 0.002, 0],
      color: 0xb99c86,
    })
    box(scene, 'joint du pavage', {
      size: [24, 0.003, 0.012],
      at: [0, 0.002, i * 0.89],
      color: 0xb99c86,
    })
  }
  entrance(scene)
  queues(scene)
  for (const [x, z] of [
    [-5.8, -3.1],
    [6.7, -2.8],
    [-7.3, -6.5],
    [8, -7.5],
  ]) {
    tube(scene, 'tronc', {
      a: [x, 0, z],
      b: [x, 2.15, z],
      ra: 0.15,
      rb: 0.09,
      color: 0x8e6856,
      sides: 9,
    })
    oval(scene, 'houppier', { radii: [1.18, 1.38, 1.1], at: [x, 2.55, z], color: 0x779076 })
    oval(scene, 'feuillage clair', {
      radii: [0.85, 0.75, 0.75],
      at: [x - 0.52, 2.54, z + 0.35],
      color: 0x8a9e77,
    })
  }
  const sun = new T.DirectionalLight(0xffe6c6, 2.6)
  sun.position.set(-4, 7, 5)
  const rim = new T.DirectionalLight(0xffdca2, 1.25)
  rim.position.set(1, 5, -4)
  scene.add(sun, rim, new T.HemisphereLight(0xe4f6ff, 0x8f6157, 1.7))
  const turning = wheel(scene)
  return (time: number) => {
    turning.rotation.z = -0.13 - time * 0.034
  }
}
