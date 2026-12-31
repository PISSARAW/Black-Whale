import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function build(): THREE.Group {
  const { root, box } = atlasKit()
  root.name = 'Restaurant virtuel · déroulement du service'

  const base = '#273c3e'
  const floor = '#a8aca0'
  const porcelain = '#e0dbc9'
  const cyan = '#50c7cc'
  const lightCyan = '#a5e8e4'
  const amber = '#e8a34c'

  box(base, [7.2, 0.26, 3.58], [0, -0.13, 0])
  box(floor, [7.08, 0.09, 3.46], [0, 0.045, 0])
  box('#697c79', [6.82, 0.014, 0.028], [0, 0.098, 1.49])

  // Les chevrons lient les trois temps sur le socle de la maquette.
  for (const x of [-1.52, -1.32, 1.32, 1.52]) {
    for (const side of [-1, 1]) {
      box('#4f6664', [0.19, 0.014, 0.032], [x, 0.106, 0.18 + side * 0.06]).rotation.y =
        (side * Math.PI) / 4
    }
  }

  const order = atlasKit()
  order.root.name = 'Commande · menu schématique'
  order.root.position.set(-2.39, 0.09, 0.03)
  root.add(order.root)
  order.box('#687975', [1.49, 0.14, 1.52], [0, 0.07, 0])
  order.box(base, [0.95, 0.48, 0.87], [0, 0.38, 0])
  order.box('#b69978', [1.36, 0.11, 1.22], [0, 0.675, 0])

  const menu = atlasKit()
  menu.root.position.set(0, 0.925, -0.04)
  menu.root.rotation.x = -0.9
  menu.root.rotation.y = 0.22
  order.root.add(menu.root)
  menu.box('#69483f', [0.91, 0.56, 0.054], [0, 0, 0])
  for (const x of [-0.216, 0.216]) {
    menu.box(porcelain, [0.408, 0.488, 0.025], [x, 0.016, 0.035])
    menu.tube({
      color: amber,
      top: 0.06,
      bottom: 0.06,
      height: 0.012,
      at: [x, 0.134, 0.052],
      sides: 12,
    }).rotation.x = Math.PI / 2
    for (const [index, width] of [0.24, 0.27, 0.17].entries()) {
      menu.box('#917667', [width, 0.018, 0.01], [x, 0.035 - index * 0.067, 0.052])
    }
  }

  const meal = atlasKit()
  meal.root.name = 'Repas simulé · assiette vide et plat figuré'
  meal.root.position.set(0, 0.09, -0.08)
  root.add(meal.root)
  meal.tube({
    color: '#687975',
    top: 1.03,
    bottom: 1.03,
    height: 0.14,
    at: [0, 0.07, 0],
    sides: 40,
  })
  meal.tube({ color: base, top: 0.46, bottom: 0.63, height: 0.62, at: [0, 0.45, 0], sides: 32 })
  meal.tube({
    color: '#755e4c',
    top: 1.03,
    bottom: 0.98,
    height: 0.12,
    at: [0, 0.82, 0],
    sides: 40,
  })
  meal.tube({ color: '#b69978', top: 1.03, bottom: 1.03, height: 0.04, at: [0, 0.9, 0], sides: 40 })
  meal.tube({
    color: porcelain,
    top: 0.56,
    bottom: 0.48,
    height: 0.058,
    at: [0, 0.949, 0],
    sides: 40,
  })
  meal.tube({
    color: '#c3bcab',
    top: 0.43,
    bottom: 0.43,
    height: 0.008,
    at: [0, 0.979, 0],
    sides: 40,
  })
  for (const x of [-0.68, 0.68]) {
    meal.box('#d0cfc4', [0.036, 0.022, 0.46], [x, 0.936, 0.027])
  }
  for (const x of [-0.718, -0.68, -0.642]) {
    meal.box('#d0cfc4', [0.014, 0.022, 0.126], [x, 0.936, -0.23])
  }
  meal.box('#d0cfc4', [0.09, 0.022, 0.032], [-0.68, 0.936, -0.173])
  meal.box('#d0cfc4', [0.063, 0.022, 0.18], [0.672, 0.936, -0.208])

  // Les cercles suspendus et les couleurs froides figurent la sensation du plat.
  for (const [radius, height] of [
    [0.51, 1.38],
    [0.33, 1.17],
  ]) {
    const ring = meal.mesh(
      `contour du repas ${radius}`,
      () => new THREE.TorusGeometry(radius, 0.018, 8, 40),
      { color: cyan, at: [0, height, 0] },
    )
    ring.rotation.x = -Math.PI / 2
  }
  const mainDish = meal.ovoid(cyan, [0.25, 0.118, 0.17], {
    at: [-0.11, 1.52, 0.049],
    angular: true,
  })
  mainDish.rotation.y = -0.37

  function arrangeServiceItems() {
    for (const x of [-0.197, -0.11, -0.023]) {
      meal.box(lightCyan, [0.019, 0.016, 0.121], [x, 1.618, 0.049]).rotation.y = -0.37
    }
    for (const [x, y, z] of [
      [0.19, 1.51, 0.13],
      [0.27, 1.53, 0.012],
      [0.17, 1.55, -0.018],
    ]) {
      meal.ovoid(lightCyan, [0.076, 0.059, 0.067], { at: [x, y, z], angular: true })
    }
    for (const [x, z] of [
      [-0.18, -0.22],
      [-0.067, -0.225],
      [0.044, -0.213],
    ]) {
      meal.ovoid('#79d6c1', [0.054, 0.086, 0.116], { at: [x, 1.53, z], angular: true }).rotation.z =
        0.48
    }
    for (const [x, y, z] of [
      [-0.5, 1.68, 0.11],
      [0.45, 1.59, 0.24],
      [0.34, 1.75, -0.12],
    ]) {
      meal.ovoid(lightCyan, [0.03, 0.045, 0.03], { at: [x, y, z], angular: true })
    }
  }
  arrangeServiceItems()

  const supplement = atlasKit()
  supplement.root.name = 'Complément nutritif · symbole'
  supplement.root.position.set(2.39, 0.09, 0.03)
  root.add(supplement.root)
  supplement.box('#687975', [1.49, 0.14, 1.52], [0, 0.07, 0])
  supplement.box(base, [0.95, 0.48, 0.87], [0, 0.38, 0])
  supplement.box('#b69978', [1.36, 0.11, 1.22], [0, 0.675, 0])
  supplement.tube({
    color: porcelain,
    top: 0.37,
    bottom: 0.3,
    height: 0.05,
    at: [0, 0.751, 0],
    sides: 32,
  })
  supplement.ovoid(amber, [0.218, 0.24, 0.218], { at: [0, 0.964, 0], angular: true })

  return root
}
