import * as T from 'three'
import { box, group } from '../models/geometry'
import { canyonX } from './cleaners-cliff-set'
import type { Actor } from './tokyoland'

const { lerp, smoothstep } = T.MathUtils

export function prepareGraffinoCoverage(camera: T.PerspectiveCamera, cast: { pink: Actor; purple: Actor; yellow: Actor }) {
  const { pink, purple, yellow } = cast
  const map = group('plan du parc', purple.cast.model.root, [.18, 1.14, .29])
  const ticket = group('ticket de manège', pink.cast.model.root, [-.13, 1.04, .30])
  box(map, 'papier du plan', [.27, .18, .012], [0, 0, 0], 0xf3d89f)
  box(map, 'voie de service', [.18, .018, .014], [0, .034, .007], 0x7d4ca9)
  box(map, 'repère du parc', [.035, .043, .014], [-.086, -.023, .008], 0x4b837a)
  box(ticket, 'papier du ticket', [.125, .054, .009], [0, 0, 0], 0xf7cb63)
  box(ticket, 'impression du ticket', [.055, .016, .012], [0, 0, .007], 0xa45564)
  map.visible = ticket.visible = false
  const base = camera.position.clone()
  return (time: number, chapter: string) => {
    map.visible = ticket.visible = false
    if (chapter === 'opening' && time < 2.67) {
      const descent = smoothstep(time, 0, 2.67)
      camera.position.set(lerp(-8.1, -2.18, descent), lerp(6.6, 2.55, descent), lerp(4.0, 8.1, descent))
      camera.lookAt(lerp(-4.6, -.25, descent), lerp(2.72, 1.60, descent), lerp(-6.3, -1.65, descent))
      camera.fov = lerp(60, 47, descent)
    } else if (chapter === 'opening' && time >= 12.10 && time < 12.54) {
      map.visible = ticket.visible = true
      const center = pink.cast.model.root.position.clone().lerp(yellow.cast.model.root.position, .47)
      camera.position.set(center.x + .26, 1.37, center.z + 1.27)
      camera.lookAt(center.x, 1.12, center.z)
      camera.fov = 46
    } else if (chapter === 'cliff' && time < 71.2) {
      base.copy(camera.position)
      camera.position.x -= .46 * (1 - smoothstep(time, 69, 71.2))
      camera.position.y -= .16
      camera.lookAt(base.x + .35, 1.18, base.z - 5)
    } else if (chapter === 'fusion' && time >= 205.30 && time < 209.56) {
      const rise = smoothstep(time, 205.30, 209.56)
      camera.position.set(canyonX + lerp(4.75, 7.41, rise), lerp(3.55, 6.63, rise), lerp(7.5, 10.2, rise))
      camera.lookAt(canyonX, lerp(2.0, 2.65, rise), -2.15)
      camera.fov = 49
    }
    camera.updateProjectionMatrix()
  }
}
