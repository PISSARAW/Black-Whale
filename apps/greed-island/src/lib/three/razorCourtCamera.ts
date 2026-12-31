import * as THREE from 'three'
import type { RazorSession } from '../cards/razorWorldSession'
import { razorGym as gym } from '@black-whale/island-kit/visitLayout'

export function makeRazorCourtCamera(
  canvas: HTMLCanvasElement,
  origin: THREE.Vector3,
  session: RazorSession,
) {
  const camera = new THREE.PerspectiveCamera(61, 1, 0.06, 110)
  const ray = new THREE.Raycaster()
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(origin.y + 0.092))
  const center = new THREE.Vector3(),
    hit = new THREE.Vector3(),
    cursor = new THREE.Vector2()
  const offset = new THREE.Vector3()
  const sideLimit = gym.width / 2 - 0.28,
    endLimit = gym.depth / 2 - 0.27
  function update() {
    const view = session.play.view()
    const player = view.actors.find(({ name }) => name === view.selected)
    if (!player) return
    const { yaw, pitch } = session
    const x = Math.sin(yaw),
      z = -Math.cos(yaw)
    camera.position.set(
      origin.x + THREE.MathUtils.clamp(player.x - x * 1.65 - z * 0.66, -sideLimit, sideLimit),
      origin.y + 1.66,
      origin.z + THREE.MathUtils.clamp(player.z - z * 1.65 + x * 0.66, -endLimit, endLimit),
    )
    camera.lookAt(camera.position.x + x, camera.position.y + Math.tan(pitch), camera.position.z + z)
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    if (camera.aspect !== aspect) {
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    }
    camera.updateMatrixWorld()
  }

  return {
    camera,
    update,
    aim(event?: MouseEvent) {
      update()
      const area = canvas.getBoundingClientRect()
      if (!area.width || !area.height) return
      cursor.set(
        event ? ((event.clientX - area.left) / area.width) * 2 - 1 : 0,
        event ? 1 - ((event.clientY - area.top) / area.height) * 2 : 0,
      )
      ray.setFromCamera(cursor, camera)
      const view = session.play.view()
      const pickActor = () => {
        let target = '',
          depth = Infinity
        for (const actor of view.actors) {
          if (
            actor.name === view.selected ||
            actor.name === view.holder ||
            (actor.side === 'pirates' && actor.outside)
          )
            continue
          center.set(origin.x + actor.x, origin.y + 1.03, origin.z + actor.z)
          const along = offset.subVectors(center, camera.position).dot(ray.ray.direction)
          if (along <= 0.3 || along >= depth || ray.ray.distanceSqToPoint(center) > 0.45 ** 2)
            continue
          target = actor.name
          depth = along
        }
        return target
      }
      const target = pickActor()
      if (target) session.play.setAim(target)
      else if (ray.ray.intersectPlane(floor, hit)) {
        const { x, z } = hit.sub(origin)
        session.play.setAim(Math.abs(x) <= 5 && Math.abs(z) <= 5.6 ? { x, z } : '')
      } else session.play.setAim('')
    },
  }
}
