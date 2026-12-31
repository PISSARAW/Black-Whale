import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ceilingOf, type TierPlan } from './blueprint'
import type { MangaView } from './mangaViewModel'
import type { Polygon, Space, Structure } from '@black-whale/scene-kit/tour/types'
import { evidenceInk, modelParts } from './canonEvidence'

interface Options {
  plan: TierPlan
  space: Space
  strict: boolean
  select: (id: string) => void
}
function solid(outline: Polygon, base: number, height: number) {
  const shape = new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)))
  const g = new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false })
  g.rotateX(-Math.PI / 2)
  g.translate(0, base, 0)
  return g
}
function volume(group: T.Group, g: T.BufferGeometry, source: Space | Structure) {
  const ink = evidenceInk[source.provenance]
  const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ color: ink }))
  mesh.name = source.id
  const wall = g.type === 'BoxGeometry'
  mesh.material.transparent = wall
  mesh.material.opacity = wall ? 0.085 : 1
  mesh.material.depthWrite = !wall
  mesh.add(new T.LineSegments(new T.EdgesGeometry(g, 10), new T.LineBasicMaterial({ color: ink })))
  group.add(mesh)
}
function shell(group: T.Group, options: Options) {
  const { space, plan, strict } = options
  if (strict && space.provenance !== 'panel') return
  volume(group, solid(space.footprint, -0.05, 0.05), space)
  const lines = plan.walls.filter((w) => w.spaceId === space.id && !w.structureId && !w.jambOf)
  const height = ceilingOf(space, plan.tier)
  for (const {
    start: [x, z],
    end: [a, b],
  } of lines) {
    const geometry = new T.BoxGeometry(Math.hypot(x - a, z - b), height, 0.035)
    geometry.rotateY(Math.atan2(z - b, a - x))
    geometry.translate((x + a) / 2, height / 2, (z + b) / 2)
    volume(group, geometry, space)
  }
}
function compose(options: Options) {
  const group = new T.Group()
  shell(group, options)
  const parts = modelParts(options.space, options.plan.structures, options.strict)
  for (const part of parts)
    volume(group, solid(part.outline, part.bottom, part.top - part.bottom), part.item)
  return group
}
function dispose(group: T.Group) {
  group.traverse((o) => {
    const m = o as T.Mesh
    if (!m.geometry) return
    m.geometry.dispose()
    for (const mat of [m.material].flat()) mat.dispose()
  })
}
function orbitHome(group: T.Group, camera: T.PerspectiveCamera, controls: OrbitControls) {
  const bounds = new T.Box3().setFromObject(group)
  const centre = bounds.getCenter(new T.Vector3())
  const radius = Math.max(2, bounds.getSize(new T.Vector3()).length() * 0.54)
  camera.position
    .copy(centre)
    .addScaledVector(
      new T.Vector3(0.58, 1, 0.75).normalize(),
      (radius * 1.95) / Math.min(1, camera.aspect),
    )
  controls.target.copy(centre)
  controls.update()
}
function place(view: MangaView, camera: T.PerspectiveCamera, controls: OrbitControls) {
  camera.position.set(view.at[0], view.eyeHeight ?? 1.58, view.at[1])
  camera.rotation.set(view.pitch, view.heading, 0, 'YXZ')
  const forward = camera.getWorldDirection(new T.Vector3())
  controls.target.copy(camera.position).add(forward)
  camera.position.addScaledVector(forward, -(view.cameraDistance ?? 0))
  controls.update()
}
function highlight(group: T.Group, id: string) {
  for (const child of group.children) {
    const mesh = child as T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>
    const selected = mesh.name === id
    mesh.material.emissive.set(selected ? 0x3e3216 : 0)
  }
}
function bindPick(
  canvas: HTMLCanvasElement,
  scene: { camera: T.Camera; group: T.Group },
  select: Options['select'],
) {
  let down = [0, 0]
  const start = (e: PointerEvent) => {
    down = [e.clientX, e.clientY]
  }
  const end = (e: PointerEvent) => {
    if (Math.hypot(down[0] - e.clientX, down[1] - e.clientY) > 5) return
    const r = canvas.getBoundingClientRect()
    const ray = new T.Raycaster()
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - r.left)) / r.width - 1,
        1 - (2 * (e.clientY - r.top)) / r.height,
      ),
      scene.camera,
    )
    const hit = ray
      .intersectObjects(scene.group.children, false)
      .find((h) => (h.object as T.Mesh).geometry.type !== 'BoxGeometry')
    if (hit) select(hit.object.name)
  }
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointerup', end)
  return () => {
    canvas.removeEventListener('pointerdown', start)
    canvas.removeEventListener('pointerup', end)
  }
}
export function createViewport(canvas: HTMLCanvasElement, options: Options) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  const camera = new T.PerspectiveCamera(60, 1, 0.025, 5000)
  const scene = new T.Scene(),
    group = compose(options)
  scene.background = new T.Color(0x0a121b)
  const key = new T.DirectionalLight(0xfff6de, 1.7)
  key.position.set(6, 10, 3)
  scene.add(group, new T.HemisphereLight(0xffffff, 0x8097cb, 1.3), key)
  const controls = new OrbitControls(camera, canvas)
  const draw = () => renderer.render(scene, camera)
  const resize = () => {
    const width = Math.max(1, canvas.clientWidth),
      height = Math.max(1, canvas.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    draw()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  const unbind = bindPick(canvas, { camera, group }, options.select)
  controls.addEventListener('change', draw)
  return {
    aim(view?: MangaView) {
      if (view) place(view, camera, controls)
      else orbitHome(group, camera, controls)
      draw()
    },
    focus(id: string) {
      highlight(group, id)
      draw()
    },
    dispose() {
      observer.disconnect()
      unbind()
      controls.dispose()
      dispose(group)
      renderer.dispose()
    },
  }
}
