import * as T from 'three'

// Hold the previous deck in GPU memory while crossing between two independent
// coordinate systems. Ordinary doorways always render both rooms in world space.
export function crossing(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
  const overlay = new T.Scene()
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const target = new T.WebGLRenderTarget(1, 1)
  const material = new T.MeshBasicMaterial({
    map: target.texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  quad.position.z = -1
  overlay.add(quad)
  let started = -Infinity,
    direction = 0
  return {
    capture(sign: number) {
      const size = renderer.getDrawingBufferSize(new T.Vector2())
      target.setSize(size.x, size.y)
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      started = performance.now()
      direction = sign
    },
    paint() {
      const t = Math.min(1, (performance.now() - started) / 530)
      if (t >= 1) return
      material.opacity = 1 - t * t * (3 - 2 * t)
      quad.scale.setScalar(1 + 0.15 * t)
      quad.position.y = direction * t * 0.12
      renderer.autoClear = false
      renderer.render(overlay, ortho)
      renderer.autoClear = true
    },
    dispose() {
      quad.geometry.dispose()
      material.dispose()
      target.dispose()
    },
  }
}
