import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function build(): THREE.Group {
  const { root, mesh, box, tube } = atlasKit()
  root.name = 'École de langues express · maquette conceptuelle'

  const ink = '#253b42'
  const teal = '#487974'
  const wood = '#c39362'
  const paper = '#f4e5c4'
  const amber = '#e49b45'

  // La coupe ouverte sert de support aux deux repères de la carte.
  box(ink, [6.3, 0.26, 4.1], [0, -0.13, 0])
  box('#c1b6a3', [6.3, 0.08, 4.1], [0, 0.04, 0])
  box('#ddd5be', [6.3, 2.45, 0.16], [0, 1.305, -1.97])
  box('#ddd5be', [0.16, 2.45, 1.15], [-3.07, 1.305, -1.315])
  box(teal, [6.16, 0.36, 0.035], [0.07, 0.26, -1.878])
  box(teal, [0.035, 0.36, 1.13], [-2.982, 0.26, -1.315])

  const deskX = -1.27
  box(wood, [2.4, 0.13, 1.2], [deskX, 0.99, -0.61])
  for (const x of [deskX - 0.99, deskX + 0.99]) {
    for (const z of [-1.06, -0.16]) {
      box(ink, [0.11, 0.845, 0.11], [x, 0.5025, z])
    }
  }
  box(ink, [2.09, 0.14, 0.1], [deskX, 0.86, -1.06])

  // Le cahier ouvert et ses lignes figurent le temps d’étude.
  box(teal, [1.18, 0.038, 0.76], [deskX, 1.074, -0.57])
  for (const side of [-1, 1]) {
    const pageX = deskX + side * 0.283
    box(paper, [0.55, 0.038, 0.72], [pageX, 1.108, -0.57])
    box(teal, [0.29, 0.008, 0.032], [pageX, 1.131, -0.795])
    for (const z of [-0.672, -0.56, -0.448]) {
      box('#9e9584', [0.36, 0.008, 0.018], [pageX, 1.131, z])
    }
  }
  box(amber, [0.045, 0.034, 0.42], [deskX + 0.82, 1.072, -0.45]).rotation.y = -0.25

  box(teal, [0.66, 0.13, 0.66], [deskX, 0.56, 0.77])
  for (const x of [deskX - 0.24, deskX + 0.24]) {
    box(ink, [0.085, 0.415, 0.085], [x, 0.2875, 0.52])
    box(ink, [0.085, 0.96, 0.085], [x, 0.56, 1.02])
  }
  box(teal, [0.66, 0.24, 0.095], [deskX, 0.98, 1.02])

  // Le secteur coloré figure la durée disponible sur le minuteur dédié.
  const timerX = 1.42
  const dialY = 1.55
  box(teal, [1.52, 0.14, 1.13], [timerX, 0.15, -0.53])
  box(ink, [1.04, 0.59, 0.74], [timerX, 0.515, -0.61])
  box(wood, [1.39, 0.12, 0.89], [timerX, 0.87, -0.61])
  tube({
    color: amber,
    top: 0.16,
    bottom: 0.16,
    height: 0.14,
    at: [timerX, 2.25, -0.62],
    sides: 20,
  })
  tube({
    color: teal,
    top: 0.67,
    bottom: 0.67,
    height: 0.45,
    at: [timerX, dialY, -0.62],
    sides: 40,
  }).rotation.x = Math.PI / 2
  tube({
    color: ink,
    top: 0.59,
    bottom: 0.59,
    height: 0.065,
    at: [timerX, dialY, -0.38],
    sides: 40,
  }).rotation.x = Math.PI / 2
  tube({
    color: paper,
    top: 0.53,
    bottom: 0.53,
    height: 0.022,
    at: [timerX, dialY, -0.337],
    sides: 40,
  }).rotation.x = Math.PI / 2
  mesh(
    'secteur du minuteur',
    () => new THREE.RingGeometry(0.315, 0.45, 24, 1, Math.PI / 2, Math.PI * 0.66),
    { color: amber, at: [timerX, dialY, -0.323] },
  )
  for (let mark = 0; mark < 12; mark += 1) {
    const angle = (mark * Math.PI) / 6
    box(
      ink,
      [0.024, 0.065, 0.018],
      [timerX + Math.sin(angle) * 0.483, dialY + Math.cos(angle) * 0.483, -0.313],
    ).rotation.z = -angle
  }
  box(ink, [0.049, 0.31, 0.028], [timerX - 0.125, dialY - 0.069, -0.307]).rotation.z = -Math.PI / 3
  tube({
    color: ink,
    top: 0.067,
    bottom: 0.067,
    height: 0.032,
    at: [timerX, dialY, -0.296],
    sides: 18,
  }).rotation.x = Math.PI / 2

  return root
}
