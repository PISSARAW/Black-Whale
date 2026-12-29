import { Group, Mesh, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { portrait, type Subject } from '$lib/nenAcademy/figure'

function release(group: Group) {
  group.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) material.dispose()
  })
  group.clear()
}

// Camera and pose are shared with the stills. Only draw when the view changes.
export function viewer(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new Scene(),
    model = new Group(),
    camera = new PerspectiveCamera(26, 1, 0.05, 95)
  scene.add(model)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
  let scale = 1,
    frame = 0
  function render() {
    frame = 0
    camera.zoom = scale * Math.min(1, camera.aspect)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    camera.aspect = w / h
    renderer.setSize(w, h, false)
    render()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  return {
    show(subject: Subject) {
      release(model)
      const yaw = model.rotation.y
      model.rotation.y = 0
      portrait(model, camera, subject)
      model.rotation.y = yaw
      resize()
    },
    move(delta: number, zoom: number) {
      model.rotation.y += delta
      scale = Math.min(1.7, Math.max(0.65, scale + zoom))
      if (!frame) frame = requestAnimationFrame(render)
    },
    close() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      release(model)
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
