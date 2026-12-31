import * as T from 'three'
import { royalThrone } from '../without-you-opening/royalThrone'
import type { Actor } from '../../src/lib/scenery/princes/shots'
import { playBanquet } from './openingPerformance'
import { box, cameraTrack, interior, pointLight, receiveLight, stage } from './stage'

// Family positions across the two sides of the central aisle.
const court = [
  { id: 'prince-benjamin', position: [-2.9, 0, -18.4], heading: 0.63 },
  { id: 'prince-camilla', position: [1.01, 0, -16.7], heading: -0.65 },
  { id: 'prince-zhanglei', position: [-3.02, 0, -12.64], heading: 0.72 },
  { id: 'prince-tserriednich', position: [-4.24, 0, -17.99], heading: 0.47 },
  { id: 'prince-tubeppa', position: [1.76, 0, -15.62], heading: -0.55 },
  { id: 'prince-halkenburg', position: [2.78, 0, -14.91], heading: -0.49 },
  { id: 'prince-kacho', position: [1.14, 0, -7.01], heading: -0.59 },
  { id: 'prince-fugetsu', position: [2.06, 0, -6.92], heading: -0.72 },
  { id: 'prince-tyson', position: [1.13, 0, -10.19], heading: -0.53 },
  { id: 'prince-luzurus', position: [3.78, 0, -17.43], heading: -0.59 },
  { id: 'prince-salesale', position: [-3.17, 0, -8.97], heading: 0.67 },
  { id: 'prince-momoze', position: [1.59, 0, -3.72], heading: -0.45 },
  { id: 'prince-marayam', position: [2.41, 0, -3.43], heading: -0.58 },
  { id: 'unma-hui-guo-rou', position: [-3.58, 0, -17.1], heading: 0.4 },
  { id: 'duazul-hui-guo-rou', position: [2.41, 0, -17.07], heading: -0.32 },
  { id: 'tang-zhao-li-hui-guo-rou', position: [-4.04, 0, -12.35], heading: 0.41 },
  { id: 'katrono-hui-guo-rou', position: [2.16, 0, -10.59], heading: -0.35 },
  { id: 'swinko-swinko-hui-guo-rou', position: [-4.18, 0, -8.61], heading: 0.39 },
  { id: 'seiko-hui-guo-rou', position: [3.24, 0, -6.39], heading: -0.44 },
  { id: 'sevanti-hui-guo-rou', position: [3.45, 0, -4.01], heading: -0.35 },
  { id: 'queen-oito', position: [-3.66, 0, -3.8], heading: 0.48, gesture: 'cradle' },
  { id: 'prince-woble', position: [0, 0, 0], pose: 'held' },
] satisfies Actor[]

export function banquet() {
  const scene = interior({ space: 'tier-1-banquet-hall', darkness: 0.42 })
  scene.fog = new T.FogExp2(0x21181a, 0.021)
  const key = scene.children.find((part) => part instanceof T.DirectionalLight)!
  key.intensity = 0.9
  const king = royalThrone(scene)
  receiveLight(king.root)
  const update = playBanquet(scene, king, court)
  const emptySeat = new T.Group()
  emptySeat.position.set(-0.74, 0, -3.08)
  emptySeat.add(
    box([0.47, 0.062, 0.41], [0, 0.46, 0], 0x785746),
    box([0.47, 0.46, 0.06], [0, 0.74, -0.19], 0x664554),
    box([0.045, 0.47, 0.047], [-0.195, 0.234, 0.15], 0x64473b),
    box([0.045, 0.47, 0.047], [0.195, 0.234, 0.15], 0x64473b),
  )
  const placeSeal = new T.Mesh(
    new T.TorusGeometry(0.075, 0.012, 8, 24),
    new T.MeshBasicMaterial({ color: 0xcb9263 }),
  )
  placeSeal.position.set(0, 0.79, 0.034 - 0.19)
  emptySeat.add(placeSeal, box([0.086, 0.009, 0.008], [0, 0.79, -0.15], 0xcb9263))
  scene.add(emptySeat)
  const windows = new T.Group()
  for (const z of [-8.7, -5.3, -1.9]) {
    const bezel = new T.Mesh(
      new T.TorusGeometry(0.29, 0.038, 10, 36),
      new T.MeshStandardMaterial({ color: 0xa58457, metalness: 0.56, roughness: 0.47 }),
    )
    const pane = new T.Mesh(
      new T.CircleGeometry(0.278, 36),
      new T.MeshBasicMaterial({ color: 0x446680 }),
    )
    bezel.position.set(-5.65, 2.44, z)
    pane.position.copy(bezel.position)
    pane.position.x -= 0.015
    bezel.rotation.y = Math.PI / 2
    pane.rotation.y = Math.PI / 2
    windows.add(bezel, pane)
  }
  scene.add(windows)
  pointLight(scene, { color: 0xcbb4cc, power: 3.1, at: [-0.68, 1.93, -2.72] })
  pointLight(scene, { color: 0xffae65, power: 23, at: [-1, 4.1, -21.1] })
  for (const z of [-14, -8, -3]) {
    pointLight(scene, { color: 0xffc18c, power: 10, at: [-1, 3.8, z] })
  }
  return stage(
    scene,
    {
      camera: [0.19, 3.23, -19.94],
      target: [-1.12, 2.81, -22.72],
      lens: 32,
      track: cameraTrack(
        [
          [0.19, 3.23, -19.94],
          [-0.08, 3.31, -17.86],
          [-0.83, 4.15, -7.37],
          [-1.28, 4.59, 5.01],
        ],
        [
          [-1.12, 2.81, -22.72],
          [-1.02, 2.78, -22.7],
          [-1.0, 2.15, -20.6],
          [-0.46, 1.37, -8.13],
        ],
      ),
    },
    update,
  )
}
