import * as THREE from 'three'
import { coastlines, atlasHeight, atlasWidth } from '@black-whale/island-kit/geography'
import { cities } from '../cards/locations'
import type { FieldProp } from '../cards/effects/state'
import { part } from './cardMesh'

const blue = 0x60b5b4
const cream = 0xe9ddd1
const oak = 0x967446

export function basin(root: THREE.Group, prop: FieldProp) {
  part(root, new THREE.CylinderGeometry(0.77, 0.65, 0.28, 24), { color: oak, at: [0, 0.14, 0] })
  part(root, new THREE.CylinderGeometry(0.67, 0.67, 0.02, 24), { color: blue, at: [0, 0.289, 0] })
  if (prop.display === 'produced') {
    for (let index = 0; index < 17; index++) {
      const turn = index * 2.4
      part(root, new THREE.OctahedronGeometry(0.045 + (index % 4) * 0.014), {
        color: 0xf0cb66,
        at: [Math.sin(turn) * 0.48, 0.32, Math.cos(turn) * 0.46],
      })
    }
  }
  for (const radius of [0.26, 0.42, 0.58]) {
    const ripple = part(root, new THREE.TorusGeometry(radius, 0.012, 5, 28), {
      color: 0xc3eeec,
      at: [0, 0.303, 0],
      glow: true,
    })
    ripple.rotation.x = Math.PI / 2
    ripple.name = 'ripple'
  }
}

export function fish(root: THREE.Group) {
  for (const [index, color] of [0xdc9b57, 0x82bd9d, 0xa59cca].entries()) {
    const swimmer = new THREE.Group()
    swimmer.name = 'fish'
    swimmer.position.set(-0.31 + index * 0.34, 0.33 + index * 0.12, 0.02 * index)
    part(swimmer, new THREE.SphereGeometry(0.19, 13, 9), { color, at: [0.11, 0, 0] }).scale.set(
      1.43,
      0.59,
      0.59,
    )
    part(swimmer, new THREE.ConeGeometry(0.14, 0.24, 3), { color, at: [-0.16, 0, 0] }).rotation.z =
      -Math.PI / 2
    root.add(swimmer)
  }
}

export function harvest(root: THREE.Group, prop: FieldProp) {
  part(root, new THREE.CylinderGeometry(0.47, 0.35, 0.21, 14), { color: oak, at: [0, 0.11, 0] })
  if (prop.display === 'busy') return
  for (const [n, color] of [0xc75245, 0xe7a652, 0x98556e, 0xca6249, 0xa6ad56].entries()) {
    part(root, new THREE.SphereGeometry(0.13, 9, 7), {
      color,
      at: [Math.sin(n * 2.4) * 0.26, 0.22, Math.cos(n * 2.4) * 0.26],
    })
  }
}

export function altar(root: THREE.Group) {
  part(root, new THREE.CylinderGeometry(0.39, 0.49, 0.16, 9), { color: cream, at: [0, 0.08, 0] })
  const crystal = part(root, new THREE.OctahedronGeometry(0.33), {
    color: 0xffe6aa,
    at: [0, 0.52, 0],
    glow: true,
  })
  crystal.name = 'gem'
}

export function cauldron(root: THREE.Group, complete: boolean) {
  part(root, new THREE.CylinderGeometry(0.34, 0.26, 0.27, 16), {
    color: 0x887f7d,
    at: [0, 0.17, 0],
  })
  part(root, new THREE.CylinderGeometry(0.29, 0.29, 0.028, 16), {
    color: complete ? 0xeeeeee : 0x745741,
    at: [0, 0.311, 0],
  })
  if (complete) {
    for (const x of [-0.2, 0, 0.17])
      part(root, new THREE.IcosahedronGeometry(0.13, 0), {
        color: 0xc6e2eb,
        at: [x, 0.39, 0.02],
      })
  }
}

export function scale(root: THREE.Group, prop: FieldProp) {
  const brass = 0xb38b42
  part(root, new THREE.CylinderGeometry(0.35, 0.44, 0.13, 16), { color: oak, at: [0, 0.068, 0] })
  part(root, new THREE.CylinderGeometry(0.046, 0.07, 0.72, 10), { color: brass, at: [0, 0.4, 0] })
  const beam = new THREE.Group()
  beam.position.y = 0.77
  beam.rotation.z = prop.display === 'gauche' ? 0.24 : prop.display === 'droite' ? -0.24 : 0
  part(beam, new THREE.BoxGeometry(1.09, 0.047, 0.075), { color: brass, at: [0, 0, 0] })
  for (const x of [-0.48, 0.48]) {
    part(beam, new THREE.CylinderGeometry(0.019, 0.019, 0.33, 6), {
      color: brass,
      at: [x, -0.165, 0],
    })
    part(beam, new THREE.CylinderGeometry(0.22, 0.14, 0.045, 16), {
      color: brass,
      at: [x, -0.34, 0],
    })
  }
  root.add(beam)
}

function lines(text: string, context: CanvasRenderingContext2D) {
  const result: string[] = []
  let current = ''
  for (const word of text.split(/\s+/)) {
    const next = current ? `${current} ${word}` : word
    if (context.measureText(next).width > 452 && current) {
      result.push(current)
      current = word
    } else current = next
  }
  if (current) result.push(current)
  return result.slice(0, 5)
}

function drawMap(ctx: CanvasRenderingContext2D, prop: FieldProp) {
  ctx.save()
  ctx.translate(155, 15)
  ctx.scale(0.24, 0.24)
  ctx.fillStyle = '#c9d3a6'
  ctx.strokeStyle = '#56716a'
  ctx.lineWidth = 5
  for (const ring of coastlines) {
    ctx.beginPath()
    ring.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
  const labels = new Set(prop.inscription?.split('|') ?? [])
  for (const city of cities.filter(({ id }) => labels.has(id))) {
    const x = 155 + (city.point.x / (atlasWidth * 0.4)) * atlasWidth * 0.24
    const y = 15 + (city.point.y / (atlasHeight * 0.6)) * atlasHeight * 0.24
    ctx.beginPath()
    ctx.arc(x, y, 3.2, 0, 2 * Math.PI)
    ctx.fillStyle = '#904b39'
    ctx.fill()
    ctx.font = 'bold 12px Georgia'
    ctx.fillStyle = '#344b42'
    ctx.fillText(city.name, x + 6, y + 4)
  }
}

export function inscription(root: THREE.Group, prop: FieldProp) {
  if (typeof document === 'undefined' || prop.inscription === undefined) return
  const chart = prop.id === '100' || prop.id === '101'
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = chart ? 288 : 216
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#f2e5c4'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#96784a'
  ctx.lineWidth = 5
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16)
  if (chart) drawMap(ctx, prop)
  else {
    ctx.font = '22px Georgia'
    ctx.fillStyle = '#2c463d'
    lines(prop.inscription, ctx).forEach((line, index) => ctx.fillText(line, 24, 49 + index * 30))
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(chart ? 1.65 : 1.55, chart ? 0.92 : 0.65),
    new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }),
  )
  mesh.name = 'inscription'
  mesh.position.set(0, 1.1, 0.13)
  root.add(mesh)
}
