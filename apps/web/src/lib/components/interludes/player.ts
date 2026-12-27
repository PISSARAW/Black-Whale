import { HemisphereLight, Line, Mesh, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { frameInterlude } from './framing'
import { playSound } from './sound'
import { createPerformance } from './performances'

export function play(
  canvas: HTMLCanvasElement,
  slug: string,
  { signal, revealAt }: { signal: AbortSignal; revealAt: number },
) {
  if (signal.aborted) return
  const scene = new Scene()
  scene.add(new HemisphereLight(0xfffaf0, 0xffdaca, 2.4))
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
  camera.position.z = 4
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  let frame = 0
  let observer: ResizeObserver | undefined
  function dispose() {
    cancelAnimationFrame(frame)
    observer?.disconnect()
    canvas.hidden = true
    scene.traverse((node) => {
      if (!(node instanceof Mesh || node instanceof Line)) return
      if (!node.geometry.userData.sharedHuman) node.geometry.dispose()
      for (const material of [node.material].flat()) {
        if (material.map?.isCanvasTexture) material.map.dispose()
        material.dispose()
      }
    })
    renderer.dispose()
  }
  signal.addEventListener('abort', dispose, { once: true })
  try {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.localClippingEnabled = true
    const animate = createPerformance(scene, slug)
    function resize() {
      const width = Math.max(canvas.clientWidth, 1)
      const height = Math.max(canvas.clientHeight, 1)
      frameInterlude(camera, slug, {
        aspect: width / height,
        mobile: matchMedia('(max-width: 1024px), (max-height: 500px)').matches,
      })
      renderer.setSize(width, height, false)
    }
    canvas.hidden = false
    resize()
    observer = new ResizeObserver(resize)
    observer.observe(canvas)
    // Match the CSS reveal, even if the module finished loading after navigation began.
    const start = Math.max(performance.now(), revealAt)
    function draw(now: number) {
      animate(Math.max(0, now - start) / 1000, camera)
      renderer.render(scene, camera)
      frame = requestAnimationFrame(draw)
    }
    draw(performance.now())
    // Play once per navigation, even if the visual loops on a slow connection.
    try {
      playSound(slug, signal, start)
    } catch {
      // A blocked audio device must not interrupt the animation.
    }
  } catch (error) {
    signal.removeEventListener('abort', dispose)
    dispose()
    throw error
  }
}
