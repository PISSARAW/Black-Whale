import * as THREE from 'three'
import { canonicalModel, disposeModel, views, type ArchiveModel } from './archive-figure'
import { lightModel } from './archive-light'
import { softwareFrame } from './archive-software'
import type { NenArchiveKind } from './archive'

export function fittedSize(model: ArchiveModel, w: number, h: number) {
  const { kind, dimensions: d } = model
  if (kind === 'skill-book') return Math.min(w * 0.774, h * 0.905)
  if (kind === 'nen-spider' || kind === 'moonlight-contract') return Math.min(w * 0.69, h * 0.895)
  return d.x > d.y * 1.38 && d.x > d.z * 0.95
    ? Math.min(0.85 * w, 1.16 * h)
    : Math.min(0.855 * w, 0.822 * h)
}

export function createSurface(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const renderer = context
    ? new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
    : null
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100)
  camera.position.z = 30
  camera.updateMatrixWorld()
  let width = 0,
    height = 0
  return {
    accelerated: !!renderer,
    draw(
      model: ArchiveModel,
      options: { width: number; height: number; size: number; rx: number; ry: number },
    ) {
      const { width: w, height: h, rx, ry, size } = options
      if (!w || !h) return
      if (width !== w || height !== h) {
        width = w
        height = h
        if (renderer) renderer.setSize(w, h, false)
        else {
          canvas.width = w
          canvas.height = h
        }
      }
      const radius = model.extent / (2 * size)
      camera.left = -radius * w
      camera.right = radius * w
      camera.top = radius * h
      camera.bottom = -radius * h
      camera.updateProjectionMatrix()
      model.pivot.rotation.set(rx, ry, 0, 'XYZ')
      if (renderer) renderer.render(model.pivot, camera)
      else softwareFrame(model.pivot, camera, canvas)
    },
    dispose() {
      renderer?.dispose()
    },
  }
}

// One shared preview canvas per mounted catalogue, never one WebGL context per tile.
export function previewQueue() {
  const canvas = document.createElement('canvas')
  const surface = createSurface(canvas)
  const cache = new Map<NenArchiveKind, string>()
  const pending = new Map<HTMLImageElement, NenArchiveKind>()
  let frame = 0
  function render() {
    frame = 0
    const pair = pending.entries().next().value
    if (!pair) return
    const [image, kind] = pair
    pending.delete(image)
    if (!cache.has(kind)) {
      const model = canonicalModel(kind, true)
      const [rx, ry] = views[kind]
      const width = surface.accelerated ? 332 : 224
      try {
        lightModel(model, true)
        surface.draw(model, {
          width,
          height: width,
          rx,
          ry,
          size: width * (['nen-spider', 'moonlight-contract'].includes(kind) ? 0.74 : 0.834),
        })
        cache.set(kind, canvas.toDataURL('image/webp', 0.94))
      } finally {
        disposeModel(model)
      }
    }
    image.src = cache.get(kind)!
    if (pending.size) frame = requestAnimationFrame(render)
  }
  return {
    enqueue(image: HTMLImageElement, kind: NenArchiveKind) {
      const saved = cache.get(kind)
      if (saved) image.src = saved
      else {
        pending.set(image, kind)
        if (!frame) frame = requestAnimationFrame(render)
      }
      return () => {
        pending.delete(image)
      }
    },
    dispose() {
      cancelAnimationFrame(frame)
      pending.clear()
      cache.clear()
      surface.dispose()
    },
  }
}
