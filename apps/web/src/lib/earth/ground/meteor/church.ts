import type { Scene } from 'three'
import { buildAuditorium } from '../../../../../demos/sarasa/meteor-city/auditorium'
import { buildAvRoom } from '../../../../../demos/sarasa/meteor-city/avRoom'
import { buildRehearsal } from '../../../../../demos/sarasa/meteor-city/rehearsal'
import { eyeHeight, inside, lanes, starts } from '../../../../routes/tour/meteor-city/walking'
import { disposeBanquetDetails } from '../../../tour/banquetDetailBuilder'
import { meteor, type Original, type ViewStop } from '../originals'
import { panorama } from './visit'
import { sectors } from '../sectors'

export function church(scene: Scene, id: number, late: boolean): Original {
  const city = meteor(scene, id, late)
  if (!late) return city
  const streets = scene.getObjectByName('meteor-streets')!
  const rooms = (['auditorium', 'audiovisuel', 'repetition'] as const).map((area, i) => {
    const model = [buildAuditorium, buildAvRoom, buildRehearsal][i]!()
    const offset = 200 * (i + 1)
    model.position.x = offset
    model.visible = false
    scene.add(model)
    const [x, z] = starts[area]!
    const stop: ViewStop = {
      label: sectors[area]!,
      x: x + offset,
      z,
      yaw: Math.PI - (i === 1 ? 1.06 : 0),
      look: [0.1, 0.2, 0.09][i]!,
    }
    return { area, model, offset, stop }
  })
  const active = (x: number) => rooms.find((r) => Math.abs(x - r.offset) < 20)
  const stops = city.stops!.slice(0, 2)
  stops.push(...rooms.map((r) => r.stop))
  return {
    ...city,
    stops,
    accepts(p) {
      const room = active(p.x)
      return room
        ? lanes[room.area].some((r) => inside({ x: p.x - room.offset, z: p.z }, r))
        : city.accepts(p)
    },
    floor(p) {
      return eyeHeight(active(p.x)?.area ?? 'city', p.z) - 1.62
    },
    frame(camera, v) {
      const current = active(v.x)
      const aerial = v.height > 9
      streets.visible = !current || aerial
      for (const room of rooms) room.model.visible = room === current && !aerial
      if (aerial) {
        camera.position.x = current ? 0 : v.x
        camera.position.z = current ? -17 : v.z
        panorama(camera, current ? { ...v, yaw: Math.PI } : v)
      }
      camera.near =
        current && !aerial ? Math.max(0.045, v.height - eyeHeight(current.area, v.z) - 2.5) : 0.045
      camera.updateProjectionMatrix()
    },
    dispose() {
      rooms.forEach((r) => disposeBanquetDetails(r.model))
      city.dispose()
    },
  }
}
