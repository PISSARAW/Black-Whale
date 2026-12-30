import * as T from 'three'
import { traverseeHull } from '$lib/voyage/traverseeHull'
import { seascape, hullLight } from './seascape'
import { spray } from './spray'
import { clamp, smooth, type Rig } from './model'
export type Clock = {
  idle?: number
  lift?: number
  hour: number
  time: number
  progress: number
  rig: Rig
  reduced: boolean
}
export function exterior() {
  const scene = new T.Scene()
  const sea = seascape()
  const mist = spray()
  const liner = traverseeHull()
  hullLight(liner, sea)
  const cabin = liner.getObjectByName('royal-liner-exterior')
  if (cabin) cabin.visible = true
  const key = new T.DirectionalLight(0xffe6c6, 2.2),
    rim = new T.DirectionalLight(0xb7cefa, 1)
  key.position.set(-80, 82, 42)
  rim.position.set(45, 28, -48)
  const fill = new T.HemisphereLight(0xd2edff, 0x68584b, 1.5)
  scene.add(sea.ocean, sea.sky, mist.drops, liner, key, rim, fill)
  const camera = new T.PerspectiveCamera(36, 1, 0.3, 1900)
  function update(clock: Clock, aspect: number, offset: boolean) {
    const { rig, hour, time } = clock
    const sweep = clock.reduced ? 0 : smooth(clock.progress) - 0.5
    const aim = new T.Vector3(rig.x, 15 + rig.z, 0)
    const lift = clock.lift ?? 0
    const yaw = -0.43 + rig.yaw + sweep * 0.37,
      pitch = clamp(lift * 1.32 + 0.15 + rig.pitch - sweep * 0.065, 0.03, 1.52)
    const reach = Math.max(42, ((153 - sweep * 10) * Math.max(1, 1.15 / aspect)) / rig.scale)
    camera.position
      .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
      .multiplyScalar(reach * (1 - lift * 0.54))
      .add(aim)
    camera.lookAt(aim)
    camera.setViewOffset(
      aspect * 1000,
      1000,
      offset && aspect > 1.3 ? aspect * 53 : 0,
      0,
      aspect * 1000,
      1000,
    )
    sea.sky.position.copy(camera.position)
    const sun = sea.update(hour, time)
    mist.update(time, sun)
    liner.rotation.z = 0.008 * Math.sin(time * 0.85)
    liner.rotation.x = 0.006 * Math.cos(time * 0.7)
    key.intensity = 0.23 + 2 * sun
    rim.intensity = 0.56 + sun * 0.86
    fill.intensity = 0.38 + sun * 1.08
    key.color.setRGB(0.37 + 0.63 * sun, 0.52 + 0.34 * sun, 0.86 - 0.24 * sun)
    liner.position.y = 0.2 * Math.sin(time * 0.72)
  }
  return { scene, camera, update }
}
