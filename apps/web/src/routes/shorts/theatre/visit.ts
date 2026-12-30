import * as T from 'three'
import { traveller } from '../../community/scene/walker'
import { arc, floorRadius, step, stop } from './positions'
import { radial } from '../../community/scene/art'

const clamp = T.MathUtils.clamp
function shadow() {
  const blob = new T.Mesh(
    new T.PlaneGeometry(1.86, 1.35),
    new T.MeshBasicMaterial({
      color: 0x100812,
      transparent: true,
      map: radial(),
      opacity: 0.96,
      depthWrite: false,
    }),
  )
  blob.rotation.x = -Math.PI * 0.5
  return blob
}

export function visit(scene: T.Scene, camera: T.PerspectiveCamera, initial: number) {
  const avatar = traveller(0),
    body = avatar.root,
    shade = shadow()
  scene.add(body, shade)
  const target = new T.Vector3(),
    desired = new T.Vector3()
  let angle = initial * step,
    heading = angle,
    pitch = 0,
    zoom = 1,
    free = false,
    distance = 0
  let moving = false,
    glide = 0
  const stick = new T.Vector2()
  const shoulder = () => (camera.aspect < 0.94 ? clamp(camera.aspect * 2.08, 0.88, 1.24) : 1.2)
  function seat(index: number, snap = false) {
    const { x, z } = stop(index, shoulder())
    target.set(x, 0.012, z)
    heading = step * index
    free = false
    stick.set(0, 0)
    pitch = 0
    zoom = 1
    if (snap) {
      body.position.copy(target)
      angle = heading
      body.rotation.y = Math.PI - heading
    }
  }
  seat(initial, true)
  function go(p: T.Vector3) {
    free = true
    target.set(p.x, 0, p.z).clampLength(0, floorRadius)
    target.y = 0.012
  }
  function manual(keys: Set<string>, dt: number) {
    const value = (key: string) => Number(keys.has(key))
    const dx = value('right') - value('left') + stick.x,
      dz = value('down') - value('up') + stick.y
    const dir = new T.Vector3(dx, 0, dz)
      .clampLength(0, 1)
      .multiplyScalar(dt * 3.15)
      .applyAxisAngle(T.Object3D.DEFAULT_UP, -angle)
    go(dir.add(body.position))
  }
  function move(time: number, dt: number, keys: Set<string>) {
    if (keys.size || stick.lengthSq()) manual(keys, dt)
    glide = T.MathUtils.damp(glide, Number(free), 5.5, dt)
    const p = body.position
    const to = target.clone().sub(p)
    const stride = Math.min(to.length(), dt * (free ? 3.15 : 4.85))
    moving = stride > 0.0001
    const yaw = moving ? Math.atan2(to.x, to.z) : Math.PI - heading
    if (moving || !free) body.rotation.y += arc(body.rotation.y, yaw) * (1 - Math.exp(-dt * 13))
    p.addScaledVector(to.normalize(), stride)
    distance += stride
    avatar.pose(time, distance, moving)
    shade.position.set(p.x, 0.018, p.z)
    angle += arc(angle, heading) * (1 - Math.exp(-dt * 5.7))
  }
  function follow() {
    const portrait = camera.aspect < 0.94
    const dist = (portrait ? 6.85 : 6.88) * zoom * (1 - 0.26 * glide)
    const shift = shoulder() * (1 - 0.59 * glide)
    const forward = new T.Vector3(Math.sin(angle), 0, -Math.cos(angle))
    desired.copy(body.position)
    desired.x += shift * Math.cos(angle)
    desired.z += shift * Math.sin(angle)
    desired.addScaledVector(forward, -dist).clampLength(0, 6.83)
    desired.y = 2.14 + pitch * dist + 0.56 * glide
    camera.position.copy(desired)
    const close = camera.position.distanceTo(body.position) < 1.65
    body.visible = !close
    shade.visible = !close
    camera.rotation.order = 'YXZ'
    camera.rotation.set((portrait ? 0.008 : 0.018) - pitch - 0.19 * glide, -angle, 0)
    camera.fov = (portrait ? 54 : 49) + glide * 16
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function rotate(dx: number, dy: number) {
    free = true
    heading -= dx * 0.0052
    pitch = clamp(pitch + dy * 0.002, -0.19, 0.51)
  }
  return {
    move,
    follow,
    seat,
    go,
    rotate,
    steer(x: number, y: number) {
      stick.set(x, y)
    },
    explore() {
      free = true
      target.copy(body.position)
    },
    scale(factor: number) {
      free = true
      zoom = clamp(zoom * factor, 0.48, 1.3)
    },
    stop() {
      stick.set(0, 0)
      if (free) target.copy(body.position)
    },
    get walking() {
      return moving
    },
    get roaming() {
      return free
    },
    get angle() {
      return angle
    },
    get rotating() {
      return Math.abs(arc(angle, heading)) > 0.001 || Math.abs(glide - Number(free)) > 0.002
    },
    dispose() {
      avatar.dispose()
    },
  }
}
