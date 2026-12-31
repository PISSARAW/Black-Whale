import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function build(): THREE.Group {
  const { root, mesh, box, tube, ovoid } = atlasKit()
  root.name = 'Pièce du choix des trois cartes · coupe 2011'

  const wall = '#e2c9a1'
  const molding = '#bd9054'
  const gold = '#daa75b'
  const burgundy = '#743039'

  // La coupe conserve le mur derrière le lit et un retour, sans fixer le plan des accès.
  box('#422b31', [8.6, 0.3, 5.7], [0, -0.15, 0])
  box(burgundy, [8.6, 0.09, 5.7], [0, 0.045, 0])
  box('#46373a', [8.05, 0.026, 5.13], [0, 0.103, 0])

  function finishRoomShell() {
    for (let column = -8; column <= 8; column++) {
      box('#90714d', [0.019, 0.008, 5.13], [column * 0.47, 0.12, 0])
    }
    for (let row = -5; row <= 5; row++) {
      box('#90714d', [8.05, 0.008, 0.019], [0, 0.12, row * 0.47])
    }
    box(wall, [8.6, 3.48, 0.22], [0, 1.83, -2.74])
    box(wall, [0.22, 3.48, 2.45], [-4.19, 1.83, -1.42])
    for (const [y, height] of [
      [0.19, 0.15],
      [0.97, 0.09],
      [1.08, 0.033],
      [3.41, 0.072],
    ]) {
      box(molding, [8.39, height, 0.065], [0.1, y, -2.6])
      box(molding, [0.065, height, 2.45], [-4.06, y, -1.42])
    }
    for (const x of [-3.34, -1.68, -0.02, 1.64, 3.3]) {
      box(molding, [1.46, 0.59, 0.052], [x, 0.58, -2.601])
      box('#eccfa3', [1.36, 0.49, 0.035], [x, 0.58, -2.567])
      box('#d7b78d', [1.21, 0.34, 0.02], [x, 0.58, -2.54])
    }
    for (const z of [-2.03, -0.86]) {
      box(molding, [0.057, 0.59, 1.02], [-4.066, 0.58, z])
      box('#eccfa3', [0.035, 0.49, 0.92], [-4.026, 0.58, z])
      box('#d7b78d', [0.02, 0.34, 0.77], [-3.999, 0.58, z])
    }
  }
  finishRoomShell()

  const bedX = -2.24
  box(molding, [2.26, 2.15, 0.085], [bedX, 2.19, -2.575])
  box('#f0d7b2', [2.12, 2.01, 0.048], [bedX, 2.19, -2.522])
  box('#d6ae77', [1.9, 1.79, 0.025], [bedX, 2.19, -2.489])
  box(molding, [0.69, 0.69, 0.023], [bedX, 2.54, -2.46]).rotation.z = Math.PI / 4
  box('#edcc9d', [0.59, 0.59, 0.022], [bedX, 2.54, -2.44]).rotation.z = Math.PI / 4
  for (const dx of [-0.32, 0, 0.32]) {
    ovoid(molding, [0.07, 0.16, 0.027], { at: [bedX + dx, 2.54, -2.41] })
  }

  for (const x of [-3.65, -0.83]) {
    box('#5a202f', [0.64, 2.75, 0.105], [x, 1.83, -2.5])
    for (const [index, dx] of [-0.27, -0.14, 0, 0.14, 0.27].entries()) {
      const fold = tube({
        color: index % 2 ? '#9a3946' : burgundy,
        top: 0.09,
        bottom: 0.11,
        height: 2.75,
        at: [x + dx, 1.83, -2.44],
      })
      fold.scale.z = index % 2 ? 1.17 : 0.87
    }
    box('#58222c', [0.7, 0.05, 0.16], [x, 0.46, -2.4])
  }
  box('#592532', [3.53, 0.22, 0.26], [bedX, 3.25, -2.48])

  box('#775130', [2.27, 0.31, 3.12], [bedX, 0.31, -0.78])
  box('#f3d9ac', [2.23, 0.22, 3.0], [bedX, 0.55, -0.77])

  const footZ = 0.84
  function furnishBed() {
    box('#d5a250', [2.28, 0.078, 2.22], [bedX, 0.674, -0.36])
    for (const dx of [-1.12, 1.12]) {
      box('#b7803f', [0.073, 0.25, 2.21], [bedX + dx, 0.55, -0.36])
    }
    for (const z of [-1.26, -0.91, -0.56, -0.21, 0.14, 0.49]) {
      box('#efc47c', [2.26, 0.014, 0.085], [bedX, 0.719, z])
      for (const dx of [-1.16, 1.16]) {
        box(gold, [0.012, 0.224, 0.085], [bedX + dx, 0.55, z])
      }
    }
    for (const x of [bedX - 0.51, bedX + 0.51]) {
      ovoid('#f1d8ae', [0.45, 0.11, 0.27], { at: [x, 0.717, -1.91] })
    }
    box('#895832', [2.33, 1.18, 0.13], [bedX, 0.71, -2.28])
    box('#c79049', [2.13, 0.59, 0.078], [bedX, 0.96, -2.197])
    box(gold, [2.39, 0.09, 0.17], [bedX, 1.3, -2.27])
    for (const dx of [-1.04, 1.04]) {
      tube({
        color: molding,
        top: 0.063,
        bottom: 0.08,
        height: 0.65,
        at: [bedX + dx, 0.44, footZ],
        sides: 12,
      })
      ovoid(gold, [0.1, 0.11, 0.1], { at: [bedX + dx, 0.79, footZ] })
    }
  }
  furnishBed()
  mesh(
    'courbe du pied de lit',
    () => {
      const rail = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-1.04, 0.69, 0),
        new THREE.Vector3(0, 1.13, 0),
        new THREE.Vector3(1.04, 0.69, 0),
      )
      return new THREE.TubeGeometry(rail, 20, 0.048, 8, false)
    },
    { color: gold, at: [bedX, 0, footZ] },
  )

  // Les cartes et gobelets dessinent les trois places assises sur le dégagement.
  const caseX = 1.53
  const caseZ = 0.48
  const blue = '#396991'
  const lining = '#202d47'
  box(blue, [1.25, 0.09, 0.67], [caseX, 0.169, caseZ])

  function arrangeCardCase() {
    for (const dz of [-0.31, 0.31]) {
      box('#608eb1', [1.25, 0.09, 0.048], [caseX, 0.253, caseZ + dz])
    }
    for (const dx of [-0.6, -0.2, 0.2, 0.6]) {
      box('#608eb1', [0.048, 0.093, 0.57], [caseX + dx, 0.253, caseZ])
    }
    for (const dx of [-0.4, 0, 0.4]) {
      box(lining, [0.344, 0.025, 0.56], [caseX + dx, 0.217, caseZ])
    }
  }
  arrangeCardCase()
  const lid = atlasKit()
  lid.box(blue, [1.25, 0.64, 0.076], [0, 0.32, 0])
  lid.box('#284566', [1.13, 0.52, 0.024], [0, 0.32, 0.052])
  lid.root.position.set(caseX, 0.274, caseZ - 0.31)
  lid.root.rotation.x = -0.25
  root.add(lid.root)
  box(gold, [0.13, 0.064, 0.029], [caseX, 0.244, caseZ + 0.347])

  for (const [x, z, angle, tint] of [
    [0.65, 1.22, 0.26, '#516f9a'],
    [0.84, 1.31, -0.24, '#715286'],
    [1.62, 1.69, -0.16, '#6d8259'],
    [2.6, 0.88, 0.28, '#8e5446'],
    [2.77, 0.79, 0.6, '#526d8f'],
  ] as const) {
    box('#f3dfb2', [0.185, 0.022, 0.27], [x, 0.135, z]).rotation.y = angle
    box(tint, [0.147, 0.009, 0.226], [x, 0.147, z]).rotation.y = angle
    box('#dac6a0', [0.06, 0.008, 0.06], [x, 0.154, z]).rotation.y = angle + Math.PI / 4
  }
  for (const [x, z] of [
    [0.33, 0.98],
    [1.92, 1.96],
    [2.98, 0.39],
  ]) {
    tube({ color: '#d0a479', top: 0.084, bottom: 0.064, height: 0.2, at: [x, 0.223, z], sides: 14 })
    tube({
      color: '#f0c897',
      top: 0.089,
      bottom: 0.088,
      height: 0.023,
      at: [x, 0.326, z],
      sides: 14,
    })
    tube({
      color: '#793d38',
      top: 0.071,
      bottom: 0.071,
      height: 0.009,
      at: [x, 0.339, z],
      sides: 14,
    })
  }

  return root
}
