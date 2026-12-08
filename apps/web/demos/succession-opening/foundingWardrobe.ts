import * as T from 'three'
import type { WardrobeActor as Actor } from './wardrobeActor'
import {
  base,
  hairCap,
  limbs,
  locks,
  loft,
  outfitMark,
  seam,
  stitch,
  torsoShell,
  volume,
} from './foundingWardrobeDetails'

export type Ring = readonly [y: number, width: number, depth: number]

export type Paint = T.MeshLambertMaterial

export const cloth = (color: number) => new T.MeshLambertMaterial({ color })

export function founderWardrobe(model: Actor, id: string, silhouette = true) {
  base(model)
  const { figure, head } = model.rig
  const black = cloth(0x171620)

  switch (id) {
    case 'chrollo-lucilfer':
      torsoShell(model, black, { size: [0.173, 0.205, 0.127], hem: 0.66 })
      limbs(model, black, { lower: black, fit: { boot: 0x141318 } })
      hairCap(head, black, { size: [0.188, 0.195, 0.184], theta: 2.18 })
      locks(head, [black, black], { length: 0.072, style: 'bob' })
      model.root.traverse((part) => {
        if (silhouette && part instanceof T.Mesh && part.material instanceof T.MeshBasicMaterial)
          part.material = new T.MeshBasicMaterial({ color: 0x100e13 })
      })
      break
    case 'pakunoda': {
      const twill = cloth(0x292831)
      const lapel = cloth(0x49444a)
      const honey = cloth(0x827252)
      torsoShell(model, twill, { size: [0.134, 0.19, 0.116], hem: 0.8 })
      limbs(model, twill, {
        lower: cloth(0xb68f77),
        fit: { sleeve: 0.9, trousers: 0.76, boot: 0x31272a },
      })
      loft(
        figure,
        [
          [0.36, 0.143, 0.114],
          [0.45, 0.145, 0.117],
          [0.68, 0.176, 0.129],
          [0.82, 0.144, 0.102],
          [0.83, 0.09, 0.075],
        ],
        { paint: twill },
      )
      for (const sign of [-1, 1]) {
        outfitMark(
          model,
          [
            [sign * 0.07, 1.42, 0.101],
            [sign * 0.12, 1.34, 0.121],
            [sign * 0.036, 1.108, 0.126],
            [sign * 0.045, 1.31, 0.133],
          ],
          lapel,
        )
        stitch(
          model,
          [
            [sign * 0.121, 0.95, 0.095],
            [sign * 0.105, 0.85, 0.103],
            [sign * 0.1, 0.8, 0.097],
          ],
          { paint: lapel },
        )
      }
      outfitMark(
        model,
        [
          [-0.032, 0.955, 0.121],
          [0, 1.029, 0.126],
          [0.031, 0.955, 0.121],
        ],
        cloth(0xb29b84),
      )
      hairCap(head, honey, { size: [0.176, 0.182, 0.172], theta: 2.09 })
      locks(head, [honey, cloth(0xb09d70)], { length: 0.052, style: 'part' })
      for (const sign of [-1, 1]) {
        volume(head, [sign * 0.156, -0.113, -0.028], { size: [0.037, 0.173, 0.061], paint: honey })
      }
      break
    }
    case 'shalnark': {
      const linen = cloth(0xb09c7f)
      const shadow = cloth(0x7b695c)
      const silk = cloth(0x6d5e51)
      const flax = cloth(0x9d845a)
      torsoShell(model, linen, { size: [0.163, 0.187, 0.12], hem: 0.62 })
      limbs(model, linen, { lower: linen, fit: { trousers: 1.03, gathered: true, boot: 0x756858 } })
      outfitMark(
        model,
        [
          [-0.095, 1.422, 0.086],
          [0.09, 1.419, 0.087],
          [0.049, 1.09, 0.132],
          [-0.061, 1.147, 0.13],
        ],
        silk,
      )
      for (const sign of [-1, 1]) {
        outfitMark(
          model,
          [
            [sign * 0.089, 1.437, 0.096],
            [sign * 0.128, 1.321, 0.119],
            [sign * 0.047, 1.114, 0.142],
            [sign * 0.075, 1.28, 0.145],
          ],
          shadow,
        )
        stitch(
          model,
          [
            [sign * 0.128, 0.905, 0.095],
            [sign * 0.116, 0.884, 0.11],
            [sign * 0.066, 0.853, 0.119],
          ],
          { paint: shadow, radius: 0.006 },
        )
      }
      for (let i = 0; i < 3; i++) {
        const y = 1.3 - i * 0.066
        stitch(
          model,
          [
            [-0.062, y, 0.113 + 0.01 * i],
            [0, y - 0.024, 0.144],
            [0.069, y - 0.004, 0.113 + 0.01 * i],
          ],
          { paint: shadow },
        )
      }
      hairCap(head, flax, { size: [0.178, 0.177, 0.177], theta: 2.05 })
      locks(head, [flax, cloth(0xc5ac76)], { length: 0.074, style: 'tousled' })
      for (let i = 0; i < 12; i++) {
        const angle = i * 2.4
        const x = Math.sin(angle)
        const z = Math.cos(angle)
        const strand = volume(head, [x * 0.15, 0.09 + 0.09 * Math.sin(i * 1.92), z * 0.145], {
          size: [0.037, 0.095, 0.036],
          paint: i % 3 ? flax : cloth(0xad945e),
        })
        strand.rotation.set(z * 0.82, 0, -x * 0.75)
      }
      break
    }
    case 'machi-komacine': {
      const wool = cloth(0xc4b49f)
      const trim = cloth(0x908176)
      const dusk = cloth(0x9f8584)
      const hair = cloth(0x795b54)
      torsoShell(model, wool, { size: [0.145, 0.174, 0.111], hem: 0.76 })
      limbs(model, wool, {
        lower: dusk,
        fit: { sleeve: 1.13, trousers: 1.15, gathered: true, boot: 0x706065 },
      })
      outfitMark(
        model,
        [
          [-0.053, 1.45, 0.079],
          [0, 1.347, 0.118],
          [0.049, 1.445, 0.08],
          [0.026, 1.464, 0.078],
          [0, 1.407, 0.098],
          [-0.027, 1.464, 0.078],
        ],
        trim,
      )
      for (const sign of [-1, 1]) {
        stitch(
          model,
          [
            [sign * 0.083, 0.912, 0.09],
            [sign * 0.134, 0.853, 0.081],
            [sign * 0.102, 0.804, 0.09],
          ],
          { paint: trim, radius: 0.005 },
        )
      }
      hairCap(head, hair, { size: [0.18, 0.174, 0.183], theta: 2.32 })
      locks(head, [hair, cloth(0x947068)], { length: 0.068, style: 'bob' })
      break
    }
    case 'feitan-portor': {
      const cotton = cloth(0xac9f87)
      const piping = cloth(0x63554b)
      torsoShell(model, cotton, { size: [0.139, 0.181, 0.115], hem: 0.736 })
      limbs(model, cotton, {
        lower: cotton,
        fit: { sleeve: 1.03, trousers: 1.08, gathered: true, boot: 0x65594e },
      })
      volume(model.rig.torso, [0, 0.281, -0.105], { size: [0.151, 0.11, 0.094], paint: cotton })
      stitch(
        model,
        [
          [0, 1.458, 0.085],
          [0.003, 1.328, 0.118],
          [0, 1.096, 0.119],
          [0, 0.818, 0.11],
        ],
        { paint: piping, radius: 0.006 },
      )
      outfitMark(
        model,
        [
          [-0.084, 1.38, 0.106],
          [0, 1.297, 0.128],
          [0.088, 1.39, 0.105],
          [0.071, 1.42, 0.09],
          [0, 1.345, 0.123],
          [-0.065, 1.42, 0.09],
        ],
        piping,
      )
      hairCap(head, black, { size: [0.173, 0.17, 0.177], theta: 2.18 })
      locks(head, [black, cloth(0x353039)], { length: 0.07, style: 'part' })
      break
    }
    case 'franklin-bordeau': {
      const canvas = cloth(0xa69b85)
      const shadow = cloth(0x6b6155)
      const dark = cloth(0x534a46)
      torsoShell(model, canvas, { size: [0.232, 0.309, 0.161], hem: 0.73 })
      limbs(model, canvas, {
        lower: dark,
        fit: { arm: 1.2, sleeve: 1.17, trousers: 1.17, boot: 0x4e4541 },
      })
      for (let i = 0; i < 4; i++) {
        const width = 0.071 + i * 0.04
        const high = 1.452 - i * 0.05
        stitch(
          model,
          [
            [-width, high, 0.132],
            [0, high - 0.135, 0.166],
            [width, high - 0.005, 0.13],
          ],
          { paint: shadow, radius: 0.007 - 0.0007 * i },
        )
      }
      hairCap(head, black, { size: [0.177, 0.157, 0.176], theta: 1.82 })
      for (let i = 0; i < 13; i++) {
        const x = (i - 6) * 0.022
        volume(head, [x, 0.142, 0.15 - x * x * 2.3], {
          size: [0.018, 0.041 + (i % 3) * 0.005, 0.036],
          paint: black,
        })
      }
      break
    }
    case 'uvogin': {
      const muscle = cloth(0xa88466)
      const outfit = cloth(0x89887a)
      const trim = cloth(0x49433e)
      torsoShell(model, outfit, { size: [0.183, 0.276, 0.154], hem: 0.78 })
      limbs(model, muscle, {
        lower: muscle,
        fit: { arm: 1.25, trousers: 1.13, underShorts: true, boot: 0x746759 },
      })
      const shorts = cloth(0x7c6f5c)
      for (const leg of model.rig.legs) {
        const torn = loft(
          leg,
          [
            [-0.23, 0.119, 0.106],
            [-0.19, 0.128, 0.113],
            [-0.068, 0.129, 0.116],
            [0.024, 0.114, 0.1],
          ],
          { paint: shorts, folds: 0.055 },
        )
        const positions = torn.geometry.attributes.position
        for (let i = 0; i < 32; i++) {
          positions.setY(i, positions.getY(i) + (i % 2) * 0.015 - (i % 5) * 0.004)
        }
        torn.geometry.computeVertexNormals()
      }
      loft(
        model.rig.pelvis,
        [
          [-0.077, 0.184, 0.126],
          [0.049, 0.189, 0.13],
          [0.09, 0.18, 0.113],
        ],
        { paint: shorts },
      )
      outfitMark(
        model,
        [
          [-0.135, 1.419, 0.125],
          [-0.102, 1.301, 0.152],
          [0.124, 1.286, 0.152],
          [0.134, 1.418, 0.125],
          [0.07, 1.413, 0.131],
          [-0.072, 1.415, 0.131],
        ],
        muscle,
      )
      stitch(
        model,
        [
          [-0.13, 1.416, 0.126],
          [-0.108, 1.3, 0.154],
          [0.121, 1.282, 0.154],
          [0.134, 1.42, 0.126],
        ],
        { paint: trim, radius: 0.006 },
      )
      const afro = cloth(0x382c29)
      volume(head, [0, 0.139, -0.059], { size: [0.257, 0.221, 0.194], paint: afro })
      for (let i = 0; i < 96; i++) {
        const h = (2 * (i + 0.5)) / 96 - 1
        const s = Math.sqrt(1 - h * h)
        const a = i * 2.39996323
        const radius = 0.033 + (i % 6) * 0.003
        volume(
          head,
          [Math.cos(a) * s * 0.232, 0.142 + h * 0.203, -0.056 + Math.sin(a) * s * 0.176],
          { size: [radius, radius, radius], paint: i % 4 ? afro : trim },
        )
      }
      break
    }
    case 'nobunaga-hazama': {
      const kimono = cloth(0xa69b8a)
      const edge = cloth(0x74665b)
      const sash = cloth(0x514842)
      torsoShell(model, kimono, { size: [0.176, 0.206, 0.138], hem: 0.7 })
      limbs(model, kimono, {
        lower: kimono,
        fit: { sleeve: 1.45, trousers: 1.19, gathered: true, boot: 0x726660 },
      })
      loft(
        model.rig.torso,
        [
          [-0.279, 0.177, 0.139],
          [-0.208, 0.176, 0.144],
          [-0.165, 0.167, 0.137],
        ],
        { paint: sash },
      )
      for (const sign of [-1, 1]) {
        const elbow = model.joints.elbows[sign < 0 ? 0 : 1]
        loft(
          elbow,
          [
            [-0.316, 0.102, 0.091],
            [-0.224, 0.103, 0.09],
            [-0.08, 0.092, 0.08],
            [0.025, 0.071, 0.061],
          ],
          { paint: kimono },
        )
        loft(
          elbow,
          [
            [-0.313, 0.102, 0.091],
            [-0.298, 0.101, 0.091],
          ],
          { paint: edge },
        )
      }
      stitch(
        model,
        [
          [-0.073, 1.474, 0.075],
          [-0.066, 1.376, 0.125],
          [0.109, 1.113, 0.143],
          [0.101, 0.981, 0.14],
        ],
        { paint: edge, radius: 0.011 },
      )
      stitch(
        model,
        [
          [0.073, 1.474, 0.077],
          [0.065, 1.396, 0.115],
          [-0.053, 1.236, 0.145],
        ],
        { paint: edge, radius: 0.009 },
      )
      hairCap(head, black, { size: [0.181, 0.174, 0.184], theta: 1.95 })
      volume(head, [0, 0.247, -0.068], { size: [0.074, 0.104, 0.069], paint: black })
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.039
        seam(
          head,
          [
            [0, 0.302, -0.061],
            [x, 0.401 - Math.abs(x) * 0.68, -0.077],
            [x * 1.69, 0.347 - Math.abs(x) * 0.52, -0.116],
          ],
          { paint: black, radius: 0.016 },
        )
      }
      break
    }
  }
}
