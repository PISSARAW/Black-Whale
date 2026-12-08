import * as T from 'three'
import { box, group } from '../models/geometry'
import { canyonX } from './cleaners-cliff-set'
import type { Actor } from './tokyoland'

const { lerp, smoothstep } = T.MathUtils

export function prepareGraffinoCoverage(
  camera: T.PerspectiveCamera,
  cast: { pink: Actor; purple: Actor; yellow: Actor },
) {
  const { pink, purple, yellow } = cast
  const map = group('plan du parc', purple.cast.model.root, [0.18, 1.14, 0.29])
  const ticket = group('ticket de manège', pink.cast.model.root, [-0.13, 1.04, 0.3])
  box(map, 'papier du plan', { size: [0.27, 0.18, 0.012], at: [0, 0, 0], color: 0xf3d89f })
  box(map, 'voie de service', {
    size: [0.18, 0.018, 0.014],
    at: [0, 0.034, 0.007],
    color: 0x7d4ca9,
  })
  box(map, 'repère du parc', {
    size: [0.035, 0.043, 0.014],
    at: [-0.086, -0.023, 0.008],
    color: 0x4b837a,
  })
  box(ticket, 'papier du ticket', { size: [0.125, 0.054, 0.009], at: [0, 0, 0], color: 0xf7cb63 })
  box(ticket, 'impression du ticket', {
    size: [0.055, 0.016, 0.012],
    at: [0, 0, 0.007],
    color: 0xa45564,
  })
  map.visible = ticket.visible = false
  const base = camera.position.clone()
  return (time: number, chapter: string) => {
    map.visible = ticket.visible = false
    if (chapter === 'opening' && time < 2.67) {
      const descent = smoothstep(time, 0, 2.67)
      camera.position.set(
        lerp(-8.1, -2.18, descent),
        lerp(6.6, 2.55, descent),
        lerp(4.0, 8.1, descent),
      )
      camera.lookAt(
        lerp(-4.6, -0.25, descent),
        lerp(2.72, 1.6, descent),
        lerp(-6.3, -1.65, descent),
      )
      camera.fov = lerp(60, 47, descent)
    } else if (chapter === 'opening' && time >= 12.1 && time < 12.54) {
      map.visible = ticket.visible = true
      const center = pink.cast.model.root.position
        .clone()
        .lerp(yellow.cast.model.root.position, 0.47)
      camera.position.set(center.x + 0.26, 1.37, center.z + 1.27)
      camera.lookAt(center.x, 1.12, center.z)
      camera.fov = 46
    } else if (chapter === 'cliff' && time < 71.2) {
      base.copy(camera.position)
      camera.position.x -= 0.46 * (1 - smoothstep(time, 69, 71.2))
      camera.position.y -= 0.16
      camera.lookAt(base.x + 0.35, 1.18, base.z - 5)
    } else if (chapter === 'fusion' && time >= 205.3 && time < 209.56) {
      const rise = smoothstep(time, 205.3, 209.56)
      camera.position.set(
        canyonX + lerp(4.75, 7.41, rise),
        lerp(3.55, 6.63, rise),
        lerp(7.5, 10.2, rise),
      )
      camera.lookAt(canyonX, lerp(2.0, 2.65, rise), -2.15)
      camera.fov = 49
    }
    camera.updateProjectionMatrix()
  }
}
