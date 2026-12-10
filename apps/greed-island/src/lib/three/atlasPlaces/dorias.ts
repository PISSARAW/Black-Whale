import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

export function build(onTerrain = false): THREE.Group {
  const { root, box, gable, mesh, ovoid, tree, tube } = atlasKit()
  root.name = 'Dorias'
  const roofs = ['#566477', '#985d50', '#775066']
  const plaster = ['#e1c49b', '#c8ac8b', '#ead6b2']
  const opening = '#4d4345'
  const creamStone = '#c9ae8c'
  const trim = '#d9bc96'

  if (!onTerrain) ovoid('#5d644c', [22, 1.6, 25], { at: [0, -0.8, 1] })
  ovoid('#8d7565', [10, 3.2, 5], { at: [-9, 0, -15], angular: true })
  ovoid('#766d5d', [13, 2.8, 5], { at: [6, 0.1, -18], angular: true })
  box('#927e69', [23, 0.5, 14], [0, 0.55, -5])
  box('#a58b73', [17, 0.4, 8], [-0.5, 0.95, -9])

  // The sources give a sequence of glimpses. This local approach joins their visible landmarks.
  const path = new THREE.Shape()
    .moveTo(-2.7, 22)
    .bezierCurveTo(-3.9, 15, -0.2, 9.5, -0.8, 4)
    .lineTo(-0.9, -5.5)
    .lineTo(0.9, -5.5)
    .lineTo(1.7, 4)
    .bezierCurveTo(2.4, 10.4, -0.9, 16, 1, 22)
    .closePath()
  mesh('dirt approach', () => new THREE.ShapeGeometry(path).rotateX(Math.PI / 2), {
    color: '#c1a17d',
    at: [0, 0.84, 0],
  }).material.side = THREE.DoubleSide

  function addTerraceHouses() {
    for (const [index, [x, z, width, height]] of [
      [-7.8, 0, 3.2, 2.6],
      [-4.3, -1.2, 2.7, 3.2],
      [4.1, -0.9, 2.9, 2.9],
      [8, 0.3, 3.6, 3.5],
      [-9.1, -5, 3.4, 4],
      [-5.7, -5.5, 2.8, 4.3],
      [4.3, -5.4, 3.2, 3.6],
      [8.3, -5.3, 3.1, 4.4],
      [-9.4, -9.6, 3.1, 4.7],
      [-5.9, -10.6, 3.2, 3.8],
      [5.4, -10.7, 3, 5.2],
      [9.3, -10, 3.2, 4.1],
    ].entries()) {
      const level = z < -8 ? 1.13 : 0.8
      const depth = 3.4
      if (
        onTerrain &&
        storeAtlasHouse(root, {
          at: [x, z],
          size: [width, height, depth],
          wall: plaster[index % plaster.length],
          roof: roofs[index % roofs.length],
          floors: height >= 3.6 ? 2 : 1,
          use: index % 3 === 0 ? 'inn' : 'home',
        })
      )
        continue
      box(plaster[index % plaster.length], [width, height, depth], [x, level + height / 2, z])
      gable(roofs[index % roofs.length], [width + 0.32, 1.02, depth + 0.34], [x, level + height, z])
      for (const offset of [-width * 0.25, width * 0.25]) {
        for (let floor = 0.9; floor < height - 0.3; floor += 0.93) {
          box(opening, [0.24, 0.37, 0.04], [x + offset, level + floor, z + depth / 2 + 0.014])
        }
      }
    }
  }
  addTerraceHouses()

  if (onTerrain) {
    storeAtlasHouse(root, {
      at: [0, -11.2],
      size: [5.8, 7.4, 5.8],
      wall: creamStone,
      roof: '#504458',
      floors: 3,
      shell: 'hip',
      use: 'hall',
      name: 'Rotonde des tourelles',
    })
  } else {
    tube({ color: creamStone, top: 3, bottom: 3.2, height: 5.5, at: [0, 3.85, -11.2], sides: 24 })
    tube({ color: trim, top: 3.07, bottom: 3.07, height: 0.28, at: [0, 6.61, -11.2], sides: 24 })
    for (const height of [3.2, 4.67, 5.94]) {
      for (let step = 0; step < 12; step += 1) {
        const bearing = (step * Math.PI) / 6
        const window = box(
          opening,
          [0.3, 0.57, 0.07],
          [3.05 * Math.sin(bearing), height, -11.2 + 3.05 * Math.cos(bearing)],
        )
        window.rotation.y = bearing
      }
    }
    for (const [x, z, top, radius] of [
      [0, -11.6, 11.6, 0.93],
      [-2.7, -11.4, 8.6, 0.65],
      [2.4, -11.2, 9.2, 0.73],
      [1.35, -13.1, 9.6, 0.55],
      [-1.25, -13.15, 9.1, 0.58],
      [4.25, -13.2, 8.7, 0.71],
    ]) {
      const base = x === 4.25 ? 0.85 : 6.39
      tube({
        color: creamStone,
        top: radius * 0.9,
        bottom: radius,
        height: top - base,
        at: [x, (base + top) / 2, z],
        sides: 14,
      })
      tube({
        color: '#5d515d',
        top: radius * 0.94,
        bottom: radius * 0.94,
        height: 0.57,
        at: [x, top - 0.51, z],
        sides: 14,
      })
      tube({
        color: '#504458',
        top: 0,
        bottom: radius * 1.2,
        height: radius * 3.3,
        at: [x, top + radius * 1.65, z],
        sides: 14,
      })
    }
  }

  for (const [index, [x, z, height]] of [
    [-8, 19, 5.8],
    [5.5, 20, 6.8],
    [-5.4, 16, 5.1],
    [6.9, 15, 5.3],
    [-5.9, 12, 4],
    [4.7, 11.5, 4.8],
    [-7.9, 8.9, 5],
    [7, 7.5, 4.2],
    [-11.2, 4.3, 4.6],
    [10.1, 4.6, 4],
    [-12.6, -6.5, 4.3],
    [12.4, -7, 4.5],
  ].entries()) {
    tree([x, 0.19, z], height, ['#3d513c', '#516345', '#626646'][index % 3])
    ovoid('#5c6141', [1.43, 0.35, 0.86], { at: [x + 0.66, 0.43, z + 0.4], angular: true })
  }
  return root
}
