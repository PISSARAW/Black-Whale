import { Group } from 'three'
import { SetBuilder, wood, brass, pine, linen } from '$lib/scenery/kurta/scenery'
import { study } from '$lib/scenery/kurta/villageHomes'
import { archive } from '$lib/scenery/kurta/dressing'
import { batch } from '$lib/scenery/kurta/forms'
import type { Layout } from './site'
function panelling(root: Group) {
  for (let j = 7; j < 18; j++) {
    const a = (j * Math.PI) / 12
    const panel = new SetBuilder()
    panel.block(j === 12 ? wood : 0xb99669, [0, 2.7, -5], { size: [1.36, 5.4, 0.16] })
    panel.block(wood, [0.65, 2.69, -4.88], { size: [0.125, 5.4, 0.18] })
    for (const y of [0.23, 1, 3.98, 4.36])
      panel.block(wood, [0, y, -4.88], { size: [1.33, 0.102, 0.136] })
    panel.block(pine, [0, 2.53, -4.86], { size: [0.91, 2.49, 0.05] })
    for (const y of [1.73, 2.53, 3.33]) {
      panel.block(brass, [0, y, -4.81], { size: [0.5, 0.5, 0.04], rotation: [0, 0, Math.PI / 4] })
      panel.block(wood, [0, y, -4.77], { size: [0.28, 0.28, 0.04], rotation: [0, 0, Math.PI / 4] })
    }
    panel.mount(root, 'Boiseries du conseil', { at: [0, 0, 0], yaw: a })
  }
}
export function council(root: Group): Layout {
  const land = new Group()
  study(land)
  batch(land)
  root.add(land)
  archive(root)
  const b = new SetBuilder()
  panelling(root)
  // Close the reverse angle of the original half-room set with the entrance.
  for (let i = -2; i <= 2; i++)
    b.block(i % 2 ? 0x86523a : 0x75452e, [i * 0.215, 1.3, 4.69], { size: [0.208, 2.6, 0.09] })
  for (const y of [0.24, 2.34, 2.68]) b.block(wood, [0, y, 4.6], { size: [1.22, 0.13, 0.13] })
  b.stone(brass, [0.39, 1.18, 4.53], { size: [0.076, 0.076, 0.076], detail: 1 })
  for (const s of [-1, 1]) {
    b.block(wood, [s * 0.59, 1.3, 4.63], { size: [0.11, 2.6, 0.16] })
    b.post(brass, [s * 2.9, 3.98, -1.62], { radius: 0.021, height: 2.75 })
    b.glow(0xffde9d, [s * 2.9, 2.72, -1.62], [0.37, 0.57, 0.37])
    for (const y of [2.4, 3.04]) b.post(wood, [s * 2.9, y, -1.62], { radius: 0.32, height: 0.1 })
  }
  b.block(wood, [0.65, 0.94, -0.68], { size: [0.36, 0.09, 0.22] })
  for (const x of [0.55, 0.66, 0.77]) {
    b.post(0x477576, [x, 1.06, -0.68], { radius: 0.045, height: 0.15 })
    b.post(linen, [x, 1.08, -0.68], { radius: 0.046, height: 0.05 })
    b.post(brass, [x, 1.16, -0.68], { radius: 0.033, height: 0.055 })
  }
  b.mount(root, 'Collyre et lanternes')
  const top = new SetBuilder()
  top.post(wood, [0, 5.39, 0], { radius: 5.23, height: 0.14 })
  for (let i = 0; i < 12; i++)
    top.block(0x3a291d, [0, 5.23, 0], {
      size: [0.1, 0.19, 10],
      rotation: [0, (i * Math.PI) / 12, 0],
    })
  const roof = top.mount(root, 'Charpente')
  return {
    source: 'study',
    extent: 17,
    accepts: ({ x, z }) =>
      Math.hypot(x, z) < 4.4 && z > -3.1 && (Math.abs(x) > 1.95 || Math.abs(z + 0.85) > 0.95),
    frame(camera, v) {
      roof.visible = v.height < 4.96
      if (v.height > 5) {
        camera.position.set(0, Math.max(v.height, 9.2 / Math.min(1, camera.aspect)), 0.1)
        camera.rotation.set(-Math.PI / 2, 0, 0, 'YXZ')
      }
    },
    stops: [
      { label: ['Council', 'Conseil'], x: 0, z: 3.2, yaw: Math.PI, look: 0.12 },
      { label: ['Eye drops', 'Collyre'], x: 0.52, z: 0.44, yaw: 3.04, look: 0.51 },
      { label: ['Archives', 'Archives'], x: 1.55, z: -2.18, yaw: 3.1, look: 0.16 },
      { label: ['Woodwork', 'Boiseries'], x: 0, z: -2.3, yaw: 0, look: -0.12 },
    ],
  }
}
