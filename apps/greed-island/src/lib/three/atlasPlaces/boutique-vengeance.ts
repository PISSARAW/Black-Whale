import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Point = readonly [number, number, number]

function interlocutor(coat: string, gesture: Point) {
  const { root, ovoid, tube } = atlasKit()
  const shoes = '#3e3639'
  const skin = '#cfaa87'

  for (const x of [-0.13, 0.13]) {
    ovoid(shoes, [0.092, 0.064, 0.159], { at: [x, 0.063, 0.045] })
    tube({ color: shoes, top: 0.105, bottom: 0.081, height: 0.56, at: [x, 0.346, 0], sides: 10 })
  }
  const torso = tube({
    color: coat,
    top: 0.288,
    bottom: 0.228,
    height: 0.61,
    at: [0, 0.889, 0],
    sides: 12,
  })
  torso.scale.z = 0.57
  ovoid(coat, [0.29, 0.093, 0.166], { at: [0, 1.17, 0] })
  tube({ color: skin, top: 0.075, bottom: 0.079, height: 0.15, at: [0, 1.241, 0.014] })
  ovoid(skin, [0.139, 0.179, 0.137], { at: [0, 1.432, 0.031] })

  function sleeve(from: Point, to: Point) {
    const start = new THREE.Vector3(...from)
    const direction = new THREE.Vector3(...to).sub(start)
    const middle = start.addScaledVector(direction, 0.5)
    const arm = ovoid(coat, [0.082, direction.length() / 2 + 0.048, 0.084], {
      at: [middle.x, middle.y, middle.z],
    })
    arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  }

  const elbow: Point = [0.294, 0.964, 0.169]
  sleeve([0.232, 1.15, 0.021], elbow)
  sleeve(elbow, gesture)
  ovoid(skin, [0.059, 0.048, 0.082], { at: gesture })
  sleeve([-0.232, 1.15, 0.021], [-0.288, 0.916, 0.037])
  sleeve([-0.288, 0.916, 0.037], [-0.257, 0.743, 0.129])
  ovoid(skin, [0.054, 0.066, 0.054], { at: [-0.257, 0.743, 0.129] })

  return root
}

export function build(): THREE.Group {
  const { root, box } = atlasKit()
  root.name = 'Boutique de la vengeance · coupe de principe'
  const base = '#4c4a4b'
  const floor = '#c9b9a2'
  const wood = '#624740'
  const walnut = '#8e6450'

  // Le socle et les panneaux délimitent uniquement la zone de l’échange.
  box(base, [4.6, 0.22, 3.8], [0, -0.11, 0])
  box(floor, [4.48, 0.085, 3.68], [0, 0.0425, 0])
  for (const z of [-1.22, -0.61, 0, 0.61, 1.22]) {
    box('#b5a48d', [4.45, 0.006, 0.017], [0, 0.087, z])
  }
  box('#9e9c90', [2.91, 1.61, 0.17], [-0.73, 0.89, -1.715])
  box('#b4b1a3', [0.17, 1.04, 1.16], [-2.1, 0.605, -1.05])

  const exchange = atlasKit()
  exchange.root.name = 'Entretien au comptoir'
  exchange.root.position.y = 0.09
  exchange.root.rotation.y = -0.58
  root.add(exchange.root)

  exchange.box(walnut, [2.46, 0.115, 0.9], [0, 0.94, 0])
  exchange.box(wood, [2.33, 0.15, 0.76], [0, 0.812, 0])
  for (const x of [-0.974, 0.974]) {
    exchange.box(wood, [0.18, 0.75, 0.67], [x, 0.375, 0])
  }
  exchange.box('#78544a', [1.77, 0.53, 0.075], [0, 0.487, 0.244])
  exchange.box('#ab7c63', [1.67, 0.032, 0.022], [0, 0.663, 0.286])

  const merchant = interlocutor('#45615e', [0.31, 1.043, 0.61])
  merchant.name = 'Marchand'
  merchant.position.set(0.13, 0, -0.97)
  const client = interlocutor('#795362', [0.32, 1.235, 0.41])
  client.name = 'Client'
  client.position.set(-0.15, 0, 0.99)
  client.rotation.y = Math.PI
  exchange.root.add(merchant, client)

  // Le plateau et les deux dépôts suggèrent le paiement et son supplément.
  const trayX = 0.44
  const trayZ = 0.144
  const tray = exchange.box('#4e493d', [0.55, 0.035, 0.37], [trayX, 1.012, trayZ])
  tray.name = 'Plateau de paiement'
  for (const x of [trayX - 0.264, trayX + 0.264]) {
    exchange.box('#6e634a', [0.023, 0.048, 0.37], [x, 1.042, trayZ])
  }
  for (const z of [trayZ - 0.174, trayZ + 0.174]) {
    exchange.box('#6e634a', [0.505, 0.048, 0.023], [trayX, 1.042, z])
  }
  exchange.tube({
    color: '#d9ad61',
    top: 0.072,
    bottom: 0.072,
    height: 0.023,
    at: [0.319, 1.042, 0.182],
    sides: 16,
  })
  for (const [index, x] of [0.54, 0.552, 0.545].entries()) {
    exchange.tube({
      color: '#d9ad61',
      top: 0.072,
      bottom: 0.072,
      height: 0.023,
      at: [x, 1.042 + index * 0.023, 0.11],
      sides: 16,
    })
  }

  return root
}
