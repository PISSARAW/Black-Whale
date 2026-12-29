import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildModel, destroy, type Scope, type Layout } from './model'
import { type Entry, members } from '../indexer'

type Model = Awaited<ReturnType<typeof buildModel>>
export type Pin = { id: string; label: string; x: number; y: number; selected: boolean }
type Events = {
  select: (id: string) => void
  state: (s: 'loading' | 'ready' | 'fallback') => void
  pins: (list: Pin[]) => void
}

function illuminate(scene: T.Scene) {
  const sun = new T.DirectionalLight(0xffedcd, 2.1)
  sun.position.set(6, 12, 8)
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0002
  sun.shadow.radius = 3
  const rim = new T.DirectionalLight(0x9bdffc, 2)
  rim.position.set(-5, 5, -10)
  scene.add(new T.HemisphereLight(0xfff9ef, 0x8097ae, 1.3), sun, rim)
  return sun
}

function shadows(model: Model, sun: T.DirectionalLight) {
  const { span, height, overview } = model.layout
  sun.castShadow = !overview
  if (overview) return
  const size = Math.max(span.x, span.y)
  sun.position.set(0.54, 1.5, 0.65).multiplyScalar(size)
  const edge = size * 0.8
  Object.assign(sun.shadow.camera, {
    left: -edge,
    right: edge,
    top: edge,
    bottom: -edge,
    near: 0.01,
    far: size * 4,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = size * 0.0007
  // The walk includes complete ceilings. Keep their shadow out of the cutaway.
  const top = new T.Plane(new T.Vector3(0, -1, 0), height * 0.77)
  model.root.traverse((node) => {
    if (!(node instanceof T.Mesh) || !node.castShadow) return
    for (const material of [node.material].flat()) {
      material.clippingPlanes = [top]
      material.clipShadows = true
    }
  })
}

function cutaway(camera: T.PerspectiveCamera, layout: Layout) {
  const { mid, footprint, height: h } = layout
  const look = camera.getWorldDirection(new T.Vector3())
  const axis = new T.Vector3(look.x, 0, look.z).normalize()
  // Use the nearest edge in the current direction. A fixed slope can slice
  // through the floor of a long corridor when viewed from its short end.
  const reach = Math.max(
    0.01,
    ...footprint.map(([x, z]) => (mid.x - x) * axis.x + (mid.y - z) * axis.z),
  )
  axis.multiplyScalar(Math.max(0, (h * 0.58 - 1.05) / reach))
  axis.y = -1
  return [new T.Plane(new T.Vector3(0, -1, 0), h * 0.77), new T.Plane(axis, h * 0.58).normalize()]
}

function anchor(mesh: T.Mesh) {
  const bounds = mesh.geometry.boundingBox
  if (!bounds) mesh.geometry.computeBoundingBox()
  const box = mesh.geometry.boundingBox!
  const v = box.getCenter(new T.Vector3())
  v.y = box.max.y
  return mesh.localToWorld(v)
}

// Project the real outline on both axes to fit the complete diorama even
// when the room is long, concave or rotated across a narrow viewport.
function fit(layout: Layout, camera: T.PerspectiveCamera, target: T.Vector3) {
  const { footprint, mid, overview, height, span } = layout
  const view = camera.getWorldDirection(new T.Vector3()).negate()
  const right = new T.Vector3().crossVectors(camera.up, view).normalize()
  const up = new T.Vector3().crossVectors(view, right)
  const end = overview ? 4.6 : height * 0.77
  const bottom = -Math.max(span.x, span.y) * 0.04
  const tan = Math.tan((camera.fov * Math.PI) / 360)
  let distance = 0
  for (const [x, z] of footprint) {
    for (const y of [bottom, end]) {
      const point = new T.Vector3(x - mid.x, y, z - mid.y).sub(target)
      const extent = Math.max(Math.abs(point.dot(right)) / camera.aspect, Math.abs(point.dot(up)))
      distance = Math.max(distance, point.dot(view) + (1.16 * extent) / tan)
    }
  }
  return distance
}

function frame(layout: Layout, camera: T.PerspectiveCamera, controls: OrbitControls) {
  const { overview, span, height } = layout
  const size = Math.max(span.x, span.y)
  const yaw = overview ? (span.y > span.x ? 1.12 : 0.25) : 0.52
  const pitch = overview ? 1.05 : 0.79
  const target = controls.target.set(0, overview ? 0 : height * 0.2, 0)
  camera.position.setFromSphericalCoords(size, Math.PI / 2 - pitch, yaw).add(target)
  camera.lookAt(target)
  const distance = fit(layout, camera, target)
  camera.near = Math.max(0.006, size / 2000)
  camera.far = size * 24
  camera.updateProjectionMatrix()
  controls.minDistance = size * 0.14
  controls.maxDistance = distance * 3
  camera.position.setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw).add(target)
  controls.update()
  controls.saveState()
}

function annotations(scope: Scope, model: Model) {
  const { entry, overview, lib } = scope
  const selected = overview ? model.layout.focus.id : entry.id
  const related = members(lib, entry)
  // Spread the first markers around the room, even for long sequences of seats.
  const step = Math.max(1, Math.floor(related.length / 5))
  const ids = related.map((e) => e.id)
  const order = overview ? [selected] : [selected, ...ids.filter((_, i) => i % step === 0), ...ids]
  const list: { row: Entry; point: T.Vector3 }[] = []
  for (const id of new Set(order)) {
    const mesh = model.picks.find((p) => p.userData.sourceId === id)
    if (mesh) list.push({ row: lib.byId.get(id)!, point: anchor(mesh) })
  }
  return list
}

function project(
  camera: T.Camera,
  list: ReturnType<typeof annotations>,
  canvas: HTMLCanvasElement,
) {
  const pins: Pin[] = []
  for (const { row, point } of list) {
    const v = point.clone().project(camera)
    const x = ((v.x + 1) * canvas.clientWidth) / 2
    const y = ((1 - v.y) * canvas.clientHeight) / 2
    if (
      Math.abs(v.z) > 1 ||
      x < 22 ||
      x > canvas.clientWidth - 22 ||
      y < 46 ||
      y > canvas.clientHeight - 12
    )
      continue
    if (pins.some((p) => Math.hypot(p.x - x, p.y - y) < 65)) continue
    pins.push({ id: row.id, label: row.title, x, y, selected: false })
    if (pins.length >= 6) break
  }
  return pins
}

function focusCamera(camera: T.PerspectiveCamera, controls: OrbitControls) {
  let animation = 0
  function stop() {
    cancelAnimationFrame(animation)
  }
  function move(mesh?: T.Mesh) {
    stop()
    const from = camera.position.clone()
    const origin = controls.target.clone()
    const home = controls.position0.distanceTo(controls.target0)
    const target = mesh ? mesh.getWorldPosition(new T.Vector3()) : controls.target0.clone()
    const size = mesh ? Math.max(...mesh.scale.toArray()) : 0
    const distance = mesh ? T.MathUtils.clamp(size * 2.7, home * 0.28, home * 0.8) : home
    const end = from.clone().sub(origin).setLength(distance).add(target)
    const start = performance.now()
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    function step(now: number) {
      const t = instant ? 1 : Math.min(1, Math.max(0, now - start) / 480)
      const ease = t * t * (3 - 2 * t)
      controls.target.lerpVectors(origin, target, ease)
      camera.position.lerpVectors(from, end, ease)
      controls.update()
      if (t < 1) animation = requestAnimationFrame(step)
    }
    animation = requestAnimationFrame(step)
  }
  return { stop, move }
}

export function createViewer(canvas: HTMLCanvasElement, events: Events) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(40, 1, 0.01, 2000)
  const controls = new OrbitControls(camera, canvas)
  controls.minPolarAngle = 0.045
  controls.maxPolarAngle = Math.PI * 0.466
  controls.screenSpacePanning = true
  const focus = focusCamera(camera, controls)
  controls.addEventListener('start', focus.stop)
  controls.rotateSpeed = 0.69
  controls.zoomSpeed = 0.8
  const ray = new T.Raycaster()
  const sun = illuminate(scene)
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  let active: Model | undefined
  let current: Scope | undefined
  let request = 0
  let serial = 0
  let targets: ReturnType<typeof annotations> = []
  let outline: T.BoxHelper | undefined
  let start: { x: number; y: number } | undefined
  let disposed = false
  let visible = true
  function render() {
    request = 0
    if (!active || !current || !visible || disposed) return
    renderer.clippingPlanes = active.layout.overview ? [] : cutaway(camera, active.layout)
    renderer.render(scene, camera)
    const pins = project(camera, targets, canvas)
    const selected = current.overview ? active.layout.focus.id : current.entry.id
    events.pins(pins.map((p) => ({ ...p, selected: p.id === selected })))
    canvas.dataset.bearing = controls.getAzimuthalAngle().toFixed(3)
    canvas.dataset.distance = controls.getDistance().toFixed(2)
  }
  function update() {
    if (!request && !disposed) request = requestAnimationFrame(render)
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    const aspect = w / h
    const reframe = Math.abs(camera.aspect - aspect) > 0.18
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    if (reframe && active) {
      focus.stop()
      frame(active.layout, camera, controls)
    }
    update()
  }
  function pick(e: PointerEvent) {
    const b = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        1 - ((e.clientY - b.top) / b.height) * 2,
      ),
      camera,
    )
    return ray.intersectObjects(active?.picks ?? [], false)[0]?.object.userData.sourceId as
      string | undefined
  }
  function down(e: PointerEvent) {
    start = e.isPrimary ? { x: e.clientX, y: e.clientY } : undefined
  }
  function up(e: PointerEvent) {
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) return
    start = undefined
    const id = pick(e)
    if (id) events.select(id)
  }
  function hover(e: PointerEvent) {
    canvas.style.cursor = e.buttons ? 'grabbing' : pick(e) ? 'pointer' : 'grab'
  }
  function highlight(scope: Scope, model: Model) {
    if (outline) destroy(outline)
    outline = undefined
    targets = annotations(scope, model)
    const selected = model.picks.find((m) => m.userData.sourceId === scope.entry.id)
    if (selected && scope.entry.item) {
      outline = new T.BoxHelper(selected, 0xffd57a)
      scene.add(outline)
      focus.move(selected)
    }
    update()
  }
  function sameRoom(scope: Scope) {
    return (
      current?.overview === scope.overview &&
      current.entry.room.id === scope.entry.room.id &&
      current.lib === scope.lib
    )
  }
  async function set(scope: Scope) {
    focus.stop()
    const ticket = ++serial
    if (active && sameRoom(scope)) {
      const reset = current?.entry.item && !scope.entry.item
      current = scope
      highlight(scope, active)
      if (reset) focus.move()
      return
    }
    current = scope
    await load(scope, ticket)
  }
  async function load(scope: Scope, ticket: number) {
    if (active) destroy(active.root)
    if (outline) destroy(outline)
    outline = undefined
    active = undefined
    renderer.clear()
    events.state('loading')
    events.pins([])
    try {
      const next = await buildModel(scope)
      if (disposed || ticket !== serial) {
        destroy(next.root)
        return
      }
      active = next
      scene.add(next.root)
      shadows(next, sun)
      renderer.shadowMap.needsUpdate = true
      next.root.updateMatrixWorld(true)
      frame(next.layout, camera, controls)
      highlight(scope, next)
      events.state('ready')
    } catch (error) {
      console.warn('Sources 3D', error)
      if (!disposed && ticket === serial) events.state('fallback')
    }
  }
  function zoom(multiplier: number) {
    focus.stop()
    const distance = T.MathUtils.clamp(
      controls.getDistance() * multiplier,
      controls.minDistance,
      controls.maxDistance,
    )
    camera.position.sub(controls.target).setLength(distance).add(controls.target)
    controls.update()
  }
  function turn(angle: number) {
    focus.stop()
    camera.position
      .sub(controls.target)
      .applyAxisAngle(new T.Vector3(0, 1, 0), angle)
      .add(controls.target)
    controls.update()
  }
  const size = new ResizeObserver(resize)
  const watch = new IntersectionObserver(([record]) => {
    visible = record.isIntersecting
    update()
  })
  size.observe(canvas)
  watch.observe(canvas)
  resize()
  controls.addEventListener('change', update)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointermove', hover)
  function dispose() {
    disposed = true
    cancelAnimationFrame(request)
    size.disconnect()
    watch.disconnect()
    focus.stop()
    controls.removeEventListener('start', focus.stop)
    controls.removeEventListener('change', update)
    controls.dispose()
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointerup', up)
    canvas.removeEventListener('pointermove', hover)
    sun.shadow.dispose()
    destroy(scene)
    renderer.dispose()
  }
  return {
    set,
    zoom,
    turn,
    reset: () => {
      focus.stop()
      controls.reset()
    },
    dispose,
  }
}
