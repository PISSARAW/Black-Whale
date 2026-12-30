import * as T from 'three'
import { traveller } from '../../community/scene/walker'
import { radial } from '../../community/scene/art'
const { damp, clamp } = T.MathUtils
const bounds = (v: T.Vector3) => {
  v.x = clamp(v.x, -7.3, 7.3)
  v.z = clamp(v.z, -4.42, 7.73)
  return v
}
const equipment = [
  [0, 0, 2.52],
  [-4.34, -0.82, 1.81],
  [4.34, -0.82, 1.81],
  [-6.94, -3.93, 1.62],
  [6.94, -3.93, 1.62],
]
export function clearFloor(p: T.Vector3) {
  bounds(p)
  for (const [x, z, r] of equipment) {
    const dx = p.x - x,
      dz = p.z - z
    const distance = Math.hypot(dx, dz)
    if (distance >= r) continue
    p.x = x + (distance ? dx / distance : 0) * r
    p.z = z + (distance ? dz / distance : 1) * r
  }
  return bounds(p)
}
function offset(a: number, b: number) {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a))
}
export function patrol(scene: T.Scene, camera: T.PerspectiveCamera) {
  const avatar = traveller(0),
    body = avatar.root,
    p = body.position
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.75, 1.14),
    new T.MeshBasicMaterial({
      map: radial(),
      color: 0x020810,
      transparent: true,
      opacity: 0.91,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI * 0.5
  scene.add(body, shadow)
  const goal = new T.Vector3(),
    v = new T.Vector3(),
    stick = new T.Vector2()
  let free = false,
    travel = 0,
    walk = false,
    turn = 0,
    yaw = 0,
    tilt = 0,
    zoom = 1,
    blend = 0
  const mobile = () => camera.aspect < 0.86
  const shoulder = () =>
    mobile() ? clamp(camera.aspect * 2.35, 0.86, 1.47) : clamp(camera.aspect * 1.38, 1.48, 2.13)
  function home(snap = false) {
    goal.set(-shoulder(), 0.027, mobile() ? 2.88 : 2.55)
    free = false
    turn = 0
    tilt = 0
    zoom = 1
    stick.set(0, 0)
    if (snap) {
      p.copy(goal)
      body.rotation.y = Math.PI - 0.29
      yaw = 0
      blend = 0
    }
  }
  home(true)
  function manual(keys: Set<string>, dt: number) {
    const d = (s: string) => Number(keys.has(s))
    const x = d('right') - d('left') + stick.x,
      z = d('down') - d('up') + stick.y
    v.set(x, 0, z)
      .clampLength(0, 1)
      .multiplyScalar(dt * 3.4)
      .applyAxisAngle(T.Object3D.DEFAULT_UP, -yaw)
    goal.copy(clearFloor(v.add(p)))
    free = true
  }
  function move(time: number, dt: number, keys: Set<string>) {
    if (keys.size || stick.lengthSq()) manual(keys, dt)
    v.subVectors(goal, p).clampLength(0, dt * (free ? 3.4 : 5))
    const prevX = p.x,
      prevZ = p.z
    p.add(v)
    if (free) clearFloor(p)
    const stride = Math.hypot(p.x - prevX, p.z - prevZ)
    walk = stride > 0.0001
    const heading = walk ? Math.atan2(p.x - prevX, p.z - prevZ) : Math.PI - 0.29
    if (walk || !free)
      body.rotation.y += offset(body.rotation.y, heading) * (1 - Math.exp(-dt * 12))
    travel += stride
    avatar.pose(time, travel, walk)
    shadow.position.set(p.x, 0.033, p.z)
    yaw += offset(yaw, turn) * (1 - Math.exp(-dt * 11))
    blend = damp(blend, Number(free), 6, dt)
  }
  function follow() {
    const portrait = mobile()
    const dist = T.MathUtils.lerp(portrait ? 6.03 : 5.82, 3.98 * zoom, blend)
    const side = T.MathUtils.lerp(shoulder(), portrait ? 0.36 : 0.7, blend)
    const x = p.x + side * Math.cos(yaw) - dist * Math.sin(yaw)
    const z = p.z + side * Math.sin(yaw) + dist * Math.cos(yaw)
    camera.position.set(
      clamp(x, -8.04, 8.04),
      2.56 + blend * (0.35 + tilt * dist),
      clamp(z, -4.89, 9.12),
    )
    const close = camera.position.distanceToSquared(p) < 1.9 ** 2
    body.visible = shadow.visible = !close
    camera.rotation.order = 'YXZ'
    camera.rotation.set(T.MathUtils.lerp(portrait ? -0.218 : -0.136, -0.26 - tilt, blend), -yaw, 0)
    const base = portrait ? clamp(35 / camera.aspect, 54, 78) : clamp(66 / camera.aspect, 45, 56)
    camera.fov = T.MathUtils.lerp(base, portrait ? 73 : 63, blend)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function explore() {
    if (!free) goal.copy(p)
    free = true
  }
  return {
    home,
    explore,
    move,
    follow,
    steer(x: number, y: number) {
      stick.set(x, y)
    },
    go(point: T.Vector3) {
      explore()
      goal.copy(clearFloor(point))
      goal.y = 0.027
    },
    rotate(dx: number, dy: number) {
      explore()
      turn -= dx * 0.0056
      tilt = clamp(tilt + dy * 0.002, -0.27, 0.47)
    },
    scale(value: number) {
      explore()
      zoom = clamp(zoom * value, 0.47, 1.55)
    },
    stop() {
      stick.set(0, 0)
      if (free) goal.copy(p)
    },
    get roaming() {
      return free
    },
    get walking() {
      return walk
    },
    get busy() {
      return (
        walk ||
        Math.abs(offset(yaw, turn)) > 0.0005 ||
        Math.abs(blend - Number(free)) > 0.002 ||
        stick.lengthSq() > 0
      )
    },
    dispose() {
      avatar.dispose()
    },
  }
}
