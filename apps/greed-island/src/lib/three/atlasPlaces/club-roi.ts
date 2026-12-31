import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number]

const ink = '#28333f'
const amber = '#e8b36c'
const ivory = '#f2e5cf'
const violet = '#756884'
const blue = '#7dabb6'

const glyphs = {
  '1': [
    [0, 0.75],
    [0.5, 1],
    [0.5, 0],
  ] as const,
  '2': [
    [0, 0.8],
    [0.25, 1],
    [0.75, 1],
    [1, 0.8],
    [1, 0.62],
    [0, 0],
    [1, 0],
  ] as const,
  '4': [
    [0.78, 0],
    [0.78, 1],
    [0, 0.35],
    [1, 0.35],
  ] as const,
  h: [
    [0, 1],
    [0, 0],
    [0, 0.52],
    [0.73, 0.52],
    [0.88, 0.4],
    [0.88, 0],
  ] as const,
}

function stroke(
  { box }: Kit,
  {
    color,
    from,
    to,
    z,
    width,
  }: { color: string; from: Point; to: Point; z: number; width: number },
) {
  const [x, y] = from
  const dx = to[0] - x
  const dy = to[1] - y
  const piece = box(color, [Math.hypot(dx, dy) + width, width, 0.033], [x + dx / 2, y + dy / 2, z])
  piece.rotation.z = Math.atan2(dy, dx)
}

function addCaption(kit: Kit, caption: readonly (keyof typeof glyphs)[]) {
  kit.box(ink, [1.32, 0.4, 0.16], [0, -1.32, 0.03])
  const size = 0.225
  const spacing = 0.303
  caption.forEach((character, index) => {
    const points = glyphs[character]
    const x = (index - (caption.length - 1) / 2) * spacing - size / 2
    for (let point = 1; point < points.length; point++) {
      const [x1, y1] = points[point - 1]
      const [x2, y2] = points[point]
      stroke(kit, {
        color: ivory,
        from: [x + x1 * size, -1.43 + y1 * size],
        to: [x + x2 * size, -1.43 + y2 * size],
        z: 0.12,
        width: 0.026,
      })
    }
  })
}

function addDial(kit: Kit, x: number, inside: boolean) {
  const dial = atlasKit()
  const { root, mesh, box, tube } = dial
  const rim = inside ? amber : blue
  root.name = inside ? 'Intérieur · 1 heure' : 'Extérieur · 24 heures'
  root.position.set(x, 1.79, 0.03)
  root.rotation.set(-0.15, 0.17, 0)
  kit.root.add(root)

  tube({ color: rim, top: 1.13, bottom: 1.13, height: 0.19, at: [0, 0, 0], sides: 64 }).rotation.x =
    Math.PI / 2
  tube({
    color: ink,
    top: 1.034,
    bottom: 1.034,
    height: 0.04,
    at: [0, 0, 0.1],
    sides: 64,
  }).rotation.x = Math.PI / 2
  if (inside) {
    const start = Math.PI / 3
    mesh('secteur d’une heure', () => new THREE.CircleGeometry(0.81, 24, start, Math.PI / 6), {
      color: violet,
      at: [0, 0, 0.125],
    })
    stroke(dial, { color: ivory, from: [0, 0], to: [0, 0.71], z: 0.15, width: 0.035 })
    stroke(dial, { color: amber, from: [0, 0], to: [0.39, 0.675], z: 0.16, width: 0.055 })
    tube({
      color: amber,
      top: 0.071,
      bottom: 0.071,
      height: 0.054,
      at: [0, 0, 0.163],
      sides: 20,
    }).rotation.x = Math.PI / 2
  } else {
    // Deux demi-cercles matérialisent le cycle de jour et de nuit.
    mesh('jour', () => new THREE.RingGeometry(0.64, 0.8, 48, 1, 0, Math.PI), {
      color: amber,
      at: [0, 0, 0.125],
    })
    mesh('nuit', () => new THREE.RingGeometry(0.64, 0.8, 48, 1, Math.PI, Math.PI), {
      color: blue,
      at: [0, 0, 0.125],
    })
    tube({
      color: amber,
      top: 0.139,
      bottom: 0.139,
      height: 0.023,
      at: [-0.22, 0.185, 0.15],
      sides: 32,
    }).rotation.x = Math.PI / 2
    for (let ray = 0; ray < 8; ray++) {
      const angle = (ray * Math.PI) / 4
      const dx = Math.cos(angle)
      const dy = Math.sin(angle)
      stroke(dial, {
        color: amber,
        from: [-0.22 + 0.195 * dx, 0.185 + 0.195 * dy],
        to: [-0.22 + 0.264 * dx, 0.185 + 0.264 * dy],
        z: 0.15,
        width: 0.025,
      })
    }
    tube({
      color: blue,
      top: 0.217,
      bottom: 0.217,
      height: 0.024,
      at: [0.23, -0.19, 0.151],
      sides: 32,
    }).rotation.x = Math.PI / 2
    tube({
      color: ink,
      top: 0.191,
      bottom: 0.191,
      height: 0.024,
      at: [0.33, -0.082, 0.168],
      sides: 32,
    }).rotation.x = Math.PI / 2
  }

  const graduations = inside ? 12 : 24
  for (let step = 0; step < graduations; step++) {
    const angle = (step * Math.PI * 2) / graduations
    const height = step % (graduations / 4) === 0 ? 0.125 : 0.076
    const marker = box(
      ivory,
      [0.031, height, 0.023],
      [0.925 * Math.sin(angle), 0.925 * Math.cos(angle), 0.135],
    )
    marker.rotation.z = -angle
  }
  addCaption(dial, inside ? ['1', 'h'] : ['2', '4', 'h'])
}

export function build(): THREE.Group {
  const kit = atlasKit()
  const { root, box, mesh } = kit
  root.name = 'Club du roi · schéma du temps intérieur et extérieur'
  box(ink, [6.8, 0.28, 2.85], [0, -0.14, 0])
  box('#6e5f7b', [3.3, 0.14, 2.72], [-1.69, 0.07, 0])
  box('#496872', [3.3, 0.14, 2.72], [1.69, 0.07, 0])
  box(ivory, [0.048, 0.04, 2.72], [0, 0.147, 0])

  // Ce cadre représente le seuil, sans proposer un plan ni une façade.
  for (const x of [-3.16, -0.24]) {
    box(violet, [0.18, 3.0, 0.22], [x, 1.64, -0.75])
  }
  box(violet, [3.1, 0.17, 0.22], [-1.7, 3.11, -0.75])
  mesh(
    'couronne',
    () =>
      new THREE.ShapeGeometry(
        new THREE.Shape()
          .moveTo(-0.265, 0)
          .lineTo(-0.35, 0.25)
          .lineTo(-0.14, 0.14)
          .lineTo(0, 0.35)
          .lineTo(0.14, 0.14)
          .lineTo(0.35, 0.25)
          .lineTo(0.265, 0)
          .closePath(),
      ),
    { color: amber, at: [-1.7, 3.15, -0.622] },
  )

  for (const x of [-1.7, 1.7]) {
    box(ink, [1.12, 0.14, 1.15], [x, 0.205, -0.31])
    box(ink, [0.28, 1.22, 0.38], [x, 0.85, -0.16])
  }
  addDial(kit, -1.7, true)
  addDial(kit, 1.7, false)

  for (const y of [1.69, 1.87]) {
    box(amber, [0.42, 0.084, 0.2], [0, y, 0.14])
  }
  return root
}
